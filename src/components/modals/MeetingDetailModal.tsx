import React, { useState } from 'react';
import { MeetingItem, SmartHighlight, INITIAL_SMART_HIGHLIGHTS } from '../../data/mockData';

interface MeetingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting: MeetingItem | null;
  onJoinMeeting: (meeting: MeetingItem) => void;
  onAskAura: (promptText?: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const MeetingDetailModal: React.FC<MeetingDetailModalProps> = ({
  isOpen,
  onClose,
  meeting,
  onJoinMeeting,
  onAskAura,
  onShowToast
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'highlights' | 'transcript' | 'notes' | 'actions'>('overview');
  const [highlights, setHighlights] = useState<SmartHighlight[]>(
    meeting?.smartHighlights || INITIAL_SMART_HIGHLIGHTS
  );

  const handleTogglePin = (id: string) => {
    setHighlights((prev) =>
      prev.map((h) => (h.id === id ? { ...h, isPinned: !h.isPinned } : h))
    );
  };

  if (!isOpen || !meeting) return null;

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Google Meet':
        return 'videocam';
      case 'Zoom':
        return 'video_camera_front';
      case 'Microsoft Teams':
        return 'groups';
      default:
        return 'meeting_room';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-start justify-between gap-3 bg-slate-950">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-[#38bdf8] border border-slate-700">
                <span className="material-symbols-outlined text-[14px]">
                  {getPlatformIcon(meeting.platform)}
                </span>
                {meeting.platform}
              </span>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300">
                <span className="material-symbols-outlined text-[13px]">schedule</span>
                {meeting.date} · {meeting.time}
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-[#f8fafc] tracking-tight leading-snug">
              {meeting.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {meeting.status !== 'completed' && (
              <button
                onClick={() => {
                  onClose();
                  onJoinMeeting(meeting);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">videocam</span>
                <span>Join</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              aria-label="Close modal"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-4 border-b border-slate-800 bg-slate-950/60 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview' as const, label: 'Overview', icon: 'dashboard' },
            { id: 'highlights' as const, label: 'Highlights', icon: 'auto_awesome' },
            { id: 'transcript' as const, label: 'Transcript', icon: 'transcribe' },
            { id: 'notes' as const, label: 'Notes', icon: 'edit_note' },
            { id: 'actions' as const, label: 'Action Items', icon: 'check_circle' }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 py-2.5 px-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-[#38bdf8] text-[#38bdf8]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-900 text-xs">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-[#38bdf8]">neurology</span>
                  <span className="font-semibold text-slate-200">{meeting.aiAssistantStatus}</span>
                </div>

                <button
                  onClick={() => onAskAura(`Summarize ${meeting.title}`)}
                  className="px-3 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-[#38bdf8] border border-sky-500/30 font-medium transition-all cursor-pointer"
                >
                  Ask Aura
                </button>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  AI Summary
                </span>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 leading-relaxed">
                  {meeting.summary}
                </div>
              </div>

              {meeting.decisions && meeting.decisions.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Key Decisions
                  </span>
                  <div className="space-y-1.5">
                    {meeting.decisions.map((dec, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-slate-200">
                        <span className="material-symbols-outlined text-[15px] text-purple-400">check_circle</span>
                        <span>{dec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {meeting.actionItems && meeting.actionItems.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Action Items
                  </span>
                  <div className="space-y-1.5">
                    {meeting.actionItems.map((act, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-slate-200">
                        <span className="material-symbols-outlined text-[15px] text-[#38bdf8]">task_alt</span>
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'highlights' && (
            <div className="space-y-2.5">
              {highlights.map((hl) => (
                <div
                  key={hl.id}
                  className={`p-3 rounded-xl border transition-all ${
                    hl.isPinned ? 'bg-slate-950 border-sky-500/40' : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold text-[#38bdf8] uppercase">{hl.category}</span>
                    <button
                      onClick={() => {
                        handleTogglePin(hl.id);
                        onShowToast(hl.isPinned ? 'Unpinned' : 'Pinned');
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      <span className="material-symbols-outlined text-[15px]">push_pin</span>
                    </button>
                  </div>
                  <p className="text-slate-200 font-medium">"{hl.text}"</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'transcript' && (
            <div className="space-y-2">
              {meeting.transcript?.map((t, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-semibold text-[#38bdf8]">{t.speaker}</span>
                    <span className="text-slate-500 font-mono">{t.time}</span>
                  </div>
                  <p className="text-slate-300">{t.text}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-3">
              <textarea
                defaultValue={meeting.notes || meeting.summary}
                rows={6}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-[#f8fafc] focus:outline-none focus:border-[#38bdf8]"
              />
              <button
                onClick={() => onShowToast('Notes updated')}
                className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer"
              >
                Save Notes
              </button>
            </div>
          )}

          {activeTab === 'actions' && (
            <div className="space-y-2">
              {meeting.actionItems?.map((act, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-200">{act}</span>
                  <button
                    onClick={() => onShowToast('Added to tasks')}
                    className="px-2.5 py-1 rounded bg-slate-800 text-[#38bdf8] text-[11px] font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
