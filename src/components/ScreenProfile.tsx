import React, { useState } from 'react';
import { USER_PROFILE_DATA } from '../data/mockData';

interface ScreenProfileProps {
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const ScreenProfile: React.FC<ScreenProfileProps> = ({ onShowToast }) => {
  const [activeSection, setActiveSection] = useState<'profile' | 'ai' | 'integrations' | 'privacy'>('profile');

  // Preferences toggles
  const [autoJoin, setAutoJoin] = useState(true);
  const [summaryEmail, setSummaryEmail] = useState(true);
  const [actionItemSync, setActionItemSync] = useState(true);
  const [dataRetentionDays, setDataRetentionDays] = useState('90');

  const integrations = [
    { name: 'Google Calendar', icon: 'calendar_today', connected: true, status: 'Synced' },
    { name: 'Google Meet', icon: 'videocam', connected: true, status: 'Active' },
    { name: 'Zoom', icon: 'video_camera_front', connected: true, status: 'Active' },
    { name: 'Microsoft Teams', icon: 'groups', connected: false, status: 'Connect' },
    { name: 'Slack', icon: 'chat', connected: true, status: 'Notifications on' }
  ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#090d16] text-[#f8fafc] pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#090d16]/90 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#f8fafc] tracking-tight">Profile & Settings</h1>
            <p className="text-xs text-slate-400">Account, AI assistant & integrations</p>
          </div>

          <button
            onClick={() => onShowToast('Settings saved successfully')}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 pt-5 space-y-6">
        {/* User Card */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-600 flex items-center justify-center text-[#38bdf8] font-bold text-lg shadow-sm">
              P
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#f8fafc]">{USER_PROFILE_DATA.name}</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/10 text-[#38bdf8] border border-sky-500/20">
                  {USER_PROFILE_DATA.membership}
                </span>
              </div>
              <p className="text-xs text-slate-400">{USER_PROFILE_DATA.email}</p>
              <p className="text-xs text-slate-500 mt-0.5">{USER_PROFILE_DATA.role} · {USER_PROFILE_DATA.department}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-xs text-slate-400 block">Meetings</span>
              <span className="text-sm font-bold text-[#f8fafc]">{USER_PROFILE_DATA.stats.meetingsAttended}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-xs text-slate-400 block">Time Saved</span>
              <span className="text-sm font-bold text-[#38bdf8]">{USER_PROFILE_DATA.stats.aiHoursSaved}</span>
            </div>
          </div>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'profile' as const, label: 'Account', icon: 'person' },
            { id: 'ai' as const, label: 'AI Configuration', icon: 'neurology' },
            { id: 'integrations' as const, label: 'Integrations', icon: 'extension' },
            { id: 'privacy' as const, label: 'Privacy', icon: 'lock' }
          ].map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveSection(sec.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-slate-800 text-[#38bdf8] border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{sec.icon}</span>
              <span>{sec.label}</span>
            </button>
          ))}
        </div>

        {/* SECTION: Profile Details */}
        {activeSection === 'profile' && (
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Account Profile</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  defaultValue={USER_PROFILE_DATA.name}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-[#f8fafc] focus:outline-none focus:border-[#38bdf8]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  defaultValue={USER_PROFILE_DATA.email}
                  disabled
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Role</label>
                <input
                  type="text"
                  defaultValue={USER_PROFILE_DATA.role}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-[#f8fafc] focus:outline-none focus:border-[#38bdf8]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  defaultValue={USER_PROFILE_DATA.department}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-[#f8fafc] focus:outline-none focus:border-[#38bdf8]"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION: AI Settings */}
        {activeSection === 'ai' && (
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">AI Preferences</h3>

            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between py-2 border-b border-slate-800/80">
                <div>
                  <h4 className="text-xs font-semibold text-[#f8fafc]">Auto-Join Meetings</h4>
                  <p className="text-[11px] text-slate-400">Let Aura automatically join calendar meetings and summarize notes</p>
                </div>
                <input
                  type="checkbox"
                  checked={autoJoin}
                  onChange={(e) => setAutoJoin(e.target.checked)}
                  className="w-4 h-4 accent-sky-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-800/80">
                <div>
                  <h4 className="text-xs font-semibold text-[#f8fafc]">Post-Meeting Email Summaries</h4>
                  <p className="text-[11px] text-slate-400">Receive key decisions and action items in your inbox</p>
                </div>
                <input
                  type="checkbox"
                  checked={summaryEmail}
                  onChange={(e) => setSummaryEmail(e.target.checked)}
                  className="w-4 h-4 accent-sky-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#f8fafc]">Action Item Workspace Sync</h4>
                  <p className="text-[11px] text-slate-400">Extract follow-ups and sync automatically</p>
                </div>
                <input
                  type="checkbox"
                  checked={actionItemSync}
                  onChange={(e) => setActionItemSync(e.target.checked)}
                  className="w-4 h-4 accent-sky-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION: Integrations */}
        {activeSection === 'integrations' && (
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Connected Tools</h3>

            <div className="space-y-2.5 pt-1">
              {integrations.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-[#38bdf8] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-[#f8fafc]">{item.name}</h4>
                      <span className="text-[11px] text-slate-400">{item.status}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onShowToast(`${item.name} settings updated`)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer"
                  >
                    {item.connected ? 'Configured' : 'Connect'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION: Privacy */}
        {activeSection === 'privacy' && (
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Privacy & Retention</h3>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <h4 className="font-semibold text-[#f8fafc]">Transcript Retention Period</h4>
                <p className="text-[11px] text-slate-400">Choose retention duration for transcripts</p>
              </div>
              <select
                value={dataRetentionDays}
                onChange={(e) => setDataRetentionDays(e.target.value)}
                className="bg-slate-900 border border-slate-800 text-xs text-[#f8fafc] rounded-lg px-2.5 py-1.5 focus:outline-none"
              >
                <option value="30">30 Days</option>
                <option value="90">90 Days</option>
                <option value="365">1 Year</option>
              </select>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
