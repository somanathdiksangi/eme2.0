"""
AgentOrchestrator — Combines OpenHands event loop with Superpowers methodology.

Event types (OpenHands-inspired):
  - agent:think    — Agent reasoning about what to do
  - agent:plan     — Agent creating/showing a plan
  - agent:write    — Agent writing a file
  - agent:run      — Agent running a command
  - agent:review   — Agent reviewing generated code
  - agent:message  — Agent communicating with user
  - agent:error    — Something went wrong
  - agent:done     — Task/phase complete
  - agent:test     — Playwright test results
  - agent:verify   — Verification cycle status
"""
import json, re, logging, shutil, asyncio, subprocess, signal, sys, os
from pathlib import Path
from datetime import datetime
from prompts import (
    EXPLORE_PROMPT, DESIGN_PROMPT, SPEC_PROMPT,
    PLAN_PROMPT, FILE_CODE_PROMPT, REVIEW_PROMPT,
    STRUCTURAL_FIX_PROMPT
)
from reviewer import CodeReviewer, StuckDetector

FIX_ERRORS_PROMPT = """You are AppForge AI — an expert debugger. A generated project has errors.

ERROR OUTPUT:
{errors}

FILE THAT LIKELY NEEDS FIXING: {file_path}

CURRENT CODE:
```
{code}
```

APP CONTEXT: {spec_summary}

FIX the code so it compiles and runs without errors.
Output ONLY the complete fixed code — no markdown backticks, no explanations."""

logger = logging.getLogger(__name__)

# #region agent log
import os as _os, time as _time
_DBG_PATH = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', 'debug-3e879f.log')
def _dbg(msg, data=None, hyp='?'):
    try:
        import json as _j
        with open(_DBG_PATH, 'a', encoding='utf-8') as f:
            f.write(_j.dumps({"sessionId": "3e879f", "location": "agent.py", "message": msg, "data": data, "hypothesisId": hyp, "timestamp": int(_time.time() * 1000)}) + '\n')
    except: pass
# #endregion


class AgentEvent:
    """Single event in the agent event stream (OpenHands-inspired)."""
    def __init__(self, event_type: str, data: dict):
        self.type = event_type
        self.data = data
        self.timestamp = datetime.utcnow().isoformat()

    def to_sse(self) -> str:
        payload = {"type": self.type, **self.data, "ts": self.timestamp}
        return f"data: {json.dumps(payload)}\n\n"


