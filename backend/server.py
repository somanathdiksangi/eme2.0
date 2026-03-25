"""
AppForge API v3.0 — Emergent-like platform combining:
- Superpowers methodology (brainstorm → spec → plan → build)
- OpenHands execution model (event stream, agent loop, file operations)
"""
from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
from dotenv import load_dotenv
import os, uuid, json, logging, zipfile, io, shutil, asyncio, subprocess, signal
from datetime import datetime
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env', override=True)

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')
logger = logging.getLogger(__name__)

OPENROUTER_API_KEY = os.environ.get('OPENROUTER_API_KEY', '')
OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY', '')
REPLICATE_API_TOKEN = os.environ.get('REPLICATE_API_TOKEN', '')

from agent import AgentOrchestrator

agent = AgentOrchestrator(OPENROUTER_API_KEY, OPENROUTER_URL, ROOT_DIR / 'generated',
                          openai_key=OPENAI_API_KEY, replicate_token=REPLICATE_API_TOKEN)

app = FastAPI(title='AppForge API', version='3.0.0')
api = APIRouter(prefix='/api')
app.add_middleware(CORSMiddleware, allow_origins=['*'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])

# ─── Storage ───────────────────────────────────────────────────────────────────
DATA_DIR = ROOT_DIR / 'data'
DATA_DIR.mkdir(exist_ok=True)
GENERATED_DIR = ROOT_DIR / 'generated'
GENERATED_DIR.mkdir(exist_ok=True)
PROJECTS_FILE = DATA_DIR / 'projects.json'
MESSAGES_FILE = DATA_DIR / 'messages.json'

def _load(path: Path) -> list:
    if path.exists():
        try: return json.loads(path.read_text(encoding='utf-8'))
        except Exception: return []
    return []

def _save(path: Path, data: list):
    path.write_text(json.dumps(data, default=str, ensure_ascii=False, indent=2), encoding='utf-8')

def get_projects(): return _load(PROJECTS_FILE)
def save_projects(p): _save(PROJECTS_FILE, p)
def get_messages(): return _load(MESSAGES_FILE)
def save_messages(m): _save(MESSAGES_FILE, m)

