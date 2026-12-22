import React, { useState } from 'react';
import { PlatformType } from '../../data/mockData';

interface NewMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartMeeting: (title: string, platform: PlatformType) => void;
}

export const NewMeetingModal: React.FC<NewMeetingModalProps> = ({
  isOpen,
  onClose,
  onStartMeeting
}) => {
  const [title, setTitle] = useState('Executive Architecture Sync');
  const [platform, setPlatform] = useState<PlatformType>('AuraMeet');
  const [aiAssistantEnabled, setAiAssistantEnabled] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartMeeting(title || 'Instant Meeting', platform);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-[#38bdf8] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">videocam</span>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#f8fafc]">Start New Meeting</h2>
              <p className="text-[11px] text-slate-400">Launch instant meeting with AI Assistant</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Meeting Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Distributed Systems Architecture Sync"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-[#f8fafc] focus:outline-none focus:border-[#38bdf8]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Platform
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['AuraMeet', 'Google Meet', 'Zoom', 'Microsoft Teams'] as PlatformType[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`p-2.5 rounded-xl border text-xs font-medium text-left flex items-center gap-2 transition-all cursor-pointer ${
                    platform === p
                      ? 'border-sky-500/60 bg-sky-500/10 text-[#38bdf8]'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {p === 'Google Meet' ? 'videocam' : p === 'Zoom' ? 'video_camera_front' : p === 'Microsoft Teams' ? 'groups' : 'meeting_room'}
                  </span>
                  <span>{p}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#38bdf8]">neurology</span>
              <div>
                <p className="text-xs font-medium text-[#f8fafc]">AI Assistant Attendance</p>
                <p className="text-[11px] text-slate-400">Automatically track notes and key decisions</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={aiAssistantEnabled}
              onChange={(e) => setAiAssistantEnabled(e.target.checked)}
              className="w-4 h-4 accent-sky-500 cursor-pointer"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">play_arrow</span>
              <span>Start Meeting Now</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
