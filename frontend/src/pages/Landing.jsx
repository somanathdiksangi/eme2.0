import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, ArrowRight, Sparkles, Code2, FileText, Hammer, Brain, Terminal } from 'lucide-react'

export default function Landing() {
  const navigate = useNavigate()
  const [idea, setIdea] = useState('')

  const handleGo = () => {
    if (idea.trim()) navigate('/new', { state: { initialIdea: idea.trim() } })
    else navigate('/new')
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-zinc-900">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
            <Zap className="w-4 h-4 text-black" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-lg">AppForge</span>
        </div>
        <button onClick={() => navigate('/dashboard')} className="text-sm text-zinc-400 hover:text-white transition-colors">Dashboard</button>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex items-center gap-2 mb-6 px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs font-medium text-amber-400">Powered by Superpowers + OpenHands</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold max-w-2xl leading-tight mb-4">
          Describe your idea.<br />
          <span className="text-amber-400">We build it.</span>
        </h1>
        <p className="text-zinc-500 text-base max-w-md mb-10">No coding needed. Just tell us what you want — our AI agent brainstorms, plans, and generates a complete working app.</p>

        <div className="w-full max-w-lg mb-12">
          <div className="flex gap-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-2 focus-within:border-amber-500/30 transition-colors shadow-lg shadow-black/20">
            <input value={idea} onChange={e => setIdea(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleGo() }}
              placeholder="An e-commerce store for handmade jewelry..." className="flex-1 bg-transparent text-sm placeholder-zinc-600 px-4 py-3 focus:outline-none" />
            <button onClick={handleGo} className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-3 rounded-xl transition-colors text-sm shrink-0">
              Start Building <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-3xl w-full">
          {[
            { icon: Brain, label: 'Explore', desc: 'Understand your idea', color: 'text-violet-400' },
            { icon: FileText, label: 'Spec', desc: 'Detailed blueprint', color: 'text-amber-400' },
            { icon: Code2, label: 'Plan', desc: 'File structure + tasks', color: 'text-sky-400' },
            { icon: Hammer, label: 'Build', desc: 'Generate all code', color: 'text-emerald-400' },
            { icon: Terminal, label: 'Ship', desc: 'Download & deploy', color: 'text-pink-400' },
          ].map(({ icon: Icon, label, desc, color }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="text-xs font-bold text-zinc-300">{label}</span>
              <span className="text-[10px] text-zinc-600">{desc}</span>
            </div>
          ))}
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-zinc-700 border-t border-zinc-900">
        AppForge · Built with Superpowers methodology + OpenHands architecture
      </footer>
    </div>
  )
}
