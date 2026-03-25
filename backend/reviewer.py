"""
CodeReviewer + StuckDetector — Superpowers-inspired code review and OpenHands-inspired loop detection.

CodeReviewer: Local (no-LLM) structural validation of generated React/Vite code.
StuckDetector: Tracks error signatures per project to detect repeating failure loops.
"""
import re, hashlib
from pathlib import Path

VALID_LUCIDE_ICONS = {
    'Home', 'Search', 'ShoppingCart', 'User', 'Menu', 'X', 'ChevronRight', 'ChevronLeft',
    'ChevronDown', 'ChevronUp', 'ArrowRight', 'ArrowLeft', 'Heart', 'Star', 'Plus', 'Minus',
    'Trash2', 'Edit', 'Settings', 'Bell', 'Mail', 'Phone', 'MapPin', 'Calendar', 'Clock',
    'Filter', 'Eye', 'EyeOff', 'Check', 'AlertCircle', 'Info', 'AlertTriangle', 'Loader2',
    'BarChart3', 'TrendingUp', 'TrendingDown', 'Leaf', 'Droplets', 'Sun', 'Cloud',
    'Thermometer', 'Sprout', 'Package', 'DollarSign', 'CreditCard', 'LogIn', 'LogOut',
    'UserPlus', 'Shield', 'Lock', 'Unlock', 'Download', 'Upload', 'Share2', 'ExternalLink',
    'Copy', 'RefreshCw', 'Zap', 'Activity', 'Target', 'Award', 'BookOpen', 'FileText',
    'Image', 'Camera', 'Mic', 'Play', 'Pause', 'ShoppingBag', 'Store', 'Truck', 'Box',
    'Tag', 'Percent', 'Gift', 'Bookmark', 'Globe', 'Layers', 'Grid', 'List',
    'MoreHorizontal', 'MoreVertical', 'CheckCircle', 'CheckCircle2', 'XCircle', 'MinusCircle',
    'PlusCircle', 'ArrowUp', 'ArrowDown', 'RotateCw', 'RotateCcw', 'Maximize', 'Minimize',
    'Move', 'Grip', 'GripVertical', 'Hash', 'AtSign', 'Link', 'Paperclip', 'Scissors',
    'Sliders', 'ToggleLeft', 'ToggleRight', 'Wifi', 'WifiOff', 'Battery', 'BatteryCharging',
    'Monitor', 'Smartphone', 'Tablet', 'Laptop', 'Printer', 'HardDrive', 'Database',
    'Server', 'Cpu', 'Code', 'Terminal', 'FileCode', 'FolderOpen', 'Folder', 'File',
    'Files', 'Archive', 'Save', 'Trash', 'Delete', 'Send', 'MessageCircle', 'MessageSquare',
    'Inbox', 'Navigation', 'Map', 'Compass', 'Flag', 'Crosshair', 'Circle', 'Square',
    'Triangle', 'Hexagon', 'Octagon', 'Pentagon', 'Diamond', 'Sparkles', 'Flame', 'Snowflake',
    'Wind', 'Umbrella', 'Moon', 'CloudRain', 'CloudSnow', 'CloudLightning', 'Sunrise',
    'Sunset', 'Music', 'Volume', 'Volume1', 'Volume2', 'VolumeX', 'Radio', 'Headphones',
    'Video', 'Film', 'Tv', 'Cast', 'Airplay', 'Maximize2', 'Minimize2', 'ZoomIn', 'ZoomOut',
    'BarChart', 'BarChart2', 'PieChart', 'LineChart', 'Wallet', 'Receipt', 'Banknote',
    'Coins', 'BadgeCheck', 'BadgeAlert', 'BadgeInfo', 'BadgeMinus', 'BadgePlus', 'BadgeX',
    'Users', 'UserCheck', 'UserX', 'UserMinus', 'Contact', 'Briefcase', 'Building',
    'Building2', 'Factory', 'School', 'GraduationCap', 'Library', 'Church', 'Hospital',
    'Stethoscope', 'Pill', 'Syringe', 'Dna', 'Brain', 'Bone', 'HeartPulse',
    'ShieldCheck', 'ShieldAlert', 'ShieldOff', 'Key', 'KeyRound', 'Fingerprint', 'Scan',
    'QrCode', 'Barcode', 'Tag', 'Tags', 'Ticket', 'Trophy', 'Medal', 'Crown',
    'Gem', 'Rocket', 'Satellite', 'Plane', 'Car', 'Bus', 'Train', 'Ship', 'Bike',
    'Footprints', 'Baby', 'Dog', 'Cat', 'Bird', 'Bug', 'Fish', 'Flower', 'Flower2',
    'TreePine', 'Trees', 'Mountain', 'MountainSnow', 'Waves', 'Anchor',
    'Apple', 'Banana', 'Cherry', 'Grape', 'Citrus', 'Coffee', 'CupSoda', 'Wine',
    'Beer', 'UtensilsCrossed', 'Utensils', 'ChefHat', 'Salad', 'Sandwich', 'Pizza',
    'Popcorn', 'Croissant', 'Cake', 'IceCream', 'Cookie', 'Candy',
    'Shirt', 'Watch', 'Glasses', 'Gem', 'Palette', 'Paintbrush', 'Pen', 'Pencil',
    'Eraser', 'Ruler', 'Scissors', 'Wrench', 'Hammer', 'Screwdriver', 'Axe',
    'Shovel', 'Pickaxe', 'Flashlight', 'Lightbulb', 'Lamp', 'Power', 'Plug',
    'Cable', 'Bluetooth', 'Nfc', 'Signal', 'Antenna', 'Satellite',
    'Github', 'Gitlab', 'Twitter', 'Facebook', 'Instagram', 'Linkedin', 'Youtube',
    'Twitch', 'Figma', 'Framer', 'Chrome', 'Firefox', 'Apple',
    'LayoutGrid', 'LayoutList', 'LayoutDashboard', 'LayoutTemplate', 'Columns',
    'Rows', 'AlignLeft', 'AlignCenter', 'AlignRight', 'AlignJustify',
    'Bold', 'Italic', 'Underline', 'Strikethrough', 'Type', 'Heading',
    'ListOrdered', 'ListTodo', 'ListChecks', 'ListTree', 'ListFilter',
    'Table', 'Table2', 'Kanban', 'CalendarDays', 'CalendarCheck', 'CalendarClock',
    'Timer', 'TimerOff', 'Hourglass', 'History', 'Undo', 'Undo2', 'Redo', 'Redo2',
    'CornerDownLeft', 'CornerDownRight', 'CornerUpLeft', 'CornerUpRight',
    'PanelLeft', 'PanelRight', 'PanelTop', 'PanelBottom', 'SidebarOpen', 'SidebarClose',
    'Expand', 'Shrink', 'MoveHorizontal', 'MoveVertical', 'Split', 'Merge',
    'GitBranch', 'GitCommit', 'GitMerge', 'GitPullRequest', 'GitFork', 'GitCompare',
    'Workflow', 'Network', 'Share', 'Rss', 'Podcast', 'Radio',
    'MonitorPlay', 'ScreenShare', 'ScreenShareOff', 'Projector', 'Presentation',
    'PenLine', 'Highlighter', 'StickyNote', 'NotepadText', 'ClipboardList',
    'ClipboardCheck', 'ClipboardCopy', 'ClipboardPaste', 'ClipboardX',
    'FolderPlus', 'FolderMinus', 'FolderSearch', 'FolderCheck', 'FolderX',
    'FileText', 'FilePlus', 'FileMinus', 'FileSearch', 'FileCheck', 'FileX',
    'FileUp', 'FileDown', 'FileInput', 'FileOutput', 'FileArchive',
    'ImagePlus', 'ImageMinus', 'ImageOff', 'ScanLine', 'Aperture',
    'Focus', 'Crop', 'Pipette', 'Dropper', 'SwatchBook',
    'Dumbbell', 'PersonStanding', 'Accessibility', 'Wheelchair',
    'HandMetal', 'ThumbsUp', 'ThumbsDown', 'Hand',
    'Eye', 'EyeOff', 'Ear', 'EarOff',
    'AlertOctagon', 'ShieldQuestion', 'CircleHelp', 'HelpCircle',
    'InfoIcon', 'CircleAlert', 'OctagonAlert', 'TriangleAlert',
    'Siren', 'Bell', 'BellRing', 'BellOff', 'BellPlus', 'BellMinus',
    'MessageCircleMore', 'MessagesSquare', 'Quote',
    'ThermometerSun', 'ThermometerSnowflake', 'Cloudy', 'CloudSun',
    'Sparkle', 'PartyPopper', 'Confetti',
}


