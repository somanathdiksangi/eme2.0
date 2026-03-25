import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import {
  Send, Zap, ChevronDown, CheckCircle2, FileText, Sparkles,
  Copy, Download, ArrowLeft, AlertCircle, Loader2, Hammer, Code2,
  File, Folder, FolderOpen, Check, Package, Terminal, ListChecks,
  Play, ChevronRight, Brain, PenLine, Eye, Globe, Square, Wrench,
  RefreshCw, ExternalLink, MonitorPlay, TestTube2, Camera, Shield,
  CircleCheck, CircleX, CircleDot
} from 'lucide-react'
import { AVAILABLE_MODELS, STARTER_IDEAS } from '../mock'
import axios from 'axios'

const API = '/api'

const PHASES = [
  { id: 'explore', label: 'Explore', icon: Brain },
  { id: 'design',  label: 'Design',  icon: PenLine },
  { id: 'spec',    label: 'Spec',    icon: FileText },
  { id: 'plan',    label: 'Plan',    icon: ListChecks },
  { id: 'build',   label: 'Build',   icon: Hammer },
]

const EXT_LANG = {
  jsx: 'React', js: 'JavaScript', tsx: 'TypeScript', ts: 'TypeScript',
  py: 'Python', css: 'CSS', html: 'HTML', json: 'JSON', md: 'Markdown',
}
const EXT_COLORS = {
  jsx: 'text-sky-400', js: 'text-yellow-400', tsx: 'text-blue-400', ts: 'text-blue-400',
  py: 'text-green-400', css: 'text-pink-400', html: 'text-orange-400', json: 'text-amber-400',
  md: 'text-zinc-400',
}
function getExt(p) { return p.split('.').pop()?.toLowerCase() || '' }
function getColor(p) { return EXT_COLORS[getExt(p)] || 'text-zinc-500' }

/* ── SpecContent ─────────────────────────────────────────────────────────────── */
function SpecContent({ text }) {
  return (
    <div className="space-y-0.5 text-sm">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('# ')) return <h1 key={i} className="text-lg font-extrabold text-white mt-2 mb-3">{line.slice(2)}</h1>
        if (line.startsWith('## ')) return <h2 key={i} className="text-xs font-bold text-zinc-200 mt-5 mb-2 pb-1.5 border-b border-zinc-800">{line.slice(3)}</h2>
        if (line.startsWith('### ')) return <h3 key={i} className="text-xs font-semibold text-zinc-300 mt-3 mb-1">{line.slice(4)}</h3>
        if (line.startsWith('- ')) return <div key={i} className="flex gap-2 text-xs text-zinc-400 py-0.5"><span className="text-amber-500 shrink-0">→</span><span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong class="text-zinc-200">$1</strong>') }} /></div>
        if (line.startsWith('| ')) return <div key={i} className="text-xs text-zinc-400 font-mono py-0.5 overflow-x-auto">{line}</div>
        if (line.startsWith('```')) return <div key={i} className="h-0" />
        if (line.trim() === '') return <div key={i} className="h-1" />
        return <p key={i} className="text-xs text-zinc-400 leading-relaxed" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-zinc-200">$1</strong>').replace(/`(.*?)`/g, '<code class="bg-zinc-800 text-amber-400 px-1 rounded text-[10px]">$1</code>') }} />
      })}
    </div>
  )
}

/* ── ChatBubble ──────────────────────────────────────────────────────────────── */
function ChatBubble({ msg, isStreaming }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`flex gap-2.5 fade-in-up ${isUser ? 'flex-row-reverse' : ''}`}>
      {!isUser && <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5"><Sparkles className="w-3.5 h-3.5 text-amber-400" /></div>}
      <div className={`flex flex-col gap-1 max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${isUser ? 'bg-amber-500 text-black font-semibold rounded-tr-sm' : 'bg-zinc-800 text-zinc-200 rounded-tl-sm'}`}
          dangerouslySetInnerHTML={{ __html: isUser ? msg.content : msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} />
        {isStreaming && <span className="cursor-blink text-amber-400 ml-1" />}
      </div>
    </div>
  )
}

/* ── ModelPicker ─────────────────────────────────────────────────────────────── */
function ModelPicker({ model, setModel }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => { const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(o => !o)} className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs font-medium hover:border-zinc-700 transition-colors">
        <Sparkles className="w-3 h-3 text-amber-400" /><span className="max-w-[100px] truncate">{model.name}</span><ChevronDown className="w-3 h-3 text-zinc-500" />
      </button>
      {open && <div className="absolute right-0 top-full mt-1 w-56 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden">
        {AVAILABLE_MODELS.map(m => (
          <button key={m.id} onClick={() => { setModel(m); setOpen(false) }} className={`w-full flex items-center justify-between px-4 py-2.5 hover:bg-zinc-800 transition-colors text-left ${m.id === model.id ? 'bg-zinc-800' : ''}`}>
            <div><div className="text-xs font-semibold">{m.name}</div><div className="text-xs text-zinc-500">{m.provider}</div></div>
            {m.badge && <span className={`text-xs px-1.5 py-0.5 rounded-full border ${m.badge === 'Free' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-zinc-800 text-zinc-500 border-zinc-700'}`}>{m.badge}</span>}
          </button>
        ))}
      </div>}
    </div>
  )
}

