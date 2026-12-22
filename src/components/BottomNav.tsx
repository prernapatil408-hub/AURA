import React from 'react';

export type NavTab = 'meetings' | 'calendar' | 'brain' | 'notes' | 'profile';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'meetings' as const, label: 'Meetings', icon: 'videocam' },
    { id: 'calendar' as const, label: 'Calendar', icon: 'calendar_month' },
    { id: 'brain' as const, label: 'AI Brain', icon: 'neurology' },
    { id: 'notes' as const, label: 'Notes', icon: 'description' },
    { id: 'profile' as const, label: 'Profile', icon: 'person' }
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#090d16]/90 backdrop-blur-xl border-t border-slate-800/80 shadow-2xl transition-all"
    >
      <div className="max-w-xl mx-auto grid grid-cols-5 items-center h-16 px-3">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-1 transition-all relative group ${
                isActive
                  ? 'text-[#38bdf8]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative flex items-center justify-center">
                {isActive && (
                  <span className="absolute inset-0 bg-[#38bdf8]/15 blur-md rounded-full scale-125" />
                )}
                <span
                  className="material-symbols-outlined text-[22px] transition-transform duration-200 group-hover:scale-105 relative z-10"
                  style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {tab.icon}
                </span>
              </div>
              <span
                className={`text-[11px] font-medium tracking-tight mt-1 transition-colors ${
                  isActive ? 'text-[#38bdf8] font-semibold' : 'text-slate-400'
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-[#38bdf8]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
