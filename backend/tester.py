"""
UITester — Playwright-based automated UI testing for generated apps.

Takes screenshots, fills forms, clicks buttons, checks console errors,
and returns a structured test report that feeds back into the agent's
observe-think-act loop for self-healing.
"""
import asyncio, json, logging, os, time
from pathlib import Path

logger = logging.getLogger(__name__)

_PLAYWRIGHT_INSTALLED = None


async def _ensure_playwright():
    """Install Playwright browsers on first use (one-time)."""
    global _PLAYWRIGHT_INSTALLED
    if _PLAYWRIGHT_INSTALLED is True:
        return True
    if _PLAYWRIGHT_INSTALLED is False:
        return False
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            p.chromium.launch(headless=True).close()
        _PLAYWRIGHT_INSTALLED = True
        return True
    except Exception:
        try:
            import subprocess
            result = subprocess.run(
                ['python', '-m', 'playwright', 'install', 'chromium'],
                capture_output=True, timeout=120, shell=(os.name == 'nt')
            )
            _PLAYWRIGHT_INSTALLED = result.returncode == 0
            if _PLAYWRIGHT_INSTALLED:
                logger.info("Playwright chromium installed successfully")
            else:
                logger.error(f"Playwright install failed: {result.stderr.decode()[:200]}")
        except Exception as e:
            logger.error(f"Playwright install error: {e}")
            _PLAYWRIGHT_INSTALLED = False
        return _PLAYWRIGHT_INSTALLED


class TestReport:
    """Structured test results from a Playwright test run."""

    def __init__(self):
        self.status = 'pending'
        self.screenshots = []
        self.console_errors = []
        self.page_errors = []
        self.blank_screen = False
        self.visible_text = ''
        self.visible_text_length = 0
        self.page_title = ''
        self.forms_found = 0
        self.buttons_found = 0
        self.links_found = 0
        self.interactions_failed = 0
        self.navigation_results = []
        self.summary = ''
        self.duration_ms = 0

    def to_dict(self):
        return {
            'status': self.status,
            'screenshots': self.screenshots,
            'console_errors': self.console_errors[:20],
            'page_errors': self.page_errors[:10],
            'blank_screen': self.blank_screen,
            'visible_text_length': self.visible_text_length,
            'page_title': self.page_title,
            'forms_found': self.forms_found,
            'buttons_found': self.buttons_found,
            'links_found': self.links_found,
            'interactions_failed': self.interactions_failed,
            'navigation_results': self.navigation_results[:10],
            'summary': self.summary,
            'duration_ms': self.duration_ms,
        }

    def build_error_context(self) -> str:
        """Build a string suitable for feeding to the AI fix-errors prompt."""
        parts = []
        if self.blank_screen:
            parts.append("CRITICAL: Page is blank/white — nothing rendered.")
        if self.page_errors:
            parts.append(f"PAGE ERRORS ({len(self.page_errors)}):")
            for e in self.page_errors[:5]:
                parts.append(f"  - {e[:200]}")
        if self.console_errors:
            parts.append(f"CONSOLE ERRORS ({len(self.console_errors)}):")
            for e in self.console_errors[:5]:
                parts.append(f"  - {e[:200]}")
        if not parts:
            if self.visible_text_length < 50:
                parts.append("WARNING: Very little visible text on page — possible rendering issue.")
        return '\n'.join(parts)