/* ── FileTree ────────────────────────────────────────────────────────────────── */
function FileTree({ files, selected, onSelect }) {
  const tree = {}
  files.forEach(f => {
    const parts = f.path.split('/')
    let node = tree
    parts.forEach((part, i) => {
      if (i === parts.length - 1) node[part] = { _file: f }
      else { node[part] = node[part] || {}; node = node[part] }
    })
  })
  return <div className="py-1">{renderTree(tree, '', 0, selected, onSelect)}</div>
}
function renderTree(obj, prefix, depth, selected, onSelect) {
  return Object.keys(obj).sort((a, b) => {
    const af = !!obj[a]._file, bf = !!obj[b]._file
    if (af !== bf) return af ? 1 : -1
    return a.localeCompare(b)
  }).map(key => {
    if (key === '_file') return null
    const val = obj[key], full = prefix ? `${prefix}/${key}` : key
    if (val._file) return (
      <button key={full} onClick={() => onSelect(full)} className={`w-full flex items-center gap-2 px-2 py-1 rounded text-xs hover:bg-zinc-800 transition-colors ${selected === full ? 'bg-zinc-800 text-white' : 'text-zinc-400'}`} style={{ paddingLeft: `${depth * 12 + 8}px` }}>
        <File className={`w-3.5 h-3.5 shrink-0 ${getColor(key)}`} /><span className="truncate">{key}</span>
      </button>
    )
    return <FolderNode key={full} name={key} obj={val} prefix={full} depth={depth} selected={selected} onSelect={onSelect} />
  })
}
function FolderNode({ name, obj, prefix, depth, selected, onSelect }) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-2 px-2 py-1 rounded text-xs text-zinc-300 hover:bg-zinc-800 transition-colors" style={{ paddingLeft: `${depth * 12 + 8}px` }}>
        {open ? <FolderOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" /> : <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />}<span className="font-medium">{name}</span>
      </button>
      {open && renderTree(obj, prefix, depth + 1, selected, onSelect)}
    </div>
  )
}

/* ── CodeViewer ──────────────────────────────────────────────────────────────── */
function CodeViewer({ code, filePath }) {
  const [copied, setCopied] = useState(false)
  const lines = code.split('\n')
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2"><File className={`w-3.5 h-3.5 ${getColor(filePath)}`} /><span className="text-xs font-medium text-zinc-300">{filePath}</span><span className="text-[10px] text-zinc-600">{EXT_LANG[getExt(filePath)] || ''}</span></div>
        <button onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000) }} className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1 rounded hover:bg-zinc-800 transition-colors">
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}{copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="flex-1 overflow-auto">
        <div className="flex text-xs font-mono leading-5">
          <div className="select-none text-right text-zinc-700 py-3 px-3 border-r border-zinc-800 bg-zinc-950 sticky left-0 shrink-0">{lines.map((_, i) => <div key={i}>{i + 1}</div>)}</div>
          <pre className="py-3 px-4 text-zinc-300 overflow-x-auto flex-1"><code>{code}</code></pre>
        </div>
      </div>
    </div>
  )
}

/* ── Agent Terminal (OpenHands-style event log) ──────────────────────────────── */
function AgentTerminal({ events }) {
  const ref = useRef(null)
  useEffect(() => { ref.current?.scrollIntoView({ behavior: 'smooth' }) }, [events])
  const iconMap = {
    'agent:think': <Brain className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />,
    'agent:plan': <ListChecks className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />,
    'agent:write': <PenLine className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />,
    'agent:run': <Play className="w-3.5 h-3.5 text-green-400 shrink-0 mt-0.5" />,
    'agent:review': <Eye className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />,
    'agent:test': <TestTube2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />,
    'agent:verify': <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />,
    'agent:error': <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />,
    'agent:done': <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />,
    'agent:message': null,
  }
  const colorMap = {
    'agent:think': 'text-violet-300', 'agent:plan': 'text-amber-300',
    'agent:write': 'text-emerald-300', 'agent:run': 'text-green-300',
    'agent:review': 'text-sky-300', 'agent:test': 'text-cyan-300',
    'agent:verify': 'text-amber-300',
    'agent:error': 'text-red-300', 'agent:done': 'text-emerald-300',
  }
  return (
    <div className="flex-1 overflow-auto p-4 bg-zinc-950 font-mono text-xs space-y-1.5">
      <div className="text-zinc-600 mb-2">AppForge Agent v3.0 — Powered by Superpowers + OpenHands</div>
      {events.map((ev, i) => {
        if (ev.type === 'agent:message') return null
        return (
          <div key={i} className={`flex items-start gap-2 fade-in-up ${colorMap[ev.type] || 'text-zinc-400'}`}>
            {iconMap[ev.type] || <ChevronRight className="w-3.5 h-3.5 text-zinc-600 shrink-0 mt-0.5" />}
            <span>{ev.message || ev.file || JSON.stringify(ev)}</span>
          </div>
        )
      })}
      <div ref={ref} />
    </div>
  )
}