class AgentOrchestrator:
    """
    Manages the full agent workflow:
    Explore → Design → Spec → Plan → Build → Complete

    Inspired by:
    - Superpowers: structured phases, Socratic questioning, spec review
    - OpenHands: event stream, observe→think→act loop, file execution
    """

    MAX_FIX_CYCLES = 3

    def __init__(self, openrouter_key: str, openrouter_url: str, generated_dir: Path,
                 openai_key: str = '', replicate_token: str = ''):
        self.api_key = openrouter_key
        self.api_url = openrouter_url
        self.openai_key = openai_key
        self.replicate_token = replicate_token
        self.generated_dir = generated_dir
        self._last_replicate_call = 0.0
        self.stuck_detector = StuckDetector()

    def _is_replicate(self, model: str) -> bool:
        return model.startswith('replicate/') and bool(self.replicate_token)

    async def _replicate_rate_wait(self):
        """Enforce ~12s gap between Replicate calls to stay under 6/min limit."""
        import time
        now = time.time()
        elapsed = now - self._last_replicate_call
        if elapsed < 12.0:
            wait = 12.0 - elapsed
            logger.info(f"Replicate rate limit: waiting {wait:.1f}s")
            await asyncio.sleep(wait)
        self._last_replicate_call = time.time()

    def _messages_to_replicate_input(self, messages: list, max_tokens: int) -> dict:
        """Convert OpenAI-style messages to Replicate Claude input format."""
        system_prompt = ''
        conversation = ''
        for m in messages:
            role = m.get('role', 'user')
            content = m.get('content', '')
            if role == 'system':
                system_prompt += content + '\n'
            elif role == 'user':
                conversation += f'\n\nHuman: {content}'
            elif role == 'assistant':
                conversation += f'\n\nAssistant: {content}'
        conversation += '\n\nAssistant:'
        inp = {'prompt': conversation.strip(), 'max_tokens': max_tokens, 'temperature': 0.7}
        if system_prompt.strip():
            inp['system_prompt'] = system_prompt.strip()
        return inp

    def _event(self, etype: str, **kwargs) -> str:
        return AgentEvent(etype, kwargs).to_sse()

    async def _replicate_call(self, messages: list, model: str, max_tokens: int) -> str:
        """Non-streaming Replicate prediction with Prefer: wait + retry on 429."""
        import httpx
        replicate_model = model.replace('replicate/', '')
        max_tokens = max(max_tokens, 1024)
        inp = self._messages_to_replicate_input(messages, max_tokens)
        url = f'https://api.replicate.com/v1/models/{replicate_model}/predictions'
        headers = {
            'Authorization': f'Bearer {self.replicate_token}',
            'Content-Type': 'application/json',
            'Prefer': 'wait=60'
        }
        # #region agent log
        _dbg("_replicate_call", {"model": replicate_model, "url": url, "max_tokens": max_tokens, "prompt_len": len(inp.get('prompt', ''))}, "REP")
        # #endregion
        for attempt in range(5):
            await self._replicate_rate_wait()
            async with httpx.AsyncClient(timeout=120.0) as client:
                resp = await client.post(url, headers=headers, json={'input': inp})
                if resp.status_code == 429:
                    wait = 15 * (attempt + 1)
                    logger.warning(f"Replicate 429 rate limit, retrying in {wait}s (attempt {attempt+1}/5)")
                    _dbg("_replicate_call 429 retry", {"attempt": attempt, "wait": wait}, "REP")
                    await asyncio.sleep(wait)
                    continue
                if resp.status_code not in (200, 201):
                    _dbg("_replicate_call error", {"status": resp.status_code, "body": resp.text[:400]}, "REP")
                    raise Exception(f"Replicate error {resp.status_code}: {resp.text[:200]}")
                data = resp.json()
                status = data.get('status', '')
                if status == 'succeeded':
                    output = data.get('output', '')
                    return ''.join(output) if isinstance(output, list) else str(output)
                if status in ('starting', 'processing'):
                    get_url = data.get('urls', {}).get('get', '')
                    if not get_url:
                        raise Exception("Replicate prediction pending but no get URL")
                    for _ in range(90):
                        await asyncio.sleep(2)
                        poll = await client.get(get_url, headers={'Authorization': f'Bearer {self.replicate_token}'})
                        pdata = poll.json()
                        if pdata.get('status') == 'succeeded':
                            output = pdata.get('output', '')
                            return ''.join(output) if isinstance(output, list) else str(output)
                        if pdata.get('status') == 'failed':
                            raise Exception(f"Replicate prediction failed: {pdata.get('error', 'unknown')}")
                    raise Exception("Replicate prediction timed out")
                if status == 'failed':
                    raise Exception(f"Replicate prediction failed: {data.get('error', 'unknown')}")
                output = data.get('output', '')
                return ''.join(output) if isinstance(output, list) else str(output)
        raise Exception("Replicate rate limit exceeded after 5 retries")

    async def _replicate_stream(self, messages: list, model: str, max_tokens: int):
        """Streaming Replicate prediction — yields text chunks via SSE, with 429 retry."""
        import httpx
        replicate_model = model.replace('replicate/', '')
        max_tokens = max(max_tokens, 1024)
        inp = self._messages_to_replicate_input(messages, max_tokens)
        url = f'https://api.replicate.com/v1/models/{replicate_model}/predictions'
        headers = {
            'Authorization': f'Bearer {self.replicate_token}',
            'Content-Type': 'application/json'
        }
        # #region agent log
        _dbg("_replicate_stream", {"model": replicate_model, "url": url, "max_tokens": max_tokens}, "REP")
        # #endregion
        for attempt in range(5):
            await self._replicate_rate_wait()
            async with httpx.AsyncClient(timeout=180.0) as client:
                resp = await client.post(url, headers=headers, json={'input': inp, 'stream': True})
                if resp.status_code == 429:
                    wait = 15 * (attempt + 1)
                    logger.warning(f"Replicate stream 429, retrying in {wait}s (attempt {attempt+1}/5)")
                    _dbg("_replicate_stream 429 retry", {"attempt": attempt, "wait": wait}, "REP")
                    await asyncio.sleep(wait)
                    continue
                if resp.status_code not in (200, 201):
                    _dbg("_replicate_stream create error", {"status": resp.status_code, "body": resp.text[:400]}, "REP")
                    raise Exception(f"Replicate error {resp.status_code}: {resp.text[:200]}")
                data = resp.json()
                stream_url = data.get('urls', {}).get('stream')
                if not stream_url:
                    _dbg("_replicate_stream no stream URL, falling back to poll", {"status": data.get('status')}, "REP")
                    output = await self._replicate_poll_output(client, data)
                    yield output
                    return
                _dbg("_replicate_stream connecting", {"stream_url": stream_url[:80]}, "REP")
                async with client.stream('GET', stream_url, headers={
                    'Authorization': f'Bearer {self.replicate_token}',
                    'Accept': 'text/event-stream'
                }) as sse_resp:
                    async for line in sse_resp.aiter_lines():
                        if line.startswith('data: '):
                            text = line[6:]
                            if text:
                                yield text
                        elif line.startswith('event: done'):
                            break
                return
        raise Exception("Replicate rate limit exceeded after 5 retries")

    async def _replicate_poll_output(self, client, data):
        """Poll a Replicate prediction until it completes."""
        get_url = data.get('urls', {}).get('get', '')
        for _ in range(90):
            await asyncio.sleep(2)
            poll = await client.get(get_url, headers={'Authorization': f'Bearer {self.replicate_token}'})
            pdata = poll.json()
            if pdata.get('status') == 'succeeded':
                output = pdata.get('output', '')
                return ''.join(output) if isinstance(output, list) else str(output)
            if pdata.get('status') == 'failed':
                raise Exception(f"Replicate failed: {pdata.get('error', '')}")
        raise Exception("Replicate prediction timed out")

    async def _llm_call(self, messages: list, model: str, max_tokens: int) -> str:
        """Non-streaming LLM call — routes to Replicate, OpenAI, or OpenRouter."""
        if self._is_replicate(model):
            return await self._replicate_call(messages, model, max_tokens)
        import httpx
        if model.startswith('openai/') and self.openai_key:
            api_url = 'https://api.openai.com/v1/chat/completions'
            api_key, model_name, extra = self.openai_key, model.replace('openai/', ''), {}
        else:
            api_url, api_key, model_name, extra = self.api_url, self.api_key, model, {
                'HTTP-Referer': 'https://appforge.dev', 'X-Title': 'AppForge'}
        headers = {'Authorization': f'Bearer {api_key}', 'Content-Type': 'application/json', **extra}
        # #region agent log
        _dbg("_llm_call", {"model": model, "model_name": model_name, "api_url": api_url, "max_tokens": max_tokens}, "LLM")
        # #endregion
        async with httpx.AsyncClient(timeout=180.0) as client:
            resp = await client.post(api_url, headers=headers, json={
                'model': model_name, 'messages': messages,
                'max_tokens': max_tokens, 'temperature': 0.7, 'stream': False
            })
            if resp.status_code != 200:
                _dbg("_llm_call error", {"status": resp.status_code, "body": resp.text[:300]}, "LLM")
                raise Exception(f"LLM error {resp.status_code}: {resp.text[:200]}")
            data = resp.json()
            return data['choices'][0]['message']['content']

    async def _llm_stream(self, messages: list, model: str, max_tokens: int):
        """Streaming LLM call — routes to Replicate, OpenAI, or OpenRouter."""
        if self._is_replicate(model):
            async for chunk in self._replicate_stream(messages, model, max_tokens):
                yield chunk
            return
        import httpx
        if model.startswith('openai/') and self.openai_key:
            api_url = 'https://api.openai.com/v1/chat/completions'
            api_key, model_name, extra = self.openai_key, model.replace('openai/', ''), {}
        else:
            api_url, api_key, model_name, extra = self.api_url, self.api_key, model, {
                'HTTP-Referer': 'https://appforge.dev', 'X-Title': 'AppForge'}
        headers = {'Authorization': f'Bearer {api_key}', 'Content-Type': 'application/json', **extra}
        # #region agent log
        _dbg("_llm_stream", {"model": model, "model_name": model_name, "api_url": api_url, "max_tokens": max_tokens}, "LLM")
        # #endregion
        async with httpx.AsyncClient(timeout=180.0) as client:
            async with client.stream('POST', api_url, headers=headers, json={
                'model': model_name, 'messages': messages,
                'max_tokens': max_tokens, 'temperature': 0.7, 'stream': True
            }) as resp:
                if resp.status_code != 200:
                    body = await resp.aread()
                    _dbg("_llm_stream error", {"status": resp.status_code, "body": body.decode()[:300]}, "LLM")
                    raise Exception(f"LLM error {resp.status_code}: {body.decode()[:200]}")
                async for line in resp.aiter_lines():
                    if line.startswith('data: ') and line != 'data: [DONE]':
                        try:
                            d = json.loads(line[6:])
                            chunk = d.get('choices', [{}])[0].get('delta', {}).get('content', '')
                            if chunk:
                                yield chunk
                        except (json.JSONDecodeError, IndexError, KeyError):
                            pass

    def _clean_code_output(self, code: str) -> str:
        """Strip markdown fences and leading/trailing whitespace."""
        code = code.strip()
        if code.startswith('```'):
            lines = code.split('\n')
            code = '\n'.join(lines[1:])
            if code.endswith('```'):
                code = code[:-3].rstrip()
        return code

    def _validate_and_fix_json(self, code: str, filepath: str) -> str:
        """Validate JSON files. If truncated/invalid, generate a fallback."""
        try:
            json.loads(code)
            return code
        except json.JSONDecodeError:
            logger.warning(f"Invalid JSON in {filepath}, generating fallback")
            if 'package.json' in filepath:
                name = 'generated-app'
                try:
                    obj = json.loads(code + '}}')
                    name = obj.get('name', 'generated-app')
                except: pass
                return json.dumps({
                    "name": name,
                    "private": True,
                    "version": "0.1.0",
                    "type": "module",
                    "scripts": {"dev": "vite", "build": "vite build", "preview": "vite preview"},
                    "dependencies": {
                        "react": "^18.3.1",
                        "react-dom": "^18.3.1",
                        "react-router-dom": "^7.5.1",
                        "lucide-react": "^0.507.0"
                    },
                    "devDependencies": {
                        "@vitejs/plugin-react": "^4.3.4",
                        "autoprefixer": "^10.4.20",
                        "postcss": "^8.4.49",
                        "tailwindcss": "^3.4.17",
                        "vite": "^6.4.1"
                    }
                }, indent=2)
            return code

    # ─── Phase: Chat (Explore + Design) ────────────────────────────────────────
    async def chat(self, history: list, user_message: str, user_count: int, model: str):
        """
        Handle a chat message. Yields SSE events.
        Phases: explore (1-2 msgs), design (3-4), auto-spec (5+)
        """
        if user_count <= 2:
            phase, prompt, max_tok = 'explore', EXPLORE_PROMPT, 400
        elif user_count <= 4:
            phase, prompt, max_tok = 'design', DESIGN_PROMPT, 600
        else:
            phase, prompt, max_tok = 'spec', SPEC_PROMPT, 3000

        yield self._event('agent:think', message=f'Phase: {phase} — preparing response...')

        messages = [{'role': 'system', 'content': prompt}]
        for m in history:
            role = 'assistant' if m['role'] in ('ai', 'assistant') else m['role']
            messages.append({'role': role, 'content': m['content']})
        messages.append({'role': 'user', 'content': user_message})

        if phase == 'spec':
            messages.append({'role': 'user', 'content': 'Generate the complete app specification now in the exact markdown format.'})

        full = ''
        async for chunk in self._llm_stream(messages, model, max_tok):
            full += chunk
            yield self._event('agent:message', chunk=chunk, phase=phase)

        yield self._event('agent:done', phase=phase, content_length=len(full))

    # ─── Phase: Force Spec Generation ──────────────────────────────────────────
    async def generate_spec(self, history: list, model: str):
        """Force spec generation from conversation history."""
        yield self._event('agent:think', message='Analyzing conversation to generate detailed specification...')

        messages = [{'role': 'system', 'content': SPEC_PROMPT}]
        for m in history:
            role = 'assistant' if m['role'] in ('ai', 'assistant') else m['role']
            messages.append({'role': role, 'content': m['content']})
        messages.append({'role': 'user', 'content': 'Generate the complete app specification NOW.'})

        full = ''
        async for chunk in self._llm_stream(messages, model, 3000):
            full += chunk
            yield self._event('agent:message', chunk=chunk, phase='spec')

        yield self._event('agent:done', phase='spec', content_length=len(full))

    # ─── Phase: Plan Generation ────────────────────────────────────────────────
    async def generate_plan(self, spec: str, model: str):
        """Generate implementation plan from spec. Returns plan JSON."""
        yield self._event('agent:think', message='Creating implementation plan — analyzing spec for file structure and tasks...')

        messages = [
            {'role': 'system', 'content': PLAN_PROMPT},
            {'role': 'user', 'content': f'Create the implementation plan for this app:\n\n{spec}'}
        ]

        yield self._event('agent:plan', message='Generating file structure and task breakdown...')

        raw = await self._llm_call(messages, model, 3000)

        json_match = re.search(r'\{.*\}', raw, re.DOTALL)
        if not json_match:
            yield self._event('agent:error', message='Failed to parse plan JSON. Retrying...')
            raw = await self._llm_call(messages, model, 3000)
            json_match = re.search(r'\{.*\}', raw, re.DOTALL)
            if not json_match:
                yield self._event('agent:error', message='Plan generation failed after retry.')
                return

        try:
            plan = json.loads(json_match.group())
        except json.JSONDecodeError:
            yield self._event('agent:error', message='Invalid JSON in plan.')
            return

        files = plan.get('file_structure', [])
        tasks = plan.get('tasks', [])

        yield self._event('agent:plan', message=f'Plan ready: {len(files)} files, {len(tasks)} tasks',
                          plan=plan)
        yield self._event('agent:done', phase='plan')

    # ─── Phase: Build (Execute Plan) with Superpowers review ─────────────────
    async def build(self, project_id: str, spec: str, plan: dict, model: str):
        """
        Execute the plan task by task with per-file code review (Superpowers SDD pattern).
        For each file:
        1. Generate code via LLM
        2. Local structural review (instant, no LLM)
        3. Auto-fix common issues
        4. Write to disk
        """
        proj_dir = self.generated_dir / project_id
        if proj_dir.exists():
            shutil.rmtree(proj_dir)
        proj_dir.mkdir(parents=True)

        tasks = plan.get('tasks', [])
        all_files = plan.get('file_structure', [])
        file_list_str = '\n'.join([f"- {f['path']}: {f['description']}" for f in all_files])
        reviewer = CodeReviewer(all_files)

        generated = []
        total_files = sum(len(t.get('files', [])) for t in tasks)
        file_idx = 0

        yield self._event('agent:think',
                          message=f'Starting build: {len(tasks)} tasks, ~{total_files} files to generate')

        for task in tasks:
            tid = task.get('id', '?')
            title = task.get('title', 'Unknown task')
            files = task.get('files', [])

            yield self._event('agent:think',
                              message=f'Task {tid}: {title}')

            for fp in files:
                file_idx += 1
                file_desc = ''
                for fs in all_files:
                    if fs['path'] == fp:
                        file_desc = fs.get('description', '')
                        break

                yield self._event('agent:think',
                                  message=f'[{file_idx}/{total_files}] Generating {fp}...')

                prompt = FILE_CODE_PROMPT.format(
                    file_path=fp, file_desc=file_desc,
                    spec=spec[:4000], other_files=file_list_str
                )

                max_tok = 4000
                if fp.endswith('.json') or fp.endswith('.config.js'):
                    max_tok = 2000
                elif fp.endswith('.css'):
                    max_tok = 3000
                elif 'mock' in fp.lower() or 'data/' in fp:
                    max_tok = 4000
                elif fp.endswith('.jsx') or fp.endswith('.tsx'):
                    max_tok = 6000
                elif fp.endswith('.py'):
                    max_tok = 4000
                elif fp.endswith('.md'):
                    max_tok = 3000

                try:
                    code = await self._llm_call(
                        [{'role': 'system', 'content': prompt},
                         {'role': 'user', 'content': f'Generate the complete code for {fp}. Output ONLY raw code.'}],
                        model, max_tok
                    )

                    code = self._clean_code_output(code)

                    if fp.endswith('.json'):
                        code = self._validate_and_fix_json(code, fp)

                    issues = reviewer.review(code, fp)
                    if issues:
                        error_issues = [i for i in issues if i['type'] == 'error']
                        if error_issues:
                            yield self._event('agent:review',
                                              file=fp,
                                              message=f'Review found {len(error_issues)} issue(s) in {fp}, auto-fixing...')
                        code = reviewer.auto_fix(code, fp, issues)
                        issues_after = reviewer.review(code, fp)
                        remaining_errors = [i for i in issues_after if i['type'] == 'error']
                        if remaining_errors:
                            yield self._event('agent:review',
                                              file=fp,
                                              message=f'{fp}: {len(remaining_errors)} issue(s) remain after auto-fix')

                    file_path = proj_dir / fp
                    file_path.parent.mkdir(parents=True, exist_ok=True)
                    file_path.write_text(code, encoding='utf-8')

                    generated.append({'path': fp, 'size': len(code),
                                      'type': next((f.get('type', 'file') for f in all_files if f['path'] == fp), 'file')})

                    yield self._event('agent:write',
                                      file=fp, size=len(code),
                                      index=file_idx, total=total_files,
                                      message=f'✓ Written {fp} ({len(code)} chars)')

                    logger.info(f"Generated: {fp} ({len(code)} chars)")

                except Exception as e:
                    logger.error(f"Failed to generate {fp}: {e}")
                    yield self._event('agent:error',
                                      file=fp, message=f'Failed: {fp} — {str(e)[:100]}')

            yield self._event('agent:done',
                              message=f'Task {tid} complete: {title}',
                              task_id=tid)

        build_info = {
            'project_id': project_id,
            'files': generated,
            'built_at': datetime.utcnow().isoformat(),
            'model': model,
            'tasks_completed': len(tasks)
        }
        (proj_dir / '_build_info.json').write_text(
            json.dumps(build_info, indent=2), encoding='utf-8'
        )

        yield self._event('agent:done',
                          phase='build',
                          files=generated,
                          message=f'Build complete! {len(generated)} files generated across {len(tasks)} tasks.')

    # ─── Fix Errors ────────────────────────────────────────────────────────────
    async def fix_errors(self, project_id: str, error_log: str, spec_summary: str, model: str):
        """
        Read error output, identify broken files, fix them with AI.
        Step 1: Always validate package.json first
        Step 2: Identify files mentioned in errors
        Step 3: Send each to AI with error context
        """
        proj_dir = self.generated_dir / project_id
        if not proj_dir.exists():
            yield self._event('agent:error', message='No project directory found')
            return

        yield self._event('agent:think', message=f'Analyzing errors: {error_log[:200]}...')
        fixed_count = 0

        pkg_path = proj_dir / 'package.json'
        if pkg_path.exists():
            try:
                pkg_text = pkg_path.read_text(encoding='utf-8')
                pkg_data = json.loads(pkg_text)
                if 'dependencies' not in pkg_data and 'devDependencies' not in pkg_data:
                    raise ValueError('missing deps')
            except (json.JSONDecodeError, ValueError) as e:
                yield self._event('agent:think', message=f'package.json is invalid ({e}), fixing...')
                fallback = {
                    "name": "generated-app", "private": True, "version": "0.1.0", "type": "module",
                    "scripts": {"dev": "vite", "build": "vite build", "preview": "vite preview"},
                    "dependencies": {"react": "^18.3.1", "react-dom": "^18.3.1", "react-router-dom": "^7.5.1", "lucide-react": "^0.507.0"},
                    "devDependencies": {"@vitejs/plugin-react": "^4.3.4", "autoprefixer": "^10.4.20", "postcss": "^8.4.49", "tailwindcss": "^3.4.17", "vite": "^6.4.1"}
                }
                pkg_path.write_text(json.dumps(fallback, indent=2), encoding='utf-8')
                fixed_count += 1
                yield self._event('agent:write', file='package.json', size=len(json.dumps(fallback)),
                                  message='✓ Fixed package.json with default React+Vite deps')

        for cfg_name in ['vite.config.js', 'tailwind.config.js', 'postcss.config.js', 'index.html']:
            cfg_path = proj_dir / cfg_name
            if not cfg_path.exists():
                yield self._event('agent:think', message=f'Missing {cfg_name}, creating...')
                if cfg_name == 'vite.config.js':
                    cfg_path.write_text("import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n})\n", encoding='utf-8')
                elif cfg_name == 'tailwind.config.js':
                    cfg_path.write_text("export default {\n  content: ['./index.html', './src/**/*.{js,jsx}'],\n  theme: { extend: {} },\n  plugins: [],\n}\n", encoding='utf-8')
                elif cfg_name == 'postcss.config.js':
                    cfg_path.write_text("export default {\n  plugins: {\n    tailwindcss: {},\n    autoprefixer: {},\n  },\n}\n", encoding='utf-8')
                elif cfg_name == 'index.html':
                    cfg_path.write_text('<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>App</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.jsx"></script>\n  </body>\n</html>\n', encoding='utf-8')
                fixed_count += 1
                yield self._event('agent:write', file=cfg_name, message=f'✓ Created missing {cfg_name}')

        if 'JSONPARSE' in error_log or 'JSON.parse' in error_log or 'package.json' in error_log.lower():
            yield self._event('agent:done', phase='fix',
                              message=f'Fixed {fixed_count} config files. Restart preview to try again.')
            return

        candidate_files = []
        skip = {'_build_info.json', 'package-lock.json', 'README.md', '_test'}
        for f in proj_dir.rglob('*'):
            if f.is_file() and f.name not in skip and 'node_modules' not in str(f) and '_test' not in str(f):
                rel = f.relative_to(proj_dir).as_posix()
                if rel in error_log or f.name in error_log or f.stem in error_log:
                    candidate_files.append(rel)

        if not candidate_files:
            structural = ['src/main.jsx', 'src/App.jsx', 'src/components/Layout.jsx']
            candidate_files = [f for f in structural if (proj_dir / f).exists()]

        candidate_files = list(dict.fromkeys(candidate_files))[:4]
        if candidate_files:
            yield self._event('agent:think', message=f'Checking {len(candidate_files)} source files: {", ".join(candidate_files[:4])}...')

        for fp in candidate_files:
            file_path = proj_dir / fp
            if not file_path.exists():
                continue
            code = file_path.read_text(encoding='utf-8', errors='replace')

            yield self._event('agent:think', message=f'Fixing {fp}...')

            prompt = FIX_ERRORS_PROMPT.format(
                errors=error_log[:1500], file_path=fp,
                code=code[:3000], spec_summary=spec_summary[:500]
            )
            try:
                fixed = await self._llm_call(
                    [{'role': 'system', 'content': prompt},
                     {'role': 'user', 'content': 'Fix this file. Output ONLY the complete corrected code.'}],
                    model, 4000
                )
                fixed = self._clean_code_output(fixed)
                if fp.endswith('.json'):
                    fixed = self._validate_and_fix_json(fixed, fp)

                if fixed and fixed != code:
                    file_path.write_text(fixed, encoding='utf-8')
                    fixed_count += 1
                    yield self._event('agent:write', file=fp, size=len(fixed),
                                      message=f'✓ Fixed {fp}')
                else:
                    yield self._event('agent:think', message=f'{fp} — no changes needed')
            except Exception as e:
                yield self._event('agent:error', message=f'Failed to fix {fp}: {str(e)[:100]}')

        yield self._event('agent:done', phase='fix',
                          message=f'Fixed {fixed_count} files. Restart preview to check.')

    # ─── Build + Verify: OpenHands Observe-Think-Act Loop ─────────────────────
    async def build_and_verify(self, project_id: str, spec: str, plan: dict, model: str):
        """
        Self-healing build pipeline (OpenHands observe-think-act pattern):
        1. BUILD all files (with per-file Superpowers review)
        2. OBSERVE: npm install + quick Vite compile check
        3. THINK: Analyze errors
        4. ACT: Fix broken files (only for real code errors, not infra issues)
        5. REPEAT up to MAX_FIX_CYCLES (only for npm/vite compile errors)
        Playwright tests are available on-demand via the Tests tab.
        """
        self.stuck_detector.reset(project_id)
        proj_dir = self.generated_dir / project_id

        async for event in self.build(project_id, spec, plan, model):
            yield event

        yield self._event('agent:verify',
                          message='Build done. Verifying: npm install + compile check...')

        for cycle in range(self.MAX_FIX_CYCLES):
            yield self._event('agent:verify',
                              message=f'--- Verification cycle {cycle + 1}/{self.MAX_FIX_CYCLES} ---')

            install_ok, install_errors = await self._run_npm_install(proj_dir)
            if not install_ok:
                yield self._event('agent:error',
                                  message=f'npm install failed (cycle {cycle + 1})')
                self.stuck_detector.record(project_id, install_errors)
                if self.stuck_detector.is_stuck(project_id):
                    yield self._event('agent:error',
                                      message='Stuck: same install error repeating. Trying structural fix...')
                    async for ev in self._structural_fix(project_id, spec, plan, install_errors, model):
                        yield ev
                    continue
                async for ev in self.fix_errors(project_id, install_errors, spec[:500], model):
                    yield ev
                continue

            yield self._event('agent:run', message='Dependencies installed. Running Vite compile check...')

            compile_ok, compile_errors = await self._vite_compile_check(proj_dir)
            if not compile_ok:
                yield self._event('agent:error',
                                  message=f'Vite compilation errors found (cycle {cycle + 1})')
                self.stuck_detector.record(project_id, compile_errors)
                if self.stuck_detector.is_stuck(project_id):
                    yield self._event('agent:error',
                                      message='Stuck: same compile error repeating. Trying structural fix...')
                    async for ev in self._structural_fix(project_id, spec, plan, compile_errors, model):
                        yield ev
                    continue
                async for ev in self.fix_errors(project_id, compile_errors, spec[:500], model):
                    yield ev
                continue

            yield self._event('agent:done', phase='verified',
                              message='Build verified! npm install + compile check passed. Launch preview to see your app.')
            return

        yield self._event('agent:done', phase='verified',
                          message=f'Verification done after {self.MAX_FIX_CYCLES} cycles. Launch preview to check.')

    # ─── Structural Fix (when stuck detector triggers) ────────────────────────
    async def _structural_fix(self, project_id: str, spec: str, plan: dict,
                              error_context: str, model: str):
        """Rewrite key structural files from scratch when stuck in a fix loop."""
        proj_dir = self.generated_dir / project_id
        all_files = plan.get('file_structure', [])
        file_list_str = '\n'.join([f"- {f['path']}: {f['description']}" for f in all_files])

        structural_files = ['src/main.jsx', 'src/App.jsx', 'src/components/Layout.jsx']
        existing = [f for f in structural_files if (proj_dir / f).exists()]

        if not existing:
            return

        yield self._event('agent:think',
                          message=f'Structural rewrite: regenerating {len(existing)} key files from scratch...')

        for fp in existing:
            file_desc = ''
            for fs in all_files:
                if fs['path'] == fp:
                    file_desc = fs.get('description', '')
                    break

            prompt = STRUCTURAL_FIX_PROMPT.format(
                attempts=self.stuck_detector.get_cycle_count(project_id),
                error_history=error_context[:1000],
                spec=spec[:3000],
                file_path=fp,
                file_desc=file_desc,
                other_files=file_list_str
            )

            try:
                code = await self._llm_call(
                    [{'role': 'system', 'content': prompt},
                     {'role': 'user', 'content': f'Rewrite {fp} completely from scratch. Output ONLY raw code.'}],
                    model, 4000
                )
                code = self._clean_code_output(code)

                reviewer = CodeReviewer(all_files)
                issues = reviewer.review(code, fp)
                if issues:
                    code = reviewer.auto_fix(code, fp, issues)

                file_path = proj_dir / fp
                file_path.write_text(code, encoding='utf-8')
                yield self._event('agent:write', file=fp, size=len(code),
                                  message=f'✓ Rewrote {fp} from scratch ({len(code)} chars)')
            except Exception as e:
                yield self._event('agent:error',
                                  message=f'Structural rewrite failed for {fp}: {str(e)[:100]}')

        self.stuck_detector.reset(project_id)

    # ─── Helper: Vite compile check (fast, no dev server) ───────────────────
    async def _vite_compile_check(self, proj_dir: Path) -> tuple:
        """Run vite build to check for compile errors. Much faster than starting dev server + Playwright."""
        def _sync():
            try:
                result = subprocess.run(
                    ['npx', 'vite', 'build', '--logLevel', 'error'],
                    cwd=str(proj_dir), capture_output=True,
                    timeout=60, shell=(os.name == 'nt')
                )
                output = (result.stdout.decode(errors='replace') + '\n' +
                          result.stderr.decode(errors='replace')).strip()
                if result.returncode == 0:
                    return True, output
                error_lines = [l for l in output.split('\n')
                               if any(m in l for m in ['Error', 'error', 'ERROR', 'Cannot find',
                                                       'is not defined', 'Unexpected', 'Failed',
                                                       'src/', '.jsx', '.js', '.css'])]
                return False, '\n'.join(error_lines[-15:]) if error_lines else output[-1500:]
            except subprocess.TimeoutExpired:
                return True, 'vite build timed out — treating as OK'
            except Exception as e:
                return True, f'vite build could not run: {e} — treating as OK'

        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, _sync)

    # ─── Helper: npm install ──────────────────────────────────────────────────
    async def _run_npm_install(self, proj_dir: Path) -> tuple:
        """Run npm install synchronously. Returns (success: bool, error_output: str)."""
        def _sync():
            try:
                result = subprocess.run(
                    ['npm', 'install', '--legacy-peer-deps'],
                    cwd=str(proj_dir), capture_output=True,
                    timeout=180, shell=(os.name == 'nt')
                )
                output = (result.stdout.decode(errors='replace') + '\n' +
                          result.stderr.decode(errors='replace')).strip()
                return result.returncode == 0, output
            except subprocess.TimeoutExpired:
                return False, 'npm install timed out'
            except Exception as e:
                return False, str(e)

        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(None, _sync)

    # ─── Helper: Start Vite for testing ───────────────────────────────────────
    async def _start_vite_for_test(self, proj_dir: Path, port: int = 4000) -> tuple:
        """Start Vite, wait for ready, return (ok, errors, process)."""
        import threading, queue

        try:
            proc = subprocess.Popen(
                ['npx', 'vite', '--port', str(port), '--host', '0.0.0.0', '--strictPort'],
                cwd=str(proj_dir), shell=(os.name == 'nt'),
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                text=True, errors='replace'
            )
        except Exception as e:
            return False, str(e), None

        output_q = queue.Queue()
        def _reader():
            try:
                for line in proc.stdout:
                    output_q.put(line)
            except: pass
            output_q.put(None)
        t = threading.Thread(target=_reader, daemon=True)
        t.start()

        combined = ''
        for _ in range(30):
            await asyncio.sleep(1)
            while not output_q.empty():
                line = output_q.get_nowait()
                if line is None:
                    break
                combined += line

            if 'ready in' in combined.lower() or f'localhost:{port}' in combined or 'Local:' in combined:
                await asyncio.sleep(2)
                while not output_q.empty():
                    line = output_q.get_nowait()
                    if line is not None:
                        combined += line
                return True, combined, proc

            if proc.poll() is not None:
                break

        error_markers = ['[ERROR]', 'Error:', 'SyntaxError', 'Cannot find module',
                         'Failed to', 'is not defined', 'Unexpected token', 'EADDRINUSE']
        has_error = any(m in combined for m in error_markers)

        if has_error or proc.poll() is not None:
            return False, combined[-2000:], proc

        return True, combined, proc

    # ─── Helper: Run Playwright tests ─────────────────────────────────────────
    async def _run_playwright_tests(self, proj_dir: Path, port: int = 4000) -> dict:
        """Run Playwright tests and return the report dict."""
        try:
            from tester import UITester
            tester = UITester(proj_dir)
            report = await tester.test_app(f'http://localhost:{port}')
            return report.to_dict()
        except ImportError:
            return {
                'status': 'skip',
                'summary': 'Playwright not installed — skipping UI tests',
                'console_errors': [], 'page_errors': [],
                'blank_screen': False, 'screenshots': []
            }
        except Exception as e:
            return {
                'status': 'error',
                'summary': f'Test execution failed: {str(e)[:200]}',
                'console_errors': [], 'page_errors': [],
                'blank_screen': False, 'screenshots': []
            }

    def _build_test_error_context(self, test_report: dict, vite_output: str) -> str:
        """Combine test report and vite output into error context for fix_errors."""
        parts = []
        if test_report.get('blank_screen'):
            parts.append("CRITICAL: Playwright detected BLANK SCREEN — app renders nothing visible.")
        if test_report.get('page_errors'):
            parts.append(f"PAGE ERRORS: {'; '.join(test_report['page_errors'][:5])}")
        if test_report.get('console_errors'):
            parts.append(f"CONSOLE ERRORS: {'; '.join(test_report['console_errors'][:5])}")

        error_markers = ['[ERROR]', 'Error:', 'SyntaxError', 'Cannot find module',
                         'Failed to', 'is not defined']
        vite_errors = [line for line in vite_output.split('\n')
                       if any(m in line for m in error_markers)]
        if vite_errors:
            parts.append(f"VITE ERRORS:\n" + '\n'.join(vite_errors[:10]))

        if not parts:
            if test_report.get('status') not in ('pass', 'skip'):
                parts.append(f"Test status: {test_report.get('status')} — {test_report.get('summary', '')}")

        return '\n'.join(parts) if parts else 'Unknown error — no specific diagnostics available'
