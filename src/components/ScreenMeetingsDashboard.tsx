import React, { useState } from 'react';
import {
  BRAND_ASSETS,
  USER_PROFILE_DATA,
  MeetingItem,
  PlatformType
} from '../data/mockData';

interface ScreenMeetingsDashboardProps {
  meetings: MeetingItem[];
  onOpenNewMeeting: () => void;
  onOpenSchedule: () => void;
  onOpenJoinCode: () => void;
  onJoinMeeting: (meeting: MeetingItem) => void;
  onViewMeetingDetail: (meeting: MeetingItem) => void;
  onAskAura: (promptText?: string) => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const ScreenMeetingsDashboard: React.FC<ScreenMeetingsDashboardProps> = ({
  meetings,
  onOpenNewMeeting,
  onOpenSchedule,
  onOpenJoinCode,
  onJoinMeeting,
  onViewMeetingDetail,
  onAskAura,
  onShowToast
}) => {
  const [filter, setFilter] = useState<'All' | 'Today' | 'Upcoming' | 'Recorded' | 'AI Attended'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering meetings
  const filteredMeetings = meetings.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.platform.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.summary && m.summary.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filter === 'Today') return m.date.toLowerCase() === 'today';
    if (filter === 'Upcoming') return m.status === 'upcoming' || m.status === 'live';
    if (filter === 'Recorded') return m.status === 'completed';
    if (filter === 'AI Attended') return m.isAiAttended === true;
    return true;
  });

  const upcomingMeetings = filteredMeetings.filter((m) => m.status === 'upcoming' || m.status === 'live');
  const recentMeetings = filteredMeetings.filter((m) => m.status === 'completed');

  const getPlatformIcon = (platform: PlatformType) => {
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
    <div className="flex flex-col w-full min-h-screen bg-[#090d16] text-[#f8fafc] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#090d16]/90 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_ASSETS.logo}
              alt="Aura"
              className="h-8 w-auto object-contain cursor-pointer transition-transform hover:scale-105"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-[#f8fafc]">Aura</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                <span className="text-xs text-slate-400 font-medium">Meeting Intelligence</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live AI Status Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-medium text-[#38bdf8]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-pulse" />
              <span>AI Active</span>
            </div>

            {/* Ask Aura Shortcut */}
            <button
              onClick={() => onAskAura()}
              className="px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-[#38bdf8] text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              title="Ask Aura Assistant"
            >
              <span className="material-symbols-outlined text-[18px]">neurology</span>
              <span className="hidden sm:inline">Ask Aura</span>
            </button>

            {/* User Profile */}
            <button
              onClick={() => onShowToast(`${USER_PROFILE_DATA.name} • ${USER_PROFILE_DATA.role}`)}
              className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-[#38bdf8] transition-all cursor-pointer"
              title={`${USER_PROFILE_DATA.name} (${USER_PROFILE_DATA.role})`}
            >
              <span className="material-symbols-outlined text-[18px]">person</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-6">
        {/* Welcome Greeting Banner */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#f8fafc] tracking-tight">
              Welcome back, {USER_PROFILE_DATA.name}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {upcomingMeetings.length} upcoming {upcomingMeetings.length === 1 ? 'meeting' : 'meetings'} today
            </p>
          </div>
        </div>

        {/* Primary Action Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={onOpenNewMeeting}
            className="flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-sky-600/20 transition-all active:scale-[0.98] cursor-pointer group"
          >
            <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">
              add_circle
            </span>
            <span>+ New Meeting</span>
          </button>

          <button
            onClick={onOpenSchedule}
            className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-[#f8fafc] font-medium text-xs sm:text-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px] text-[#38bdf8]">
              calendar_today
            </span>
            <span>Schedule Meeting</span>
          </button>

          <button
            onClick={onOpenJoinCode}
            className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-[#f8fafc] font-medium text-xs sm:text-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px] text-[#38bdf8]">
              tag
            </span>
            <span>Join with Code</span>
          </button>
        </div>

        {/* Search & Filters Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {(['All', 'Today', 'Upcoming', 'Recorded', 'AI Attended'] as const).map((tab) => {
              const isSelected = filter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 text-[#38bdf8] border border-sky-500/40 shadow-xs'
                      : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800/80'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-60">
            <span className="material-symbols-outlined text-[16px] text-slate-500 absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search meetings..."
              className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-[#f8fafc] placeholder:text-slate-500 focus:outline-none focus:border-[#38bdf8] transition-colors"
            />
          </div>
        </div>

        {/* SECTION 1: UPCOMING MEETINGS */}
        {filter !== 'Recorded' && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#f8fafc] tracking-tight uppercase tracking-wider text-slate-300">
                  Upcoming
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-[#38bdf8] border border-slate-700">
                  {upcomingMeetings.length}
                </span>
              </div>
            </div>

            {upcomingMeetings.length > 0 ? (
              <div className="space-y-3">
                {upcomingMeetings.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-all shadow-sm flex flex-col gap-3 group"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60 font-medium text-[#38bdf8]">
                          <span className="material-symbols-outlined text-[15px]">
                            {getPlatformIcon(meeting.platform)}
                          </span>
                          <span>{meeting.platform}</span>
                        </span>

                        <span className="text-slate-400 font-medium">
                          {meeting.date} · {meeting.time}
                        </span>
                      </div>

                      {meeting.status === 'live' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[11px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          <span>LIVE</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 font-mono">
                          {meeting.duration}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3
                        onClick={() => onViewMeetingDetail(meeting)}
                        className="text-base font-bold text-[#f8fafc] group-hover:text-[#38bdf8] transition-colors cursor-pointer"
                      >
                        {meeting.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400">
                        <span className="material-symbols-outlined text-[15px]">group</span>
                        <span>{meeting.participantCount} participants</span>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="material-symbols-outlined text-[16px] text-[#38bdf8]">neurology</span>
                        <span>AI Assistant:</span>
                        <span className="text-slate-200 font-medium">{meeting.aiAssistantStatus}</span>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto w-full sm:w-auto">
                        <button
                          onClick={() => onViewMeetingDetail(meeting)}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-all cursor-pointer"
                        >
                          Details
                        </button>

                        <button
                          onClick={() => onJoinMeeting(meeting)}
                          className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">videocam</span>
                          <span>Join Meeting</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-900/60 border border-slate-800 rounded-2xl space-y-1.5">
                <span className="material-symbols-outlined text-[28px] text-slate-500">
                  event_busy
                </span>
                <p className="text-xs font-semibold text-[#f8fafc]">No upcoming meetings</p>
                <p className="text-[11px] text-slate-400">Schedule a new meeting to get started.</p>
              </div>
            )}
          </section>
        )}

        {/* SECTION 2: RECENT MEETINGS */}
        {filter !== 'Upcoming' && (
          <section className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#f8fafc] tracking-tight uppercase tracking-wider text-slate-300">
                  Recent Meetings
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
                  {recentMeetings.length}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {recentMeetings.map((meeting) => (
                <div
                  key={meeting.id}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-all shadow-sm flex flex-col gap-3 group"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                    <span className="font-semibold text-[#38bdf8] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">
                        {getPlatformIcon(meeting.platform)}
                      </span>
                      {meeting.platform}
                    </span>
                    <span className="text-slate-400">
                      {meeting.date} · {meeting.duration} · {meeting.participantCount} participants
                    </span>
                  </div>

                  <h3
                    onClick={() => onViewMeetingDetail(meeting)}
                    className="text-base font-bold text-[#f8fafc] group-hover:text-[#38bdf8] transition-colors cursor-pointer"
                  >
                    {meeting.title}
                  </h3>

                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                    <div className="flex items-center gap-1.5 font-semibold text-[#38bdf8] mb-1">
                      <span className="material-symbols-outlined text-[14px]">neurology</span>
                      <span>AI Summary</span>
                    </div>
                    <p className="line-clamp-2">{meeting.summary}</p>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-800/80 text-[#38bdf8] border border-slate-700/60 font-medium text-[11px]">
                      <span className="material-symbols-outlined text-[13px]">task_alt</span>
                      <span>{meeting.actionItems?.length || 0} Action Items</span>
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-800/80 text-purple-400 border border-slate-700/60 font-medium text-[11px]">
                      <span className="material-symbols-outlined text-[13px]">gavel</span>
                      <span>{meeting.decisions?.length || 0} Decisions</span>
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-end gap-2">
                    <button
                      onClick={() => onViewMeetingDetail(meeting)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-all cursor-pointer"
                    >
                      View Summary
                    </button>

                    <button
                      onClick={() => onAskAura(`Summarize the ${meeting.title}`)}
                      className="px-3.5 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-[#38bdf8] text-xs font-medium border border-sky-500/30 transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">chat</span>
                      <span>Ask Aura</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
