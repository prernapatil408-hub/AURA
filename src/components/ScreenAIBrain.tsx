import React, { useState } from 'react';
import { BRAIN_SECTIONS } from '../data/mockData';

interface ScreenAIBrainProps {
  onAskAura: (promptText?: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const ScreenAIBrain: React.FC<ScreenAIBrainProps> = ({
  onAskAura,
  onShowToast
}) => {
  const [preferences, setPreferences] = useState(BRAIN_SECTIONS.preferences);
  const [activeTab, setActiveTab] = useState<'all' | 'context' | 'decisions' | 'people' | 'projects'>('all');

  const togglePreference = (index: number) => {
    setPreferences((prev) =>
      prev.map((item, i) => (i === index ? { ...item, enabled: !item.enabled } : item))
    );
    onShowToast('Preference updated');
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#090d16] text-[#f8fafc] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#090d16]/90 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-purple-500 flex items-center justify-center text-white shadow-sm">
              <span className="material-symbols-outlined text-[19px]">neurology</span>
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#f8fafc] tracking-tight">AI Brain</h1>
              <p className="text-xs text-slate-400">Meeting memory & personal knowledge index</p>
            </div>
          </div>

          <button
            onClick={() => onAskAura()}
            className="px-3.5 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-xs font-semibold text-[#38bdf8] border border-sky-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">chat</span>
            <span>Ask Aura</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-5">
        {/* Encrypted Memory Banner */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-[#38bdf8] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">shield</span>
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#f8fafc]">Private Knowledge Vault</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Your meeting transcriptions and decision indexes are encrypted and isolated to your workspace.
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-500/10 text-[#38bdf8] border border-sky-500/20 shrink-0">
            Encrypted
          </span>
        </div>

        {/* Brain Nav Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'all' as const, label: 'Overview' },
            { id: 'context' as const, label: 'Recent Context' },
            { id: 'decisions' as const, label: 'Decisions' },
            { id: 'people' as const, label: 'Collaborators' },
            { id: 'projects' as const, label: 'Projects' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-[#38bdf8] border border-sky-500/40 shadow-xs'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* SECTION: Recent Context */}
        {(activeTab === 'all' || activeTab === 'context') && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Recent Memory Threads
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {BRAIN_SECTIONS.recentContext.map((ctx, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between space-y-2"
                >
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#38bdf8]">
                      {ctx.time}
                    </span>
                    <h3 className="text-xs font-bold text-[#f8fafc] mt-1">{ctx.title}</h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{ctx.summary}</p>
                  </div>
                  <button
                    onClick={() => onAskAura(`Tell me more about ${ctx.title}`)}
                    className="text-left text-xs font-medium text-[#38bdf8] hover:underline pt-2 cursor-pointer"
                  >
                    Query thread →
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION: Decisions */}
        {(activeTab === 'all' || activeTab === 'decisions') && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Decisions Index
              </h2>
              <span className="text-xs text-slate-400">{BRAIN_SECTIONS.decisions.length} recorded</span>
            </div>

            <div className="space-y-2">
              {BRAIN_SECTIONS.decisions.map((dec, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-[16px] text-purple-400 mt-0.5 shrink-0">
                      verified
                    </span>
                    <div>
                      <p className="text-[#f8fafc] font-medium">{dec.text}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {dec.meeting} · {dec.date}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onShowToast('Decision copied to clipboard')}
                    className="text-slate-400 hover:text-[#38bdf8] text-[11px] shrink-0 cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION: Projects & Topics */}
        {(activeTab === 'all' || activeTab === 'projects') && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Projects */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Active Projects
              </h2>

              <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
                {BRAIN_SECTIONS.projects.map((proj, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/50 transition-colors"
                  >
                    <div>
                      <h4 className="text-xs font-semibold text-[#f8fafc]">{proj.name}</h4>
                      <p className="text-[11px] text-slate-400">Active {proj.lastActive}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800 text-xs font-medium text-[#38bdf8] border border-slate-700">
                      {proj.meetingsCount} meetings
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Topics */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Indexed Topics
              </h2>

              <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
                <div className="flex flex-wrap gap-2">
                  {BRAIN_SECTIONS.topics.map((t, idx) => (
                    <button
                      key={idx}
                      onClick={() => onAskAura(`What did we discuss about ${t}?`)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 hover:text-[#38bdf8] border border-slate-700 transition-all cursor-pointer"
                    >
                      #{t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION: Frequent Collaborators */}
        {(activeTab === 'all' || activeTab === 'people') && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Collaborators
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {BRAIN_SECTIONS.importantPeople.map((person, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold text-xs shrink-0">
                    {person.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#f8fafc] truncate">{person.name}</h4>
                    <p className="text-[11px] text-slate-400 truncate">{person.role}</p>
                    <span className="text-[10px] text-[#38bdf8]">{person.meetingsShared} meetings</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION: Preferences */}
        {activeTab === 'all' && (
          <section className="space-y-3">
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              AI Configuration
            </h2>

            <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
              {preferences.map((pref, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2 border-b border-slate-800/80 last:border-none"
                >
                  <div>
                    <h4 className="text-xs font-semibold text-[#f8fafc]">{pref.label}</h4>
                    <p className="text-[11px] text-slate-400">{pref.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={pref.enabled}
                    onChange={() => togglePreference(idx)}
                    className="w-4 h-4 accent-sky-500 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
