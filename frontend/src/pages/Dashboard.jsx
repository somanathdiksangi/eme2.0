import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Plus, Sparkles, FileText, Hammer, Brain, Trash2, Clock, MessageSquare } from 'lucide-react'
import axios from 'axios'

const API = '/api'

const PHASE_BADGE = {
  explore: { label: 'Exploring', color: 'bg-violet-500/10 text-violet-400 border-violet-500/20' },
  design: { label: 'Designing', color: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  spec: { label: 'Spec Ready', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  plan: { label: 'Planned', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  build: { label: 'Built', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/projects`).then(r => setProjects(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const deleteProject = async (id, e) => {
    e.stopPropagation()
    try {
      await axios.delete(`${API}/projects/${id}`)
      setProjects(prev => prev.filter(p => p.id !== id))
    } catch {}
  }

  return (
    <div className="min-h-screen bg-[#09090b]">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-900">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center"><Zap className="w-4 h-4 text-black" strokeWidth={2.5} /></div>
          <span className="font-bold text-lg">AppForge</span>
        </div>
        <button onClick={() => navigate('/new')} className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-xl transition-colors text-sm">
          <Plus className="w-4 h-4" />New Project
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-1">Your Projects</h1>
        <p className="text-sm text-zinc-500 mb-8">Apps you've brainstormed, designed, and built with AppForge AI.</p>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-4"><Sparkles className="w-8 h-8 text-zinc-700" /></div>
            <h3 className="font-semibold text-zinc-400 mb-2">No projects yet</h3>
            <p className="text-sm text-zinc-600 mb-6">Start building your first app with AI.</p>
            <button onClick={() => navigate('/new')} className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2.5 rounded-xl transition-colors text-sm">
              <Plus className="w-4 h-4" />Create Your First App
            </button>
          </div>
        ) : (
          <div className="grid gap-3">
            {projects.map(p => {
              const badge = PHASE_BADGE[p.phase] || PHASE_BADGE.explore
              return (
                <div key={p.id} onClick={() => navigate(`/project/${p.id}`)}
                  className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
                      {p.phase === 'build' ? <Hammer className="w-5 h-5 text-emerald-400" /> : p.phase === 'spec' ? <FileText className="w-5 h-5 text-amber-400" /> : <Brain className="w-5 h-5 text-violet-400" />}
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{p.name}</div>
                      <div className="flex items-center gap-3 text-xs text-zinc-500 mt-0.5">
                        <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{p.message_count || 0} msgs</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(p.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2.5 py-1 rounded-lg border font-medium ${badge.color}`}>{badge.label}</span>
                    <button onClick={e => deleteProject(p.id, e)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-zinc-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