class CodeReviewer:
    """
    Local (no-LLM) structural validator for generated React/Vite/Tailwind code.
    Catches the most common AI-generation errors instantly.
    """

    def __init__(self, plan_files: list[dict] = None):
        self.plan_files = {f['path'] for f in (plan_files or [])}

    def review(self, code: str, file_path: str) -> list[dict]:
        """
        Review generated code and return a list of issues.
        Each issue: {"type": "error"|"warning", "message": str, "fix": str|None}
        Returns empty list if code passes all checks.
        """
        issues = []
        ext = file_path.rsplit('.', 1)[-1].lower() if '.' in file_path else ''

        if ext in ('jsx', 'tsx'):
            issues.extend(self._check_jsx(code, file_path))
        elif ext == 'js' and 'config' in file_path:
            issues.extend(self._check_config(code, file_path))
        elif ext == 'json' and 'package.json' in file_path:
            issues.extend(self._check_package_json(code))
        elif ext == 'css':
            issues.extend(self._check_css(code))

        return issues

    def auto_fix(self, code: str, file_path: str, issues: list[dict]) -> str:
        """Apply automatic fixes for common issues. Returns corrected code."""
        ext = file_path.rsplit('.', 1)[-1].lower() if '.' in file_path else ''

        for issue in issues:
            fix_type = issue.get('fix_type', '')

            if fix_type == 'add_default_export':
                comp_name = issue.get('component_name', '')
                if comp_name and f'export default {comp_name}' not in code:
                    code = code.rstrip() + f'\n\nexport default {comp_name}\n'

            elif fix_type == 'remove_browser_router':
                code = re.sub(
                    r"import\s*\{[^}]*BrowserRouter[^}]*\}\s*from\s*['\"]react-router-dom['\"];?\n?",
                    lambda m: m.group(0).replace('BrowserRouter', '').replace(',,', ',').replace('{ ,', '{').replace(', }', '}'),
                    code
                )
                code = re.sub(r"<BrowserRouter\s*>", "", code)
                code = re.sub(r"</BrowserRouter\s*>", "", code)
                code = re.sub(r"<Router\s*>", "", code)
                code = re.sub(r"</Router\s*>", "", code)

            elif fix_type == 'replace_outlet_with_children':
                code = re.sub(r"import\s*\{[^}]*Outlet[^}]*\}\s*from\s*['\"]react-router-dom['\"];?\n?", "", code)
                code = code.replace('<Outlet />', '{children}').replace('<Outlet/>', '{children}')
                if '{ children }' not in code.split('=>')[0] if '=>' in code else True:
                    code = re.sub(r'const\s+Layout\s*=\s*\(\s*\)', 'const Layout = ({ children })', code)
                    code = re.sub(r'function\s+Layout\s*\(\s*\)', 'function Layout({ children })', code)

            elif fix_type == 'remove_layout_import':
                code = re.sub(r"import\s+(?:Layout|\{\s*Layout\s*\})\s+from\s+['\"]\.\.\/components\/Layout['\"];?\n?", "", code)
                code = re.sub(r'\s*<Layout>\s*\n?', '\n', code)
                code = re.sub(r'\s*</Layout>\s*\n?', '\n', code)

            elif fix_type == 'fix_named_import':
                code = re.sub(
                    r"import\s*\{\s*(\w+)\s*\}\s*from\s*(['\"]\.\.?/(?:components|pages|utils)/\w+['\"])",
                    r"import \1 from \2",
                    code
                )

            elif fix_type == 'fix_commonjs':
                if 'postcss' in file_path:
                    code = "export default {\n  plugins: {\n    tailwindcss: {},\n    autoprefixer: {},\n  },\n}\n"
                elif 'tailwind' in file_path:
                    code = "export default {\n  content: ['./index.html', './src/**/*.{js,jsx}'],\n  theme: { extend: {} },\n  plugins: [],\n}\n"
                elif 'vite' in file_path:
                    code = "import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n})\n"

            elif fix_type == 'remove_invalid_icons':
                invalid = issue.get('invalid_icons', [])
                for icon in invalid:
                    code = re.sub(rf'\b{re.escape(icon)}\b', 'Circle', code)
                lucide_match = re.search(r"import\s*\{([^}]+)\}\s*from\s*['\"]lucide-react['\"]", code)
                if lucide_match:
                    icons = [i.strip() for i in lucide_match.group(1).split(',') if i.strip()]
                    deduped = list(dict.fromkeys(icons))
                    if len(deduped) != len(icons):
                        code = code.replace(lucide_match.group(1), ', '.join(deduped))

            elif fix_type == 'fix_lucide_native':
                code = code.replace('lucide-react-native', 'lucide-react')

        return code

    def _check_jsx(self, code: str, fp: str) -> list:
        issues = []
        basename = fp.split('/')[-1].replace('.jsx', '').replace('.tsx', '')

        if 'export default' not in code:
            comp_match = re.search(r'(?:function|const)\s+(\w+)', code)
            comp_name = comp_match.group(1) if comp_match else basename
            issues.append({
                'type': 'error',
                'message': f'{fp}: missing export default',
                'fix_type': 'add_default_export',
                'component_name': comp_name,
            })

        if fp == 'src/App.jsx' or fp.endswith('/App.jsx'):
            if 'BrowserRouter' in code or 'HashRouter' in code:
                issues.append({
                    'type': 'error',
                    'message': 'App.jsx must NOT contain BrowserRouter (only main.jsx should)',
                    'fix_type': 'remove_browser_router',
                })

        if 'Layout.jsx' in fp:
            if '<Outlet' in code:
                issues.append({
                    'type': 'error',
                    'message': 'Layout.jsx must use {children} not <Outlet />',
                    'fix_type': 'replace_outlet_with_children',
                })
            if 'children' not in code:
                issues.append({
                    'type': 'warning',
                    'message': 'Layout.jsx should accept {children} prop',
                    'fix_type': 'replace_outlet_with_children',
                })

        if '/pages/' in fp:
            if re.search(r"import\s+(?:Layout|\{\s*Layout\s*\})\s+from", code):
                issues.append({
                    'type': 'error',
                    'message': f'{fp}: pages must NOT import or wrap in Layout',
                    'fix_type': 'remove_layout_import',
                })

        named_imports = re.findall(
            r"import\s*\{\s*(\w+)\s*\}\s*from\s*['\"]\.\.?/(?:components|pages|utils)/\w+['\"]",
            code
        )
        if named_imports:
            issues.append({
                'type': 'warning',
                'message': f'{fp}: use default imports for project files, not named: {named_imports}',
                'fix_type': 'fix_named_import',
            })

        lucide_match = re.search(r"import\s*\{([^}]+)\}\s*from\s*['\"]lucide-react['\"]", code)
        if lucide_match:
            icons = [i.strip() for i in lucide_match.group(1).split(',') if i.strip()]
            invalid = [i for i in icons if i not in VALID_LUCIDE_ICONS]
            if invalid:
                issues.append({
                    'type': 'warning',
                    'message': f'{fp}: invalid lucide-react icons: {invalid}',
                    'fix_type': 'remove_invalid_icons',
                    'invalid_icons': invalid,
                })

        if 'lucide-react-native' in code:
            issues.append({
                'type': 'error',
                'message': f'{fp}: uses lucide-react-native (should be lucide-react)',
                'fix_type': 'fix_lucide_native',
            })

        return issues

    def _check_config(self, code: str, fp: str) -> list:
        issues = []
        if 'require(' in code or 'module.exports' in code:
            issues.append({
                'type': 'error',
                'message': f'{fp}: uses CommonJS (require/module.exports) — must use ESM',
                'fix_type': 'fix_commonjs',
            })
        return issues

    def _check_package_json(self, code: str) -> list:
        import json
        issues = []
        try:
            data = json.loads(code)
            if 'dependencies' not in data and 'devDependencies' not in data:
                issues.append({'type': 'error', 'message': 'package.json missing dependencies'})
            if data.get('type') != 'module':
                issues.append({'type': 'warning', 'message': 'package.json should have "type": "module"'})
        except json.JSONDecodeError:
            issues.append({'type': 'error', 'message': 'package.json is not valid JSON'})
        return issues

    def _check_css(self, code: str) -> list:
        issues = []
        if '@tailwind' not in code and 'index.css' in code:
            issues.append({'type': 'warning', 'message': 'index.css missing @tailwind directives'})
        return issues


class StuckDetector:
    """
    Detect when the agent is stuck in a fix loop (OpenHands pattern).
    Tracks error signatures per project. If the same signature appears
    3 times consecutively, the agent is stuck and needs a different strategy.
    """

    def __init__(self):
        self._history: dict[str, list[str]] = {}

    def record(self, project_id: str, error_text: str):
        sig = self._signature(error_text)
        self._history.setdefault(project_id, []).append(sig)
        if len(self._history[project_id]) > 10:
            self._history[project_id] = self._history[project_id][-10:]

    def is_stuck(self, project_id: str) -> bool:
        history = self._history.get(project_id, [])
        if len(history) < 3:
            return False
        return history[-1] == history[-2] == history[-3]

    def reset(self, project_id: str):
        self._history.pop(project_id, None)

    def get_cycle_count(self, project_id: str) -> int:
        return len(self._history.get(project_id, []))

    def _signature(self, error_text: str) -> str:
        normalized = re.sub(r'[\d]+', 'N', error_text.strip().lower())
        normalized = re.sub(r'\s+', ' ', normalized)[:500]
        return hashlib.md5(normalized.encode()).hexdigest()[:12]
