import React, { useState } from 'react';
import { MeetingItem, PlatformType } from '../data/mockData';

interface ScreenCalendarProps {
  meetings: MeetingItem[];
  onJoinMeeting: (meeting: MeetingItem) => void;
  onViewMeetingDetail: (meeting: MeetingItem) => void;
  onScheduleNew: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const ScreenCalendar: React.FC<ScreenCalendarProps> = ({
  meetings,
  onJoinMeeting,
  onViewMeetingDetail,
  onScheduleNew,
  onShowToast
}) => {
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [selectedDay, setSelectedDay] = useState(2); // Tuesday / Today

  const weekDays = [
    { day: 'Sun', date: 'Sep 21', count: 1 },
    { day: 'Mon', date: 'Sep 22', count: 1 },
    { day: 'Tue', date: 'Today', count: 2, isToday: true },
    { day: 'Wed', date: 'Sep 24', count: 1 },
    { day: 'Thu', date: 'Sep 25', count: 0 },
    { day: 'Fri', date: 'Sep 26', count: 2 },
    { day: 'Sat', date: 'Sep 27', count: 0 }
  ];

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
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#f8fafc] tracking-tight">Calendar</h1>
            <p className="text-xs text-slate-400">Scheduled meetings & AI attendance</p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                onClick={() => setViewMode('daily')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  viewMode === 'daily'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Daily
              </button>
              <button
                onClick={() => setViewMode('weekly')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  viewMode === 'weekly'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Weekly
              </button>
            </div>

            <button
              onClick={onScheduleNew}
              className="px-3.5 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-xs font-medium text-[#38bdf8] border border-sky-500/30 flex items-center gap-1 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span className="hidden sm:inline">Schedule</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-5">
        {/* Days of week selector */}
        <div className="grid grid-cols-7 gap-1.5 p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          {weekDays.map((item, idx) => {
            const isSelected = selectedDay === idx;
            return (
              <button
                key={idx}
                onClick={() => setSelectedDay(idx)}
                className={`flex flex-col items-center py-2.5 px-1 rounded-xl text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 border border-sky-500/40 shadow-xs'
                    : 'hover:bg-slate-800/50 text-slate-400'
                }`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {item.day}
                </span>
                <span
                  className={`text-xs font-bold mt-0.5 ${
                    item.isToday
                      ? 'text-[#38bdf8]'
                      : isSelected
                      ? 'text-[#f8fafc]'
                      : 'text-slate-300'
                  }`}
                >
                  {item.date}
                </span>

                {item.count > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] mt-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* AI Attendance Schedule Banner */}
        <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-[#38bdf8] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">neurology</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#f8fafc]">
                AI Assistant Auto-Attendance Active
              </p>
              <p className="text-[11px] text-slate-400">
                Aura will automatically join and summarize your scheduled meetings
              </p>
            </div>
          </div>

          <button
            onClick={() => onShowToast('Calendars synced')}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 border border-slate-700 transition-all shrink-0 cursor-pointer"
          >
            Sync Calendar
          </button>
        </div>

        {/* Meetings Schedule List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>
              {viewMode === 'daily'
                ? `Schedule for ${weekDays[selectedDay].date}`
                : 'All Scheduled Meetings for This Week'}
            </span>
            <span>{meetings.length} scheduled</span>
          </div>

          <div className="space-y-3">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-800 border border-slate-700/60 font-medium text-[#38bdf8]">
                      <span className="material-symbols-outlined text-[14px]">
                        {getPlatformIcon(meeting.platform)}
                      </span>
                      {meeting.platform}
                    </span>

                    <span className="text-slate-400 font-mono">
                      {meeting.date} · {meeting.time}
                    </span>
                  </div>

                  <h3
                    onClick={() => onViewMeetingDetail(meeting)}
                    className="text-sm font-bold text-[#f8fafc] group-hover:text-[#38bdf8] transition-colors cursor-pointer"
                  >
                    {meeting.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">group</span>
                      {meeting.participantCount} participants
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-[#38bdf8]">
                      <span className="material-symbols-outlined text-[14px]">neurology</span>
                      {meeting.aiAssistantStatus}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onViewMeetingDetail(meeting)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-all cursor-pointer"
                  >
                    Details
                  </button>

                  <button
                    onClick={() => onJoinMeeting(meeting)}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">videocam</span>
                    <span>Join</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