class UITester:
    """
    Playwright-based UI tester. Runs headless Chromium against a live preview.
    Returns a TestReport with screenshots, errors, and interaction results.
    """

    def __init__(self, project_dir: Path):
        self.project_dir = project_dir
        self.test_dir = project_dir / '_test'
        self.test_dir.mkdir(exist_ok=True)

    async def test_app(self, url: str = 'http://localhost:4000', timeout_ms: int = 15000) -> TestReport:
        """
        Run full test suite against a running app.
        Must be called from an async context — runs sync Playwright in a thread.
        """
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, self._run_sync, url, timeout_ms)

    def _run_sync(self, url: str, timeout_ms: int) -> TestReport:
        report = TestReport()
        start = time.time()

        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            report.status = 'error'
            report.summary = 'Playwright not installed'
            return report

        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                page = browser.new_page(viewport={'width': 1280, 'height': 720})

                page.on('console', lambda msg: (
                    report.console_errors.append(msg.text)
                    if msg.type == 'error' else None
                ))
                page.on('pageerror', lambda err: report.page_errors.append(str(err)))

                try:
                    page.goto(url, wait_until='networkidle', timeout=timeout_ms)
                except Exception as e:
                    try:
                        page.goto(url, wait_until='domcontentloaded', timeout=timeout_ms)
                    except Exception:
                        report.status = 'error'
                        report.summary = f'Failed to load page: {str(e)[:200]}'
                        browser.close()
                        return report

                page.wait_for_timeout(2000)

                report.page_title = page.title()
                report.visible_text = page.evaluate("() => document.body?.innerText || ''")
                report.visible_text_length = len(report.visible_text)
                report.blank_screen = report.visible_text_length < 20

                before_path = str(self.test_dir / 'before.png')
                page.screenshot(path=before_path, full_page=True)
                report.screenshots.append('_test/before.png')

                self._test_forms(page, report)
                self._test_buttons(page, report)
                self._test_navigation(page, report, url)

                after_path = str(self.test_dir / 'after.png')
                page.screenshot(path=after_path, full_page=True)
                report.screenshots.append('_test/after.png')

                browser.close()

        except Exception as e:
            report.status = 'error'
            report.summary = f'Test execution failed: {str(e)[:300]}'
            report.duration_ms = int((time.time() - start) * 1000)
            return report

        report.duration_ms = int((time.time() - start) * 1000)
        report.status = self._determine_status(report)
        report.summary = self._build_summary(report)
        return report

    def _test_forms(self, page, report: TestReport):
        """Find and fill all form inputs with test data."""
        try:
            inputs = page.query_selector_all(
                "input[type='text'], input[type='email'], input[type='password'], "
                "input[type='number'], input[type='tel'], input[type='search'], "
                "input:not([type]), textarea"
            )
            report.forms_found = len(inputs)

            for i, inp in enumerate(inputs):
                try:
                    if not inp.is_visible():
                        continue
                    input_type = inp.get_attribute('type') or 'text'
                    if input_type == 'email':
                        inp.fill(f'test{i}@example.com')
                    elif input_type == 'password':
                        inp.fill('TestPass123!')
                    elif input_type == 'number':
                        inp.fill('42')
                    elif input_type == 'tel':
                        inp.fill('+1234567890')
                    else:
                        inp.fill(f'Test value {i}')
                except Exception:
                    report.interactions_failed += 1

            checkboxes = page.query_selector_all("input[type='checkbox']")
            for cb in checkboxes:
                try:
                    if cb.is_visible() and not cb.is_checked():
                        cb.check()
                except Exception:
                    report.interactions_failed += 1

            selects = page.query_selector_all("select")
            for sel in selects:
                try:
                    if sel.is_visible():
                        options = sel.query_selector_all("option")
                        if len(options) > 1:
                            val = options[1].get_attribute("value")
                            if val:
                                sel.select_option(val)
                except Exception:
                    report.interactions_failed += 1

        except Exception as e:
            logger.warning(f"Form testing error: {e}")

    def _test_buttons(self, page, report: TestReport):
        """Find and count buttons. Click non-submit buttons cautiously."""
        try:
            buttons = page.query_selector_all("button, input[type='submit']")
            report.buttons_found = len(buttons)

            for btn in buttons[:10]:
                try:
                    if not btn.is_visible() or not btn.is_enabled():
                        continue
                    btn_text = (btn.text_content() or '').strip().lower()
                    if any(word in btn_text for word in ['delete', 'remove', 'logout', 'sign out']):
                        continue
                    btn.click(timeout=2000)
                    page.wait_for_timeout(300)
                except Exception:
                    report.interactions_failed += 1

        except Exception as e:
            logger.warning(f"Button testing error: {e}")

    def _test_navigation(self, page, report: TestReport, base_url: str):
        """Test internal navigation links."""
        try:
            links = page.query_selector_all("a[href]")
            report.links_found = len(links)

            tested_paths = set()
            for link in links[:8]:
                try:
                    href = link.get_attribute('href') or ''
                    if href.startswith('/') and href not in tested_paths and href != '/':
                        tested_paths.add(href)
                        page.goto(f"{base_url.rstrip('/')}{href}", wait_until='domcontentloaded', timeout=5000)
                        page.wait_for_timeout(500)

                        text = page.evaluate("() => document.body?.innerText || ''")
                        has_content = len(text) > 20
                        errors = len(report.page_errors)

                        report.navigation_results.append({
                            'path': href,
                            'has_content': has_content,
                            'text_length': len(text),
                        })

                except Exception:
                    report.navigation_results.append({
                        'path': href,
                        'has_content': False,
                        'error': True,
                    })

            if tested_paths:
                try:
                    page.goto(base_url, wait_until='domcontentloaded', timeout=5000)
                except Exception:
                    pass

        except Exception as e:
            logger.warning(f"Navigation testing error: {e}")

    def _determine_status(self, report: TestReport) -> str:
        if report.blank_screen:
            return 'fail'
        if report.page_errors:
            return 'fail'
        if len(report.console_errors) > 3:
            return 'fail'
        if report.visible_text_length < 50:
            return 'fail'
        blank_pages = sum(1 for n in report.navigation_results if not n.get('has_content'))
        if blank_pages > len(report.navigation_results) / 2 and report.navigation_results:
            return 'partial'
        if report.console_errors:
            return 'partial'
        return 'pass'

    def _build_summary(self, report: TestReport) -> str:
        parts = [f"Status: {report.status.upper()}"]
        parts.append(f"Page title: {report.page_title or '(none)'}")
        parts.append(f"Visible text: {report.visible_text_length} chars")

        if report.blank_screen:
            parts.append("BLANK SCREEN — app did not render any content")
        if report.page_errors:
            parts.append(f"{len(report.page_errors)} page error(s)")
        if report.console_errors:
            parts.append(f"{len(report.console_errors)} console error(s)")

        parts.append(f"Forms: {report.forms_found}, Buttons: {report.buttons_found}, Links: {report.links_found}")

        if report.navigation_results:
            working = sum(1 for n in report.navigation_results if n.get('has_content'))
            total = len(report.navigation_results)
            parts.append(f"Navigation: {working}/{total} pages rendered content")

        parts.append(f"Duration: {report.duration_ms}ms")
        return ' | '.join(parts)