# ─── Models ────────────────────────────────────────────────────────────────────
class Project(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str = ''
    status: str = 'draft'
    phase: str = 'explore'
    model: str = 'openai/gpt-4o'
    message_count: int = 0
    spec: str = ''
    plan: str = ''
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = ''
    model: Optional[str] = 'openai/gpt-4o'

class MessageModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    role: str
    content: str
    phase: str = 'explore'
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class ChatRequest(BaseModel):
    project_id: str
    message: str
    model: Optional[str] = 'openai/gpt-4o'

class GenerateSpecRequest(BaseModel):
    project_id: str
    model: Optional[str] = 'openai/gpt-4o'

class GeneratePlanRequest(BaseModel):
    project_id: str
    spec: str
    model: Optional[str] = 'openai/gpt-4o'

class BuildRequest(BaseModel):
    project_id: str
    spec: str
    plan: str
    model: Optional[str] = 'openai/gpt-4o'

class FixErrorsRequest(BaseModel):
    project_id: str
    errors: str
    spec_summary: Optional[str] = ''
    model: Optional[str] = 'openai/gpt-4o'

# ─── Core Routes ───────────────────────────────────────────────────────────────
@api.get('/')
async def root():
    return {'status': 'ok', 'service': 'AppForge API v3', 'openrouter': bool(OPENROUTER_API_KEY)}

@api.get('/projects')
async def list_projects_route():
    projects = get_projects()
    projects.sort(key=lambda p: p.get('created_at', ''), reverse=True)
    return projects

@api.post('/projects')
async def create_project(data: ProjectCreate):
    project = Project(name=data.name, description=data.description or '', model=data.model or 'openai/gpt-4o')
    projects = get_projects()
    projects.append(project.dict())
    save_projects(projects)
    return project.dict()

@api.get('/projects/{project_id}')
async def get_project(project_id: str):
    for p in get_projects():
        if p['id'] == project_id: return p
    raise HTTPException(404, 'Not found')

@api.delete('/projects/{project_id}')
async def delete_project(project_id: str):
    save_projects([p for p in get_projects() if p['id'] != project_id])
    save_messages([m for m in get_messages() if m.get('project_id') != project_id])
    proj_dir = GENERATED_DIR / project_id
    if proj_dir.exists(): shutil.rmtree(proj_dir)
    return {'deleted': project_id}

@api.get('/projects/{project_id}/messages')
async def get_messages_route(project_id: str):
    msgs = [m for m in get_messages() if m.get('project_id') == project_id]
    msgs.sort(key=lambda m: m.get('created_at', ''))
    return msgs

# ─── Chat (Agent-powered, streaming events) ───────────────────────────────────
@api.post('/chat')
async def chat(req: ChatRequest):
    model = req.model or 'openai/gpt-4o'
    if model.startswith('openai/') and not OPENAI_API_KEY:
        raise HTTPException(400, 'No OpenAI API key configured. Add OPENAI_API_KEY to .env')
    elif not model.startswith('openai/') and not OPENROUTER_API_KEY:
        raise HTTPException(400, 'No API key configured')

    all_msgs = get_messages()
    history = sorted([m for m in all_msgs if m.get('project_id') == req.project_id],
                     key=lambda m: m.get('created_at', ''))

    user_msg = MessageModel(project_id=req.project_id, role='user', content=req.message)
    all_msgs.append(user_msg.dict())
    save_messages(all_msgs)

    user_count = len([m for m in history if m['role'] == 'user']) + 1
    chosen_model = req.model or 'openai/gpt-4o'

    logger.info(f"Chat: project={req.project_id[:8]}, user#{user_count}")

    async def stream():
        full = ''
        phase = 'explore'
        try:
            async for event_sse in agent.chat(history, req.message, user_count, chosen_model):
                yield event_sse
                try:
                    line = event_sse.strip()
                    if line.startswith('data: '):
                        d = json.loads(line[6:])
                        if d.get('chunk'):
                            full += d['chunk']
                        if d.get('phase'):
                            phase = d['phase']
                except: pass
        except Exception as e:
            logger.error(f"Chat error: {e}")
            yield f'data: {json.dumps({"type": "agent:error", "message": str(e)})}\n\n'

        if full:
            ai_msg = MessageModel(project_id=req.project_id, role='assistant', content=full, phase=phase)
            latest = get_messages()
            latest.append(ai_msg.dict())
            save_messages(latest)
            projects = get_projects()
            for p in projects:
                if p['id'] == req.project_id:
                    p['message_count'] = p.get('message_count', 0) + 2
                    p['phase'] = phase
                    if phase == 'spec':
                        p['status'] = 'spec_ready'
                        p['spec'] = full
                    break
            save_projects(projects)

        yield 'data: [DONE]\n\n'

    return StreamingResponse(stream(), media_type='text/event-stream')

# ─── Force Spec Generation ─────────────────────────────────────────────────────
@api.post('/generate-spec')
async def generate_spec(req: GenerateSpecRequest):
    model = req.model or 'openai/gpt-4o'
    if model.startswith('openai/') and not OPENAI_API_KEY:
        raise HTTPException(400, 'No OpenAI API key')
    elif not model.startswith('openai/') and not OPENROUTER_API_KEY:
        raise HTTPException(400, 'No API key')
    history = sorted([m for m in get_messages() if m.get('project_id') == req.project_id],
                     key=lambda m: m.get('created_at', ''))
    if not history: raise HTTPException(400, 'No conversation history')

    async def stream():
        full = ''
        try:
            async for event_sse in agent.generate_spec(history, req.model or 'openai/gpt-4o'):
                yield event_sse
                try:
                    line = event_sse.strip()
                    if line.startswith('data: '):
                        d = json.loads(line[6:])
                        if d.get('chunk'): full += d['chunk']
                except: pass
        except Exception as e:
            yield f'data: {json.dumps({"type": "agent:error", "message": str(e)})}\n\n'

        if full:
            ai_msg = MessageModel(project_id=req.project_id, role='assistant', content=full, phase='spec')
            latest = get_messages()
            latest.append(ai_msg.dict())
            save_messages(latest)
            projects = get_projects()
            for p in projects:
                if p['id'] == req.project_id:
                    p['phase'] = 'spec'; p['status'] = 'spec_ready'; p['spec'] = full; break
            save_projects(projects)
        yield 'data: [DONE]\n\n'

    return StreamingResponse(stream(), media_type='text/event-stream')

# ─── Generate Plan ─────────────────────────────────────────────────────────────
@api.post('/generate-plan')
async def generate_plan(req: GeneratePlanRequest):
    model = req.model or 'openai/gpt-4o'
    if model.startswith('openai/') and not OPENAI_API_KEY:
        raise HTTPException(400, 'No OpenAI API key')
    elif not model.startswith('openai/') and not OPENROUTER_API_KEY:
        raise HTTPException(400, 'No API key')

    async def stream():
        plan_data = None
        try:
            async for event_sse in agent.generate_plan(req.spec, req.model or 'openai/gpt-4o'):
                yield event_sse
                try:
                    line = event_sse.strip()
                    if line.startswith('data: '):
                        d = json.loads(line[6:])
                        if d.get('plan'):
                            plan_data = d['plan']
                except: pass
        except Exception as e:
            yield f'data: {json.dumps({"type": "agent:error", "message": str(e)})}\n\n'

        if plan_data:
            projects = get_projects()
            for p in projects:
                if p['id'] == req.project_id:
                    p['phase'] = 'plan'; p['status'] = 'plan_ready'
                    p['plan'] = json.dumps(plan_data)
                    break
            save_projects(projects)
        yield 'data: [DONE]\n\n'

    return StreamingResponse(stream(), media_type='text/event-stream')

# ─── Build (Execute Plan) — uses self-healing build_and_verify loop ───────────
@api.post('/build')
async def build_project(req: BuildRequest):
    model = req.model or 'openai/gpt-4o'
    if model.startswith('openai/') and not OPENAI_API_KEY:
        raise HTTPException(400, 'No OpenAI API key configured')
    elif not model.startswith('openai/') and not OPENROUTER_API_KEY:
        raise HTTPException(400, 'No API key configured')

    try:
        plan = json.loads(req.plan)
    except:
        raise HTTPException(400, 'Invalid plan JSON')

    logger.info(f"BUILD+VERIFY: project={req.project_id[:8]}")

    async def stream():
        try:
            async for event_sse in agent.build_and_verify(
                req.project_id, req.spec, plan, model
            ):
                yield event_sse
        except Exception as e:
            logger.error(f"Build error: {e}")
            yield f'data: {json.dumps({"type": "agent:error", "message": str(e)})}\n\n'

        projects = get_projects()
        for p in projects:
            if p['id'] == req.project_id:
                p['phase'] = 'build'; p['status'] = 'built'; break
        save_projects(projects)

        yield 'data: [DONE]\n\n'

    return StreamingResponse(stream(), media_type='text/event-stream')

# ─── File Browser ──────────────────────────────────────────────────────────────
@api.get('/projects/{project_id}/files')
async def list_files(project_id: str):
    proj_dir = GENERATED_DIR / project_id
    if not proj_dir.exists(): return {'files': []}
    skip = {'node_modules', '.cache', 'dist', 'package-lock.json', '_build_info.json'}
    files = []
    for f in sorted(proj_dir.rglob('*')):
        rel = f.relative_to(proj_dir).as_posix()
        parts = set(rel.split('/'))
        if f.is_file() and not parts.intersection(skip) and f.name not in skip:
            files.append({'path': rel, 'size': f.stat().st_size})
    return {'files': files}

@api.get('/projects/{project_id}/file-content')
async def get_file_content(project_id: str, path: str):
    proj_dir = GENERATED_DIR / project_id
    file_path = proj_dir / path
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(404, 'File not found')
    safe = file_path.resolve()
    if not str(safe).startswith(str(proj_dir.resolve())):
        raise HTTPException(403, 'Access denied')
    return {'path': path, 'content': file_path.read_text(encoding='utf-8', errors='replace')}

@api.get('/projects/{project_id}/download')
async def download_project(project_id: str):
    proj_dir = GENERATED_DIR / project_id
    if not proj_dir.exists(): raise HTTPException(404, 'No build found')
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as zf:
        for f in proj_dir.rglob('*'):
            if f.is_file() and f.name != '_build_info.json':
                zf.write(f, f.relative_to(proj_dir))
    buf.seek(0)
    name = 'project'
    for p in get_projects():
        if p['id'] == project_id:
            name = p.get('name', 'project').replace(' ', '-').lower()[:30]
            break
    return Response(content=buf.getvalue(), media_type='application/zip',
                    headers={'Content-Disposition': f'attachment; filename="{name}.zip"'})

# ─── Preview System (Live execution) ──────────────────────────────────────────
preview_processes: dict = {}
PREVIEW_PORT = 4000

def _dbg(msg, data=None, hyp='?'):
    # #region agent log
    import time as _t
    try:
        with open(r'c:\Users\acer\Downloads\eme2.0\debug-3e879f.log', 'a', encoding='utf-8') as _f:
            _f.write(json.dumps({"sessionId":"3e879f","location":"server.py","message":msg,"data":data or {},"hypothesisId":hyp,"timestamp":int(_t.time()*1000)}) + '\n')
    except: pass
    # #endregion

async def _run_cmd(cmd: list, cwd: str, timeout: int = 120):
    """Run a command via synchronous subprocess in thread executor (reliable on Windows)."""
    import concurrent.futures, traceback as _tb
    # #region agent log
    _dbg("_run_cmd called", {"cmd": cmd, "cwd": cwd, "os_name": os.name}, "B")
    # #endregion

    def _sync_run():
        try:
            result = subprocess.run(
                cmd, cwd=cwd, capture_output=True, timeout=timeout,
                shell=(os.name == 'nt')
            )
            return result.stdout.decode(errors='replace'), result.stderr.decode(errors='replace'), result.returncode
        except subprocess.TimeoutExpired:
            return '', 'Command timed out', 1
        except Exception as e:
            return '', f'{type(e).__name__}: {e}', 1

    try:
        loop = asyncio.get_event_loop()
        out_str, err_str, code = await loop.run_in_executor(None, _sync_run)
        # #region agent log
        _dbg("_run_cmd result", {"returncode": code, "stdout_len": len(out_str), "stderr_len": len(err_str), "stdout_tail": out_str[-500:], "stderr_tail": err_str[-500:]}, "B")
        # #endregion
        return out_str, err_str, code
    except Exception as e:
        # #region agent log
        _dbg("_run_cmd exception", {"error": str(e), "type": type(e).__name__, "tb": _tb.format_exc()[-300:]}, "B")
        # #endregion
        return '', str(e), 1

@api.post('/projects/{project_id}/preview/start')
async def start_preview(project_id: str):
    proj_dir = GENERATED_DIR / project_id
    if not proj_dir.exists():
        raise HTTPException(404, 'No build found')
    if not (proj_dir / 'package.json').exists():
        raise HTTPException(400, 'No package.json found')

    if project_id in preview_processes:
        old = preview_processes[project_id]
        if old.get('process'):
            try:
                old['process'].kill()
                old['process'].wait(timeout=3)
            except: pass
        del preview_processes[project_id]

    def _kill_port(port):
        try:
            result = subprocess.run(
                f'for /f "tokens=5" %a in (\'netstat -ano ^| findstr :{port} ^| findstr LISTENING\') do taskkill /F /PID %a',
                shell=True, capture_output=True, timeout=10
            )
        except: pass
    _kill_port(PREVIEW_PORT)

    async def stream():
        proj = str(proj_dir)

        pkg_path = proj_dir / 'package.json'
        # #region agent log
        _dbg("preview: reading package.json", {"path": str(pkg_path), "exists": pkg_path.exists(), "size": pkg_path.stat().st_size if pkg_path.exists() else 0}, "C")
        # #endregion
        try:
            pkg_text = pkg_path.read_text(encoding='utf-8')
            pkg_data = json.loads(pkg_text)
            # #region agent log
            _dbg("preview: package.json parsed OK", {"deps": list(pkg_data.get('dependencies', {}).keys()), "devDeps": list(pkg_data.get('devDependencies', {}).keys())}, "C")
            # #endregion
            if 'dependencies' not in pkg_data and 'devDependencies' not in pkg_data:
                raise ValueError('package.json has no dependencies')

            KNOWN_GOOD = {
                "react": "^18.3.1", "react-dom": "^18.3.1", "react-router-dom": "^7.5.1",
                "lucide-react": "^0.507.0",
                "vite": "^6.4.1", "@vitejs/plugin-react": "^4.3.4",
                "tailwindcss": "^3.4.17", "postcss": "^8.4.49", "autoprefixer": "^10.4.20"
            }
            changed = False
            for section in ['dependencies', 'devDependencies']:
                if section in pkg_data:
                    for pkg_name, good_ver in KNOWN_GOOD.items():
                        if pkg_name in pkg_data[section]:
                            pkg_data[section][pkg_name] = good_ver
                            changed = True
            if 'scripts' not in pkg_data or 'dev' not in pkg_data.get('scripts', {}):
                pkg_data.setdefault('scripts', {})['dev'] = 'vite'
                pkg_data['scripts']['build'] = 'vite build'
                changed = True
            if 'type' not in pkg_data:
                pkg_data['type'] = 'module'
                changed = True
            if changed:
                pkg_path.write_text(json.dumps(pkg_data, indent=2), encoding='utf-8')
                yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": "Normalized dependency versions in package.json"})}\n\n'

        except (json.JSONDecodeError, ValueError) as e:
            logger.warning(f"Invalid package.json, regenerating fallback: {e}")
            fallback = {
                "name": "generated-app", "private": True, "version": "0.1.0", "type": "module",
                "scripts": {"dev": "vite", "build": "vite build", "preview": "vite preview"},
                "dependencies": {"react": "^18.3.1", "react-dom": "^18.3.1", "react-router-dom": "^7.5.1", "lucide-react": "^0.507.0"},
                "devDependencies": {"@vitejs/plugin-react": "^4.3.4", "autoprefixer": "^10.4.20", "postcss": "^8.4.49", "tailwindcss": "^3.4.17", "vite": "^6.4.1"}
            }
            pkg_path.write_text(json.dumps(fallback, indent=2), encoding='utf-8')
            yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": "Fixed invalid package.json with default React+Vite dependencies"})}\n\n'

        esm_configs = {
            'postcss.config.js': 'export default {\n  plugins: {\n    tailwindcss: {},\n    autoprefixer: {},\n  },\n}\n',
            'tailwind.config.js': "export default {\n  content: ['./index.html', './src/**/*.{js,jsx}'],\n  theme: { extend: {} },\n  plugins: [],\n}\n",
            'vite.config.js': "import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({\n  plugins: [react()],\n})\n",
        }
        for cfg_name, esm_content in esm_configs.items():
            cfg_path = proj_dir / cfg_name
            if cfg_path.exists():
                txt = cfg_path.read_text(encoding='utf-8')
                if 'require(' in txt or 'module.exports' in txt:
                    cfg_path.write_text(esm_content, encoding='utf-8')
                    yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": f"Fixed {cfg_name}: converted CommonJS to ESM"})}\n\n'
            else:
                cfg_path.write_text(esm_content, encoding='utf-8')
                yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": f"Created missing {cfg_name}"})}\n\n'

        idx_path = proj_dir / 'index.html'
        if not idx_path.exists():
            idx_path.write_text('<!DOCTYPE html>\n<html lang="en">\n  <head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>App</title></head>\n  <body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body>\n</html>\n', encoding='utf-8')
            yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": "Created missing index.html"})}\n\n'

        css_path = proj_dir / 'src' / 'index.css'
        if css_path.exists():
            css_txt = css_path.read_text(encoding='utf-8')
            if '@apply bg-' in css_txt and 'background-color' not in css_txt:
                css_path.write_text('@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\nbody {\n  margin: 0;\n  font-family: system-ui, -apple-system, sans-serif;\n  background-color: #09090b;\n  color: #fafafa;\n}\n', encoding='utf-8')
                yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": "Fixed index.css: removed invalid @apply directives"})}\n\n'

        import re as _re
        structural_fixes = []

        # --- FIX 1: Remove BrowserRouter from App.jsx if main.jsx already has it ---
        try:
            main_path = proj_dir / 'src' / 'main.jsx'
            app_path = proj_dir / 'src' / 'App.jsx'
            if main_path.exists() and app_path.exists():
                main_txt = main_path.read_text(encoding='utf-8')
                app_txt = app_path.read_text(encoding='utf-8')
                if 'BrowserRouter' in main_txt and ('BrowserRouter' in app_txt or 'HashRouter' in app_txt):
                    app_txt = _re.sub(r"import\s*\{[^}]*BrowserRouter[^}]*\}\s*from\s*['\"]react-router-dom['\"];?\n?", "", app_txt)
                    app_txt = _re.sub(r"import\s*\{[^}]*HashRouter[^}]*\}\s*from\s*['\"]react-router-dom['\"];?\n?", "", app_txt)
                    app_txt = _re.sub(r"<(?:Router|BrowserRouter|HashRouter)\s*>", "", app_txt)
                    app_txt = _re.sub(r"</(?:Router|BrowserRouter|HashRouter)\s*>", "", app_txt)
                    if 'Routes' not in _re.findall(r"import\s*\{([^}]*)\}", app_txt, _re.DOTALL).__repr__():
                        pass
                    app_path.write_text(app_txt, encoding='utf-8')
                    structural_fixes.append("Removed duplicate BrowserRouter from App.jsx")
                if 'BrowserRouter' not in main_txt and 'BrowserRouter' not in (main_path.read_text(encoding='utf-8')):
                    main_txt_cur = main_path.read_text(encoding='utf-8')
                    if '<App' in main_txt_cur and 'BrowserRouter' not in main_txt_cur:
                        if "from 'react-router-dom'" not in main_txt_cur and 'from "react-router-dom"' not in main_txt_cur:
                            main_txt_cur = "import { BrowserRouter } from 'react-router-dom';\n" + main_txt_cur
                        main_txt_cur = main_txt_cur.replace('<App />', '<BrowserRouter><App /></BrowserRouter>')
                        main_txt_cur = main_txt_cur.replace('<App/>', '<BrowserRouter><App /></BrowserRouter>')
                        main_path.write_text(main_txt_cur, encoding='utf-8')
                        structural_fixes.append("Added BrowserRouter wrapper to main.jsx")
        except Exception as e:
            logger.warning(f"BrowserRouter fix failed: {e}")

        # --- FIX 2: Replace <Outlet /> with {children} in Layout.jsx ---
        try:
            layout_path = proj_dir / 'src' / 'components' / 'Layout.jsx'
            if layout_path.exists():
                layout_txt = layout_path.read_text(encoding='utf-8')
                if '<Outlet' in layout_txt:
                    layout_txt = _re.sub(r"import\s*\{[^}]*Outlet[^}]*\}\s*from\s*['\"]react-router-dom['\"];?\n?", "", layout_txt)
                    layout_txt = layout_txt.replace('<Outlet />', '{children}')
                    layout_txt = layout_txt.replace('<Outlet/>', '{children}')
                    if '{ children }' not in layout_txt and '{children}' not in layout_txt.split('=>')[0] if '=>' in layout_txt else True:
                        layout_txt = _re.sub(
                            r'const\s+Layout\s*=\s*\(\s*\)',
                            'const Layout = ({ children })',
                            layout_txt
                        )
                        layout_txt = _re.sub(
                            r'function\s+Layout\s*\(\s*\)',
                            'function Layout({ children })',
                            layout_txt
                        )
                    layout_path.write_text(layout_txt, encoding='utf-8')
                    structural_fixes.append("Fixed Layout.jsx: replaced <Outlet/> with {children}")
                elif '{children}' in layout_txt or '{ children }' in layout_txt:
                    pass
                else:
                    func_sig = _re.search(r'(const\s+Layout\s*=\s*\([^)]*\)|function\s+Layout\s*\([^)]*\))', layout_txt)
                    if func_sig and 'children' not in func_sig.group(0):
                        layout_txt = _re.sub(
                            r'const\s+Layout\s*=\s*\(\s*\)',
                            'const Layout = ({ children })',
                            layout_txt
                        )
                        layout_txt = _re.sub(
                            r'function\s+Layout\s*\(\s*\)',
                            'function Layout({ children })',
                            layout_txt
                        )
                        layout_path.write_text(layout_txt, encoding='utf-8')
                        structural_fixes.append("Fixed Layout.jsx: added {children} parameter")
        except Exception as e:
            logger.warning(f"Layout Outlet fix failed: {e}")

        # --- FIX 3: Remove Layout wrapping from individual pages ---
        try:
            pages_dir = proj_dir / 'src' / 'pages'
            if pages_dir.exists():
                for page_file in pages_dir.glob('*.jsx'):
                    try:
                        ptxt = page_file.read_text(encoding='utf-8')
                        if "import Layout" in ptxt or "import { Layout" in ptxt:
                            ptxt = _re.sub(r"import\s+(?:Layout|\{\s*Layout\s*\})\s+from\s+['\"]\.\.\/components\/Layout['\"];?\n?", "", ptxt)
                            ptxt = _re.sub(r'\s*<Layout>\s*\n?', '\n', ptxt)
                            ptxt = _re.sub(r'\s*</Layout>\s*\n?', '\n', ptxt)
                            page_file.write_text(ptxt, encoding='utf-8')
                            structural_fixes.append(f"Removed Layout wrap from {page_file.name}")
                    except Exception:
                        pass
        except Exception as e:
            logger.warning(f"Page Layout removal failed: {e}")

        # --- FIX 4: Named→default imports for project components ---
        try:
            fixed_imports_count = 0
            for src_file in proj_dir.rglob('*.jsx'):
                try:
                    txt = src_file.read_text(encoding='utf-8')
                    original = txt
                    txt = _re.sub(
                        r"import\s*\{\s*(\w+)\s*\}\s*from\s*(['\"]\.\.?/(?:components|pages|utils)/\w+['\"])",
                        r"import \1 from \2",
                        txt
                    )
                    if txt != original:
                        src_file.write_text(txt, encoding='utf-8')
                        fixed_imports_count += 1
                except Exception:
                    pass
            if fixed_imports_count > 0:
                structural_fixes.append(f"Fixed named→default imports in {fixed_imports_count} files")
        except Exception as e:
            logger.warning(f"Import auto-fix failed: {e}")

        if structural_fixes:
            # #region agent log
            _dbg("preview: structural auto-fixes applied", {"fixes": structural_fixes}, "STRUCT")
            # #endregion
            for sf in structural_fixes:
                yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": f"Auto-fix: {sf}"})}\n\n'

        try:
            pkg_data_check = json.loads((proj_dir / 'package.json').read_text(encoding='utf-8'))
            all_deps = set(pkg_data_check.get('dependencies', {}).keys()) | set(pkg_data_check.get('devDependencies', {}).keys())
            extra_pkgs = set()
            for src_file in proj_dir.rglob('*.jsx'):
                try:
                    txt = src_file.read_text(encoding='utf-8')
                    for m in _re.finditer(r'''(?:import\s+.*?from\s+['"]|require\s*\(\s*['"])([a-z@][a-z0-9@/._-]*)''', txt):
                        pkg = m.group(1).split('/')[0] if not m.group(1).startswith('@') else '/'.join(m.group(1).split('/')[:2])
                        if pkg and pkg not in all_deps and not pkg.startswith('.') and not pkg.startswith('/'):
                            extra_pkgs.add(pkg)
                except: pass
            extra_pkgs -= {'react', 'react-dom', 'react-router-dom', 'lucide-react'}
            if extra_pkgs:
                yield f'data: {json.dumps({"type": "preview:step", "step": "fix", "message": f"Auto-installing missing packages: {", ".join(sorted(extra_pkgs))}..."})}\n\n'
                pkg_data_check.setdefault('dependencies', {})
                for p in extra_pkgs:
                    pkg_data_check['dependencies'][p] = 'latest'
                (proj_dir / 'package.json').write_text(json.dumps(pkg_data_check, indent=2), encoding='utf-8')
        except Exception as e:
            logger.warning(f"Auto-dep scan failed: {e}")

        yield f'data: {json.dumps({"type": "preview:step", "step": "install", "message": "Installing dependencies (npm install)..."})}\n\n'

        stdout, stderr, code = await _run_cmd(['npm', 'install', '--legacy-peer-deps'], proj, timeout=180)
        install_log = (stdout + '\n' + stderr).strip()

        # #region agent log
        _dbg("preview: npm install result", {"code": code, "install_log_len": len(install_log), "install_log_tail": install_log[-800:], "stdout_empty": len(stdout.strip()) == 0, "stderr_empty": len(stderr.strip()) == 0}, "D")
        # #endregion

        if code != 0:
            error_detail = install_log[-2000:]
            # #region agent log
            _dbg("preview: sending error to frontend", {"error_detail_len": len(error_detail), "error_detail_preview": error_detail[:400]}, "D")
            # #endregion
            logger.error(f"npm install failed for {project_id}: {error_detail[:300]}")
            yield f'data: {json.dumps({"type": "preview:install_log", "log": error_detail})}\n\n'
            yield f'data: {json.dumps({"type": "preview:error", "step": "install", "message": "npm install failed", "errors": error_detail})}\n\n'
            yield 'data: [DONE]\n\n'
            return

        yield f'data: {json.dumps({"type": "preview:step", "step": "install_done", "message": "Dependencies installed successfully"})}\n\n'
        yield f'data: {json.dumps({"type": "preview:step", "step": "starting", "message": f"Starting dev server on port {PREVIEW_PORT}..."})}\n\n'

        try:
            import threading, queue
            vite_args = ['npx', 'vite', '--port', str(PREVIEW_PORT), '--host', '0.0.0.0', '--strictPort']
            # #region agent log
            _dbg("preview: starting vite via Popen", {"args": vite_args, "cwd": proj}, "B2")
            # #endregion
            proc = subprocess.Popen(
                vite_args, cwd=proj, shell=(os.name == 'nt'),
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                text=True, errors='replace'
            )
            preview_processes[project_id] = {'process': proc, 'port': PREVIEW_PORT, 'status': 'starting'}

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
            ready = False
            has_error = False
            try:
                for tick in range(60):
                    await asyncio.sleep(1)
                    while not output_q.empty():
                        line = output_q.get_nowait()
                        if line is None:
                            break
                        combined += line

                    yield f'data: {json.dumps({"type": "preview:log", "log": combined[-500:]})}\n\n'

                    if 'ready in' in combined.lower() or f'localhost:{PREVIEW_PORT}' in combined or 'Local:' in combined:
                        ready = True
                        await asyncio.sleep(2)
                        while not output_q.empty():
                            line = output_q.get_nowait()
                            if line is not None:
                                combined += line
                        break
                    if proc.poll() is not None:
                        break

                error_markers = ['[ERROR]', 'Error:', 'SyntaxError', 'Cannot find module', 'Failed to', 'No matching export', 'is not defined', 'Unexpected token', 'Port', 'EADDRINUSE']
                for marker in error_markers:
                    if marker in combined:
                        has_error = True
                        break

                # #region agent log
                _dbg("preview: vite startup result", {"ready": ready, "has_error": has_error, "combined_len": len(combined), "combined_tail": combined[-400:]}, "B2")
                # #endregion

            except Exception as e:
                # #region agent log
                _dbg("preview: vite loop exception", {"error": str(e)}, "B2")
                # #endregion
                yield f'data: {json.dumps({"type": "preview:error", "step": "run", "message": str(e), "errors": combined[-1500:]})}\n\n'
                yield 'data: [DONE]\n\n'
                return

            if ready and has_error:
                preview_processes[project_id]['status'] = 'error'
                yield f'data: {json.dumps({"type": "preview:ready", "port": PREVIEW_PORT, "url": f"http://localhost:{PREVIEW_PORT}"})}\n\n'
                yield f'data: {json.dumps({"type": "preview:error", "step": "runtime", "message": "App started but has code errors", "errors": combined[-2000:]})}\n\n'
            elif ready:
                preview_processes[project_id]['status'] = 'running'
                yield f'data: {json.dumps({"type": "preview:ready", "port": PREVIEW_PORT, "url": f"http://localhost:{PREVIEW_PORT}"})}\n\n'
            else:
                yield f'data: {json.dumps({"type": "preview:error", "step": "run", "message": "Dev server failed to start", "errors": combined[-2000:]})}\n\n'

        except Exception as e:
            yield f'data: {json.dumps({"type": "preview:error", "step": "run", "message": str(e)})}\n\n'

        yield 'data: [DONE]\n\n'

    return StreamingResponse(stream(), media_type='text/event-stream')

@api.post('/projects/{project_id}/preview/stop')
async def stop_preview(project_id: str):
    if project_id in preview_processes:
        proc = preview_processes[project_id].get('process')
        if proc:
            try:
                proc.kill()
                proc.wait(timeout=5)
            except: pass
        del preview_processes[project_id]
    return {'stopped': True}

@api.get('/projects/{project_id}/preview/status')
async def preview_status(project_id: str):
    if project_id not in preview_processes:
        return {'running': False}
    info = preview_processes[project_id]
    proc = info.get('process')
    running = proc is not None and proc.poll() is None
    return {'running': running, 'port': info.get('port'), 'status': info.get('status', 'unknown')}

# ─── Fix Errors with AI ──────────────────────────────────────────────────────
@api.post('/fix-errors')
async def fix_errors(req: FixErrorsRequest):
    model = req.model or 'openai/gpt-4o'
    if model.startswith('openai/') and not OPENAI_API_KEY:
        raise HTTPException(400, 'No OpenAI API key')
    elif not model.startswith('openai/') and not OPENROUTER_API_KEY:
        raise HTTPException(400, 'No API key')

    async def stream():
        try:
            async for event_sse in agent.fix_errors(
                req.project_id, req.errors,
                req.spec_summary or '', req.model or 'openai/gpt-4o'
            ):
                yield event_sse
        except Exception as e:
            yield f'data: {json.dumps({"type": "agent:error", "message": str(e)})}\n\n'
        yield 'data: [DONE]\n\n'

    return StreamingResponse(stream(), media_type='text/event-stream')

# ─── Playwright Testing Endpoints ─────────────────────────────────────────────
class TestRequest(BaseModel):
    project_id: str
    port: Optional[int] = 4000

@api.post('/projects/{project_id}/test')
async def test_project(project_id: str):
    """Run Playwright UI tests on the live preview. Preview must be running."""
    proj_dir = GENERATED_DIR / project_id
    if not proj_dir.exists():
        raise HTTPException(404, 'No build found')

    if project_id not in preview_processes or not preview_processes[project_id].get('process'):
        raise HTTPException(400, 'Preview not running. Start preview first.')

    port = preview_processes[project_id].get('port', PREVIEW_PORT)

    try:
        from tester import UITester
        tester = UITester(proj_dir)
        report = await tester.test_app(f'http://localhost:{port}')
        return report.to_dict()
    except ImportError:
        raise HTTPException(500, 'Playwright not installed. Run: pip install playwright && python -m playwright install chromium')
    except Exception as e:
        raise HTTPException(500, f'Test failed: {str(e)[:300]}')

@api.get('/projects/{project_id}/test/screenshot')
async def get_test_screenshot(project_id: str, name: str = 'before.png'):
    """Serve a Playwright test screenshot."""
    from fastapi.responses import FileResponse
    proj_dir = GENERATED_DIR / project_id
    safe_name = name.replace('..', '').replace('\\', '/').split('/')[-1]
    screenshot_path = proj_dir / '_test' / safe_name
    if not screenshot_path.exists():
        raise HTTPException(404, 'Screenshot not found')
    return FileResponse(str(screenshot_path), media_type='image/png')

@api.get('/projects/{project_id}/test/results')
async def get_test_results(project_id: str):
    """Get the latest test results if available."""
    proj_dir = GENERATED_DIR / project_id
    results_path = proj_dir / '_test' / 'results.json'
    if results_path.exists():
        try:
            return json.loads(results_path.read_text(encoding='utf-8'))
        except: pass
    return {'status': 'no_results', 'message': 'No test results available. Run tests first.'}

app.include_router(api)
