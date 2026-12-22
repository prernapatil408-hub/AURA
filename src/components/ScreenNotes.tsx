import React, { useState } from 'react';
import { MeetingItem } from '../data/mockData';

interface ScreenNotesProps {
  meetings: MeetingItem[];
  onViewMeetingDetail: (meeting: MeetingItem) => void;
  onAskAura: (promptText?: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const ScreenNotes: React.FC<ScreenNotesProps> = ({
  meetings,
  onViewMeetingDetail,
  onAskAura,
  onShowToast
}) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Summaries' | 'Action Items' | 'Decisions'>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  // Filter and search
  const filteredMeetings = meetings.filter((m) => {
    const q = search.toLowerCase();
    const matchesSearch =
      m.title.toLowerCase().includes(q) ||
      (m.summary && m.summary.toLowerCase().includes(q)) ||
      (m.notes && m.notes.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (filterType === 'Action Items') return m.actionItems && m.actionItems.length > 0;
    if (filterType === 'Decisions') return m.decisions && m.decisions.length > 0;
    return true;
  });

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#090d16] text-[#f8fafc] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#090d16]/90 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#f8fafc] tracking-tight">Meeting Notes</h1>
            <p className="text-xs text-slate-400">Summaries, decisions & action items hub</p>
          </div>

          <button
            onClick={() => onAskAura('Summarize all my recent meeting notes')}
            className="px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-xs font-semibold text-[#38bdf8] border border-sky-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">chat</span>
            <span className="hidden sm:inline">Ask Aura</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-5">
        {/* Controls */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="material-symbols-outlined text-[18px] text-slate-500 absolute left-3 top-1/2 -translate-y-1/2">
                search
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes, decisions, keywords..."
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-[#f8fafc] placeholder:text-slate-500 focus:outline-none focus:border-[#38bdf8]"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-slate-400">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-[#f8fafc] focus:outline-none focus:border-[#38bdf8]"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {(['All', 'Summaries', 'Action Items', 'Decisions'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterType(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
                  filterType === tab
                    ? 'bg-slate-800 text-[#38bdf8] border border-sky-500/40 shadow-xs'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800/80'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Notes Cards */}
        <div className="space-y-4">
          {filteredMeetings.length > 0 ? (
            filteredMeetings.map((meeting) => (
              <div
                key={meeting.id}
                className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3.5 shadow-sm group"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {meeting.date} · {meeting.time}
                    </span>
                    <h2
                      onClick={() => onViewMeetingDetail(meeting)}
                      className="text-base font-bold text-[#f8fafc] group-hover:text-[#38bdf8] cursor-pointer transition-colors mt-0.5"
                    >
                      {meeting.title}
                    </h2>
                  </div>

                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-medium text-[#38bdf8] shrink-0">
                    {meeting.platform}
                  </span>
                </div>

                {/* AI Summary Preview */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                  <span className="font-semibold text-[#38bdf8] block mb-1">AI Summary</span>
                  <p>{meeting.summary}</p>
                </div>

                {/* Decisions */}
                {meeting.decisions && meeting.decisions.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Decisions ({meeting.decisions.length})
                    </span>
                    <div className="space-y-1">
                      {meeting.decisions.map((decision, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-xs text-slate-200 p-2 rounded-lg bg-slate-950/40 border border-slate-800/50"
                        >
                          <span className="material-symbols-outlined text-[15px] text-purple-400 shrink-0">
                            check_circle
                          </span>
                          <span>{decision}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action items */}
                {meeting.actionItems && meeting.actionItems.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Action Items ({meeting.actionItems.length})
                    </span>
                    <div className="space-y-1">
                      {meeting.actionItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-xs text-slate-200 p-2 rounded-lg bg-slate-950/40 border border-slate-800/50"
                        >
                          <span className="material-symbols-outlined text-[15px] text-[#38bdf8] shrink-0">
                            task_alt
                          </span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Actions */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {meeting.participantCount} participants
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(meeting.notes || meeting.summary || '');
                        onShowToast('Notes copied');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">content_copy</span>
                      <span>Copy</span>
                    </button>

                    <button
                      onClick={() => onViewMeetingDetail(meeting)}
                      className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-all cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-10 text-center bg-slate-900/60 border border-slate-800 rounded-2xl space-y-2">
              <span className="material-symbols-outlined text-[32px] text-slate-500">
                description
              </span>
              <p className="text-xs font-semibold text-[#f8fafc]">No matching notes found</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