/* ── PlanView ────────────────────────────────────────────────────────────────── */
function PlanView({ plan, completedTasks }) {
  if (!plan) return null
  return (
    <div className="p-4 space-y-4 overflow-auto">
      <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
        <Package className="w-3.5 h-3.5" /><span className="font-bold text-zinc-300">{plan.project_name}</span>
        <span>·</span><span>{plan.file_structure?.length || 0} files</span><span>·</span><span>{plan.tasks?.length || 0} tasks</span>
      </div>
      <div>
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">File Structure</h3>
        <div className="space-y-1">
          {(plan.file_structure || []).map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <File className={`w-3 h-3 ${getColor(f.path)}`} />
              <span className="text-zinc-300 font-mono">{f.path}</span>
              <span className="text-zinc-600 truncate">{f.description}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Tasks</h3>
        <div className="space-y-2">
          {(plan.tasks || []).map((t, i) => {
            const done = completedTasks.has(t.id)
            return (
              <div key={i} className={`flex items-start gap-2 p-2 rounded-lg border ${done ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-zinc-800 bg-zinc-900/50'}`}>
                {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> : <div className="w-4 h-4 rounded-full border border-zinc-700 shrink-0 mt-0.5" />}
                <div>
                  <div className="text-xs font-semibold text-zinc-200">Task {t.id}: {t.title}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">{t.description}</div>
                  <div className="flex gap-1 mt-1 flex-wrap">{(t.files || []).map(f => <span key={f} className="text-[9px] bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded font-mono">{f}</span>)}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════════ */
export default function ProjectChat({ isNew }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const bottomRef = useRef(null)

  const [projectId, setProjectId] = useState(isNew ? null : id)
  const [messages, setMessages] = useState([])
  const [spec, setSpec] = useState(null)
  const [plan, setPlan] = useState(null)
  const [input, setInput] = useState(location.state?.initialIdea || '')
  const [model, setModel] = useState(AVAILABLE_MODELS[0])
  const [phase, setPhase] = useState('explore')
  const [isTyping, setIsTyping] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [projectName, setProjectName] = useState('New Project')
  const [error, setError] = useState(null)
  const [backendOk, setBackendOk] = useState(null)
  const [userMsgCount, setUserMsgCount] = useState(0)

  // Agent terminal state
  const [agentEvents, setAgentEvents] = useState([])
  const [isBuilding, setIsBuilding] = useState(false)
  const [isPlanGenerating, setIsPlanGenerating] = useState(false)
  const [completedTasks, setCompletedTasks] = useState(new Set())

  // File browser state
  const [buildFiles, setBuildFiles] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileContent, setFileContent] = useState(null)
  const [buildDone, setBuildDone] = useState(false)

  // Right panel tab
  const [rightTab, setRightTab] = useState('spec')

  // Preview state
  const [previewUrl, setPreviewUrl] = useState(null)
  const [previewRunning, setPreviewRunning] = useState(false)
  const [previewStarting, setPreviewStarting] = useState(false)
  const [previewLog, setPreviewLog] = useState('')
  const [previewErrors, setPreviewErrors] = useState('')
  const [isFixing, setIsFixing] = useState(false)
  const iframeRef = useRef(null)

  // Test state
  const [testResults, setTestResults] = useState(null)
  const [isTesting, setIsTesting] = useState(false)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, isTyping])
  useEffect(() => { axios.get(`${API}/`).then(r => setBackendOk(r.data?.openrouter ?? false)).catch(() => setBackendOk(false)) }, [])

  const ensureProject = useCallback(async (name) => {
    if (projectId) return projectId
    try {
      const r = await axios.post(`${API}/projects`, { name: name || 'New Project', model: model.id })
      setProjectId(r.data.id)
      return r.data.id
    } catch { return null }
  }, [projectId, model.id])

  useEffect(() => {
    if (isNew && location.state?.initialIdea) {
      setTimeout(() => handleSend(location.state.initialIdea), 200)
    }
  }, [])

  useEffect(() => {
    if (!isNew && id) {
      axios.get(`${API}/projects/${id}`).then(r => {
        const p = r.data
        setProjectName(p.name || 'Project')
        setPhase(p.phase || 'explore')
        if (p.spec) setSpec(p.spec)
        if (p.plan) {
          try { setPlan(typeof p.plan === 'string' ? JSON.parse(p.plan) : p.plan) } catch {}
        }
        if (p.phase === 'build' || p.status === 'built') {
          setBuildDone(true)
          axios.get(`${API}/projects/${id}/files`).then(fr => {
            if (fr.data.files) setBuildFiles(fr.data.files)
          }).catch(() => {})
        }
      }).catch(() => {})
      axios.get(`${API}/projects/${id}/messages`).then(r => {
        const msgs = r.data.map(m => ({ role: m.role === 'assistant' ? 'ai' : m.role, content: m.content }))
        setMessages(msgs)
        setUserMsgCount(msgs.filter(m => m.role === 'user').length)
      }).catch(() => {})
    }
  }, [id, isNew])

  /* ── Parse SSE events ────────────────────────────────────────────────────── */
  function parseEventStream(line) {
    if (!line.startsWith('data: ') || line === 'data: [DONE]') return null
    try { return JSON.parse(line.slice(6)) } catch { return null }
  }

  async function readEventStream(response, { onChunk, onEvent, onPhase }) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let full = '', buffer = ''
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      for (const line of lines) {
        const d = parseEventStream(line)
        if (!d) continue
        if (d.type === 'agent:error' && d.message) throw new Error(d.message)
        if (d.chunk) { full += d.chunk; onChunk?.(full) }
        if (d.phase) onPhase?.(d.phase)
        if (d.type) onEvent?.(d)
      }
    }
    return full
  }

  /* ── Chat ─────────────────────────────────────────────────────────────────── */
  const handleSend = async (overrideText) => {
    const text = (overrideText || input).trim()
    if (!text || isTyping || isStreaming) return
    setError(null)
    if (userMsgCount === 0) {
      const w = text.split(' ').slice(0, 6).join(' ')
      setProjectName(w.charAt(0).toUpperCase() + w.slice(1))
    }
    setMessages(prev => [...prev, { id: `u${Date.now()}`, role: 'user', content: text }])
    setInput('')
    const newCount = userMsgCount + 1
    setUserMsgCount(newCount)
    if (backendOk === false) { setError('Backend offline'); return }

    setIsTyping(true)
    try {
      const pid = await ensureProject(text.slice(0, 60))
      if (!pid) throw new Error('Failed to create project')
      setIsTyping(false); setIsStreaming(true)
      const aiId = `a${Date.now()}`
      setMessages(prev => [...prev, { id: aiId, role: 'assistant', content: '' }])

      const resp = await fetch(`${API}/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: pid, message: text, model: model.id })
      })
      if (!resp.ok) throw new Error(await resp.text())

      const full = await readEventStream(resp, {
        onChunk: t => setMessages(prev => prev.map(m => m.id === aiId ? { ...m, content: t } : m)),
        onPhase: p => setPhase(p),
        onEvent: ev => { if (ev.type !== 'agent:message') setAgentEvents(prev => [...prev, ev]) }
      })
      setMessages(prev => prev.map(m => m.id === aiId ? { ...m, content: full } : m))

      if (full.includes('# ') && full.includes('## ') && (full.includes('Core Features') || full.includes('Overview'))) {
        setSpec(full); setPhase('spec'); setRightTab('spec')
      }
    } catch (e) {
      if (e.name !== 'AbortError') { setError(e.message); setMessages(prev => prev.filter(m => m.content !== '')) }
    } finally { setIsTyping(false); setIsStreaming(false) }
  }

  /* ── Force Spec ──────────────────────────────────────────────────────────── */
  const handleForceSpec = async () => {
    if (!projectId || isStreaming) return
    setError(null); setIsStreaming(true)
    const aiId = `spec${Date.now()}`
    setMessages(prev => [...prev, { id: aiId, role: 'assistant', content: '' }])
    try {
      const resp = await fetch(`${API}/generate-spec`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, model: model.id })
      })
      if (!resp.ok) throw new Error(await resp.text())
      const full = await readEventStream(resp, {
        onChunk: t => setMessages(prev => prev.map(m => m.id === aiId ? { ...m, content: t } : m)),
        onPhase: () => setPhase('spec'),
        onEvent: ev => { if (ev.type !== 'agent:message') setAgentEvents(prev => [...prev, ev]) }
      })
      setMessages(prev => prev.map(m => m.id === aiId ? { ...m, content: full } : m))
      setSpec(full); setPhase('spec'); setRightTab('spec')
    } catch (e) { setError(e.message) }
    finally { setIsStreaming(false) }
  }

  /* ── Generate Plan ───────────────────────────────────────────────────────── */
  const handleGeneratePlan = async () => {
    if (!spec || !projectId || isPlanGenerating) return
    setError(null); setIsPlanGenerating(true); setRightTab('terminal')
    setAgentEvents(prev => [...prev, { type: 'agent:think', message: 'Starting plan generation...' }])
    try {
      const resp = await fetch(`${API}/generate-plan`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, spec, model: model.id })
      })
      if (!resp.ok) throw new Error(await resp.text())
      await readEventStream(resp, {
        onEvent: ev => {
          if (ev.type !== 'agent:message') setAgentEvents(prev => [...prev, ev])
          if (ev.plan) { setPlan(ev.plan); setPhase('plan'); setRightTab('plan') }
        }
      })
    } catch (e) { setError(e.message) }
    finally { setIsPlanGenerating(false) }
  }

  /* ── Build ───────────────────────────────────────────────────────────────── */
  const handleBuild = async () => {
    if (!spec || !plan || !projectId || isBuilding) return
    setError(null); setIsBuilding(true); setPhase('build'); setRightTab('terminal')
    setBuildFiles([]); setBuildDone(false); setSelectedFile(null); setFileContent(null)
    setCompletedTasks(new Set())
    setAgentEvents(prev => [...prev, { type: 'agent:think', message: 'Starting build process...' }])

    try {
      const resp = await fetch(`${API}/build`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, spec, plan: JSON.stringify(plan), model: model.id })
      })
      if (!resp.ok) throw new Error(await resp.text())

      await readEventStream(resp, {
        onEvent: ev => {
          if (ev.type !== 'agent:message') setAgentEvents(prev => [...prev, ev])
          if (ev.type === 'agent:write') {
            setBuildFiles(prev => [...prev, { path: ev.file, size: ev.size }])
          }
          if (ev.type === 'agent:done' && ev.task_id) {
            setCompletedTasks(prev => new Set([...prev, ev.task_id]))
          }
          if (ev.type === 'agent:done' && ev.phase === 'build') {
            setBuildDone(true)
            if (ev.files) setBuildFiles(ev.files)
          }
          if (ev.type === 'agent:test') {
            setTestResults(ev)
          }
          if (ev.type === 'agent:done' && ev.phase === 'verified') {
            setBuildDone(true)
          }
        }
      })
    } catch (e) {
      setError(e.message)
      setAgentEvents(prev => [...prev, { type: 'agent:error', message: e.message }])
    } finally { setIsBuilding(false) }
  }

  /* ── File operations ─────────────────────────────────────────────────────── */
  const handleFileSelect = async (path) => {
    setSelectedFile(path); setRightTab('code'); setFileContent(null)
    try {
      const r = await axios.get(`${API}/projects/${projectId}/file-content`, { params: { path } })
      setFileContent(r.data.content)
    } catch { setFileContent('// Failed to load file') }
  }
  const handleDownload = () => window.open(`${API}/projects/${projectId}/download`, '_blank')
  const copySpec = () => { navigator.clipboard.writeText(spec || '') }
  const downloadSpec = () => {
    const blob = new Blob([spec || ''], { type: 'text/markdown' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `${projectName.replace(/\s+/g, '-').toLowerCase()}-spec.md`; a.click()
  }

  /* ── Preview (Live execution) ────────────────────────────────────────────── */
  const startPreview = async () => {
    if (!projectId || previewStarting) return
    setPreviewStarting(true); setPreviewErrors(''); setPreviewLog(''); setPreviewUrl(null)
    setRightTab('preview')
    setAgentEvents(prev => [...prev, { type: 'agent:run', message: 'Starting live preview...' }])
    try {
      const resp = await fetch(`${API}/projects/${projectId}/preview/start`, { method: 'POST' })
      if (!resp.ok) throw new Error(await resp.text())
      const reader = resp.body.getReader()
      const decoder = new TextDecoder()
      let buf = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop() || ''
        for (const line of lines) {
          if (!line.startsWith('data: ') || line === 'data: [DONE]') continue
          try {
            const ev = JSON.parse(line.slice(6))
            if (ev.type === 'preview:step') {
              setPreviewLog(prev => prev + '\n' + ev.message)
              setAgentEvents(prev => [...prev, { type: 'agent:run', message: ev.message }])
            }
            if (ev.type === 'preview:install_log' || ev.type === 'preview:log') {
              setPreviewLog(prev => prev + '\n' + (ev.log || ''))
            }
            if (ev.type === 'preview:ready') {
              // #region agent log
              fetch('http://127.0.0.1:7317/ingest/51cc8946-db63-487b-8646-49f86f709942',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'3e879f'},body:JSON.stringify({sessionId:'3e879f',location:'ProjectChat.jsx:preview:ready',message:'preview:ready received',data:{url:ev.url,port:ev.port},timestamp:Date.now()})}).catch(()=>{});
              // #endregion
              setPreviewUrl(ev.url)
              setPreviewRunning(true)
              setAgentEvents(prev => [...prev, { type: 'agent:done', message: `Preview live at ${ev.url}` }])
            }
            if (ev.type === 'preview:error') {
              // #region agent log
              fetch('http://127.0.0.1:7317/ingest/51cc8946-db63-487b-8646-49f86f709942',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'3e879f'},body:JSON.stringify({sessionId:'3e879f',location:'ProjectChat.jsx:preview:error',message:'preview:error received',data:{step:ev.step,msg:ev.message,errLen:(ev.errors||'').length},timestamp:Date.now()})}).catch(()=>{});
              // #endregion
              setPreviewErrors(ev.errors || ev.message || 'Unknown error')
              setPreviewLog(prev => prev + '\nERROR: ' + (ev.message || ''))
              setAgentEvents(prev => [...prev, { type: 'agent:error', message: ev.message || 'Preview error' }])
            }
          } catch {}
        }
      }
    } catch (e) {
      setPreviewErrors(e.message)
      setAgentEvents(prev => [...prev, { type: 'agent:error', message: e.message }])
    } finally { setPreviewStarting(false) }
  }

  const stopPreview = async () => {
    try {
      await fetch(`${API}/projects/${projectId}/preview/stop`, { method: 'POST' })
    } catch {}
    setPreviewRunning(false); setPreviewUrl(null)
    setAgentEvents(prev => [...prev, { type: 'agent:think', message: 'Preview stopped' }])
  }

  const handleFixErrors = async () => {
    if (!projectId || !previewErrors || isFixing) return
    setIsFixing(true); setRightTab('terminal')
    setAgentEvents(prev => [...prev, { type: 'agent:think', message: 'AI is analyzing and fixing errors...' }])
    try {
      const resp = await fetch(`${API}/fix-errors`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId, errors: previewErrors, spec_summary: (spec || '').slice(0, 500), model: model.id })
      })
      if (!resp.ok) throw new Error(await resp.text())
      await readEventStream(resp, {
        onEvent: ev => {
          if (ev.type !== 'agent:message') setAgentEvents(prev => [...prev, ev])
          if (ev.type === 'agent:done' && ev.phase === 'fix') {
            setPreviewErrors('')
          }
        }
      })
    } catch (e) {
      setAgentEvents(prev => [...prev, { type: 'agent:error', message: e.message }])
    } finally { setIsFixing(false) }
  }

  const refreshPreview = () => {
    if (iframeRef.current) iframeRef.current.src = previewUrl
  }

  /* ── Run Playwright Tests ─────────────────────────────────────────────── */
  const runTests = async () => {
    if (!projectId || isTesting) return
    setIsTesting(true); setTestResults(null); setRightTab('tests')
    setAgentEvents(prev => [...prev, { type: 'agent:run', message: 'Running Playwright UI tests...' }])
    try {
      const r = await axios.post(`${API}/projects/${projectId}/test`)
      setTestResults(r.data)
      setAgentEvents(prev => [...prev, {
        type: r.data.status === 'pass' ? 'agent:done' : 'agent:error',
        message: `Tests ${r.data.status}: ${r.data.summary || ''}`
      }])
    } catch (e) {
      const msg = e.response?.data?.detail || e.message
      setTestResults({ status: 'error', summary: msg, console_errors: [], page_errors: [], screenshots: [] })
      setAgentEvents(prev => [...prev, { type: 'agent:error', message: `Test error: ${msg}` }])
    } finally { setIsTesting(false) }
  }

  const phaseIdx = PHASES.findIndex(p => p.id === phase)
  const showSpecBtn = userMsgCount >= 2 && !spec && !isStreaming

  return (
    <div className="h-screen bg-[#09090b] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-900 shrink-0">
        <div className="flex items-center gap-2.5">
          <button onClick={() => navigate('/dashboard')} className="p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"><ArrowLeft className="w-4 h-4 text-zinc-500" /></button>
          <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center"><Zap className="w-3.5 h-3.5 text-black" strokeWidth={2.5} /></div>
          <span className="font-semibold text-sm max-w-[160px] truncate">{projectName}</span>
          {backendOk === true && <span className="flex items-center gap-1 text-[10px] text-emerald-500"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Live</span>}
          {backendOk === false && <span className="flex items-center gap-1 text-[10px] text-red-400"><span className="w-1.5 h-1.5 rounded-full bg-red-400" />Offline</span>}
        </div>
        {/* Phase stepper */}
        <div className="hidden md:flex items-center gap-0.5">
          {PHASES.map((p, i) => {
            const Icon = p.icon
            return (
              <React.Fragment key={p.id}>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  p.id === phase ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  : i < phaseIdx ? 'text-emerald-400' : 'text-zinc-700'
                }`}>
                  {i < phaseIdx ? <CheckCircle2 className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                  {p.label}
                </div>
                {i < PHASES.length - 1 && <div className="w-3 h-px bg-zinc-800" />}
              </React.Fragment>
            )
          })}
        </div>
        <ModelPicker model={model} setModel={setModel} />
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* ── Left: Chat ── */}
        <div className="flex flex-col w-full md:w-[38%] border-r border-zinc-900 shrink-0">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-8 px-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4"><Sparkles className="w-7 h-7 text-amber-400" /></div>
                <h2 className="font-bold text-base mb-1">What do you want to build?</h2>
                <p className="text-xs text-zinc-500 max-w-xs mb-5">Describe your app idea. No technical knowledge needed.</p>
                <div className="flex flex-col gap-2 w-full max-w-xs">
                  {STARTER_IDEAS.map(idea => (
                    <button key={idea} onClick={() => setInput(idea)} className="text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-300 px-3 py-2 rounded-lg transition-colors text-left">{idea}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, idx) => <ChatBubble key={msg.id} msg={msg} isStreaming={isStreaming && idx === messages.length - 1 && msg.role === 'assistant'} />)}
            {isTyping && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0"><Sparkles className="w-3.5 h-3.5 text-amber-400" /></div>
                <div className="bg-zinc-800 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">{[0, 160, 320].map(d => <span key={d} className="w-1.5 h-1.5 rounded-full bg-zinc-500 typing-dot" style={{ animationDelay: `${d}ms` }} />)}</div>
              </div>
            )}
            {error && <div className="flex items-start gap-2 bg-red-500/5 border border-red-500/20 rounded-xl px-3 py-2.5 fade-in-up"><AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" /><p className="text-xs text-red-300">{error}</p></div>}
            {showSpecBtn && (
              <div className="flex justify-center pt-2 fade-in-up">
                <button onClick={handleForceSpec} className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold rounded-xl transition-colors"><FileText className="w-4 h-4" />Generate App Spec Now</button>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="p-3 border-t border-zinc-900">
            <div className="flex gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-2 focus-within:border-zinc-700 transition-colors">
              <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }} placeholder="Describe your idea or answer the question..." rows={1} className="flex-1 bg-transparent text-sm text-zinc-200 placeholder-zinc-600 resize-none focus:outline-none px-2 py-1.5" style={{ minHeight: '34px', maxHeight: '100px' }} />
              <button onClick={() => handleSend()} disabled={!input.trim() || isTyping || isStreaming} className="p-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 disabled:cursor-not-allowed text-black rounded-lg transition-colors shrink-0">
                {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Right: Multi-tab panel ── */}
        <div className="hidden md:flex flex-col flex-1 min-w-0">
          {!spec && !plan && agentEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-5"><Sparkles className="w-8 h-8 text-zinc-700" /></div>
              <h3 className="font-semibold text-zinc-400 mb-2 text-sm">Your workspace</h3>
              <p className="text-xs text-zinc-600 max-w-xs mb-6">Spec, plan, agent terminal, and code files will appear here as the AI works.</p>
              <div className="space-y-2 w-full max-w-xs">
                {['Explore → understand your idea (Superpowers)', 'Design → choose the best approach', 'Spec → detailed blueprint', 'Plan → file structure + tasks', 'Build → generate real code (OpenHands-style)'].map(item => (
                  <div key={item} className="flex items-center gap-2 text-xs text-zinc-600"><ChevronRight className="w-3 h-3 text-zinc-800" />{item}</div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {/* Tabs */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-900 shrink-0 overflow-x-auto">
                <div className="flex items-center gap-1">
                  {spec && <button onClick={() => setRightTab('spec')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${rightTab === 'spec' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-zinc-500 hover:text-zinc-300'}`}><FileText className="w-3 h-3" />Spec</button>}
                  {plan && <button onClick={() => setRightTab('plan')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${rightTab === 'plan' ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' : 'text-zinc-500 hover:text-zinc-300'}`}><ListChecks className="w-3 h-3" />Plan</button>}
                  {agentEvents.length > 0 && <button onClick={() => setRightTab('terminal')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${rightTab === 'terminal' ? 'bg-zinc-700/30 text-zinc-300 border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}><Terminal className="w-3 h-3" />Agent{isBuilding && <Loader2 className="w-2.5 h-2.5 animate-spin" />}</button>}
                  {fileContent !== null && <button onClick={() => setRightTab('code')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${rightTab === 'code' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 'text-zinc-500 hover:text-zinc-300'}`}><Code2 className="w-3 h-3" />{selectedFile?.split('/').pop()}</button>}
                  {buildDone && <button onClick={() => setRightTab('preview')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${rightTab === 'preview' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'text-zinc-500 hover:text-zinc-300'}`}><MonitorPlay className="w-3 h-3" />Preview{previewRunning && <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />}</button>}
                  {buildDone && <button onClick={() => setRightTab('tests')} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${rightTab === 'tests' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-zinc-500 hover:text-zinc-300'}`}><TestTube2 className="w-3 h-3" />Tests{testResults && <span className={`w-1.5 h-1.5 rounded-full ${testResults.status === 'pass' ? 'bg-green-400' : testResults.status === 'fail' ? 'bg-red-400' : 'bg-amber-400'}`} />}</button>}
                </div>
                <div className="flex gap-1">
                  {rightTab === 'spec' && spec && <>
                    <button onClick={copySpec} className="text-[10px] text-zinc-500 hover:text-zinc-300 px-2 py-1 rounded hover:bg-zinc-800 transition-colors flex items-center gap-1"><Copy className="w-3 h-3" />Copy</button>
                    <button onClick={downloadSpec} className="text-[10px] text-zinc-500 hover:text-zinc-300 px-2 py-1 rounded hover:bg-zinc-800 transition-colors flex items-center gap-1"><Download className="w-3 h-3" />Export</button>
                  </>}
                  {buildDone && <button onClick={handleDownload} className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 font-medium"><Download className="w-3 h-3" />Download ZIP</button>}
                </div>
              </div>

              {/* Content area */}
              <div className="flex-1 flex overflow-hidden">
                {/* File sidebar (when build done) */}
                {buildDone && buildFiles.length > 0 && (rightTab === 'terminal' || rightTab === 'code') && (
                  <div className="w-48 border-r border-zinc-900 overflow-y-auto shrink-0 bg-zinc-950">
                    <div className="px-3 py-2 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Files ({buildFiles.length})</div>
                    <FileTree files={buildFiles} selected={selectedFile} onSelect={handleFileSelect} />
                  </div>
                )}

                <div className="flex-1 overflow-hidden flex flex-col">
                  {rightTab === 'spec' && spec && <div className="h-full overflow-y-auto p-5"><SpecContent text={spec} /></div>}
                  {rightTab === 'plan' && <PlanView plan={plan} completedTasks={completedTasks} />}
                  {rightTab === 'terminal' && <AgentTerminal events={agentEvents} />}
                  {rightTab === 'code' && fileContent !== null && selectedFile && <CodeViewer code={fileContent} filePath={selectedFile} />}
                  {rightTab === 'code' && fileContent === null && <div className="flex items-center justify-center h-full text-zinc-600 text-xs"><Loader2 className="w-4 h-4 animate-spin mr-2" />Loading...</div>}

                  {/* Preview Tab */}
                  {rightTab === 'preview' && (
                    <div className="h-full flex flex-col">
                      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800 bg-zinc-950 shrink-0">
                        <div className="flex items-center gap-2">
                          {previewRunning ? (
                            <span className="flex items-center gap-1.5 text-[11px] text-green-400 font-medium"><span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />Live</span>
                          ) : previewStarting ? (
                            <span className="flex items-center gap-1.5 text-[11px] text-amber-400 font-medium"><Loader2 className="w-3 h-3 animate-spin" />Starting...</span>
                          ) : (
                            <span className="text-[11px] text-zinc-500">Not running</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {previewRunning && <>
                            <button onClick={refreshPreview} className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors" title="Refresh"><RefreshCw className="w-3.5 h-3.5" /></button>
                            <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors" title="Open in new tab"><ExternalLink className="w-3.5 h-3.5" /></a>
                            <button onClick={stopPreview} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 text-[10px] font-medium transition-colors"><Square className="w-3 h-3" />Stop</button>
                          </>}
                          {!previewRunning && !previewStarting && (
                            <button onClick={startPreview} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 text-[10px] font-medium transition-colors"><Play className="w-3 h-3" />Launch Preview</button>
                          )}
                        </div>
                      </div>
                      <div className="flex-1 overflow-hidden bg-white relative">
                        {previewUrl && previewRunning ? (
                          <iframe ref={iframeRef} src={previewUrl} className="w-full h-full border-0" title="App Preview" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals" />
                        ) : previewStarting ? (
                          <div className="flex flex-col items-center justify-center h-full bg-[#09090b] gap-3">
                            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
                            <span className="text-sm text-zinc-400">Installing dependencies & starting dev server...</span>
                            <pre className="max-w-md max-h-40 overflow-auto text-[10px] text-zinc-600 bg-zinc-900 rounded-lg p-3 mt-2 whitespace-pre-wrap">{previewLog.slice(-800)}</pre>
                          </div>
                        ) : previewErrors ? (
                          <div className="flex flex-col items-center justify-center h-full bg-[#09090b] gap-3 p-6">
                            <AlertCircle className="w-8 h-8 text-red-400" />
                            <span className="text-sm font-medium text-red-400">Preview failed — errors detected</span>
                            <pre className="max-w-lg max-h-48 overflow-auto text-[10px] text-red-300 bg-red-500/5 border border-red-500/20 rounded-lg p-3 whitespace-pre-wrap">{previewErrors.slice(-1200)}</pre>
                            <div className="flex gap-2">
                              <button onClick={handleFixErrors} disabled={isFixing} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-colors disabled:opacity-50">
                                {isFixing ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />AI Fixing...</> : <><Wrench className="w-3.5 h-3.5" />Auto-Fix with AI</>}
                              </button>
                              <button onClick={startPreview} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium text-xs transition-colors">
                                <RefreshCw className="w-3.5 h-3.5" />Retry
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full bg-[#09090b] gap-3">
                            <MonitorPlay className="w-10 h-10 text-zinc-700" />
                            <span className="text-sm text-zinc-500">Click "Launch Preview" to run your app</span>
                            <button onClick={startPreview} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold text-sm transition-colors mt-2">
                              <Play className="w-4 h-4" />Launch Preview
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tests Tab */}
                  {rightTab === 'tests' && (
                    <div className="h-full flex flex-col overflow-auto">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-950 shrink-0">
                        <div className="flex items-center gap-2">
                          <TestTube2 className="w-4 h-4 text-cyan-400" />
                          <span className="text-xs font-bold text-zinc-300">Automated UI Tests</span>
                          {testResults && (
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                              testResults.status === 'pass' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                              testResults.status === 'fail' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                              'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>{testResults.status?.toUpperCase()}</span>
                          )}
                        </div>
                        <button onClick={runTests} disabled={isTesting || !previewRunning}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 text-[10px] font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                          {isTesting ? <><Loader2 className="w-3 h-3 animate-spin" />Running...</> : <><Play className="w-3 h-3" />Run Tests</>}
                        </button>
                      </div>

                      <div className="flex-1 overflow-auto p-4 space-y-4">
                        {!testResults && !isTesting && (
                          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                            <TestTube2 className="w-10 h-10 text-zinc-700" />
                            <span className="text-sm text-zinc-500">Run Playwright tests to check your app</span>
                            <p className="text-[10px] text-zinc-600 max-w-xs">Tests will take screenshots, fill forms, click buttons, and check for console errors.</p>
                            {!previewRunning && <p className="text-[10px] text-amber-400">Launch preview first to run tests</p>}
                          </div>
                        )}

                        {isTesting && (
                          <div className="flex flex-col items-center justify-center h-full gap-3">
                            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
                            <span className="text-sm text-zinc-400">Running Playwright tests...</span>
                            <p className="text-[10px] text-zinc-600">Taking screenshots, filling forms, checking errors</p>
                          </div>
                        )}

                        {testResults && !isTesting && (
                          <div className="space-y-4">
                            {/* Summary Card */}
                            <div className={`p-4 rounded-xl border ${
                              testResults.status === 'pass' ? 'bg-green-500/5 border-green-500/20' :
                              testResults.status === 'fail' ? 'bg-red-500/5 border-red-500/20' :
                              'bg-amber-500/5 border-amber-500/20'
                            }`}>
                              <div className="flex items-center gap-2 mb-2">
                                {testResults.status === 'pass' ? <CircleCheck className="w-5 h-5 text-green-400" /> :
                                 testResults.status === 'fail' ? <CircleX className="w-5 h-5 text-red-400" /> :
                                 <CircleDot className="w-5 h-5 text-amber-400" />}
                                <span className="text-sm font-bold text-zinc-200">{testResults.status?.toUpperCase()}</span>
                                {testResults.duration_ms && <span className="text-[10px] text-zinc-500">{testResults.duration_ms}ms</span>}
                              </div>
                              <p className="text-xs text-zinc-400">{testResults.summary}</p>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { label: 'Forms', value: testResults.forms_found || 0, color: 'text-blue-400' },
                                { label: 'Buttons', value: testResults.buttons_found || 0, color: 'text-violet-400' },
                                { label: 'Links', value: testResults.links_found || 0, color: 'text-cyan-400' },
                              ].map(s => (
                                <div key={s.label} className="bg-zinc-900 rounded-lg p-3 text-center border border-zinc-800">
                                  <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
                                  <div className="text-[10px] text-zinc-500">{s.label}</div>
                                </div>
                              ))}
                            </div>

                            {/* Blank Screen Warning */}
                            {testResults.blank_screen && (
                              <div className="flex items-start gap-2 bg-red-500/5 border border-red-500/20 rounded-xl p-3">
                                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-xs font-medium text-red-300">Blank Screen Detected</p>
                                  <p className="text-[10px] text-red-400/70 mt-0.5">The app rendered no visible content. This usually means a routing or rendering error.</p>
                                </div>
                              </div>
                            )}

                            {/* Console Errors */}
                            {testResults.console_errors?.length > 0 && (
                              <div>
                                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Console Errors ({testResults.console_errors.length})</h4>
                                <div className="space-y-1">
                                  {testResults.console_errors.slice(0, 10).map((err, i) => (
                                    <div key={i} className="text-[10px] text-red-300 bg-red-500/5 border border-red-500/10 rounded-lg px-3 py-2 font-mono break-all">{err}</div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Page Errors */}
                            {testResults.page_errors?.length > 0 && (
                              <div>
                                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Page Errors ({testResults.page_errors.length})</h4>
                                <div className="space-y-1">
                                  {testResults.page_errors.slice(0, 5).map((err, i) => (
                                    <div key={i} className="text-[10px] text-red-300 bg-red-500/5 border border-red-500/10 rounded-lg px-3 py-2 font-mono break-all">{err}</div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Navigation Results */}
                            {testResults.navigation_results?.length > 0 && (
                              <div>
                                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Navigation ({testResults.navigation_results.length} pages tested)</h4>
                                <div className="space-y-1">
                                  {testResults.navigation_results.map((nav, i) => (
                                    <div key={i} className="flex items-center justify-between text-[10px] bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
                                      <span className="font-mono text-zinc-300">{nav.path}</span>
                                      <span className={nav.has_content ? 'text-green-400' : 'text-red-400'}>
                                        {nav.has_content ? 'OK' : nav.error ? 'Error' : 'Empty'}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Screenshots */}
                            {testResults.screenshots?.length > 0 && (
                              <div>
                                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Screenshots</h4>
                                <div className="grid grid-cols-2 gap-2">
                                  {testResults.screenshots.map((s, i) => (
                                    <div key={i} className="border border-zinc-800 rounded-lg overflow-hidden">
                                      <img
                                        src={`${API}/projects/${projectId}/test/screenshot?name=${s.split('/').pop()}`}
                                        alt={s}
                                        className="w-full h-auto"
                                        loading="lazy"
                                      />
                                      <div className="text-[9px] text-zinc-500 px-2 py-1 bg-zinc-900">{s.split('/').pop()}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              {spec && !plan && !isPlanGenerating && !isBuilding && (
                <div className="p-3 border-t border-zinc-900">
                  <button onClick={handleGeneratePlan} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-violet-500 to-violet-400 hover:from-violet-400 hover:to-violet-300 text-white font-bold rounded-xl transition-all text-sm shadow-lg shadow-violet-500/10">
                    <ListChecks className="w-4 h-4" />Generate Implementation Plan
                  </button>
                </div>
              )}
              {isPlanGenerating && (
                <div className="p-3 border-t border-zinc-900">
                  <div className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-900 text-zinc-400 font-medium rounded-xl text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />Generating plan...
                  </div>
                </div>
              )}
              {plan && !buildDone && !isBuilding && (
                <div className="p-3 border-t border-zinc-900">
                  <button onClick={handleBuild} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-black font-bold rounded-xl transition-all text-sm shadow-lg shadow-emerald-500/10">
                    <Hammer className="w-4 h-4" />Build This App — Execute All Tasks
                  </button>
                </div>
              )}
              {isBuilding && (
                <div className="p-3 border-t border-zinc-900">
                  <div className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-900 text-emerald-400 font-medium rounded-xl text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />Building... Agent is generating files
                  </div>
                </div>
              )}
              {buildDone && !isBuilding && !previewRunning && !previewStarting && (
                <div className="p-3 border-t border-zinc-900">
                  <button onClick={() => { setRightTab('preview'); startPreview() }} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-400 hover:from-green-400 hover:to-emerald-300 text-black font-bold rounded-xl transition-all text-sm shadow-lg shadow-green-500/10">
                    <Play className="w-4 h-4" />Launch Live Preview
                  </button>
                </div>
              )}
              {previewStarting && (
                <div className="p-3 border-t border-zinc-900">
                  <div className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-900 text-amber-400 font-medium rounded-xl text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />Starting preview... installing & launching
                  </div>
                </div>
              )}
              {previewRunning && (
                <div className="p-3 border-t border-zinc-900 flex gap-2">
                  <button onClick={stopPreview} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 text-red-400 border border-red-500/20 font-medium rounded-xl text-sm hover:bg-red-500/20 transition-colors">
                    <Square className="w-3.5 h-3.5" />Stop
                  </button>
                  <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-500/10 text-green-400 border border-green-500/20 font-medium rounded-xl text-sm hover:bg-green-500/20 transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" />Open in Browser
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
