import React, { useState } from 'react';
import { SmartHighlight } from '../data/mockData';
import { analyzeTranscriptSentence } from '../utils/smartHighlightsEngine';

interface SmartHighlightsPanelProps {
  highlights: SmartHighlight[];
  onTogglePin: (highlightId: string) => void;
  onAddHighlight: (highlight: SmartHighlight) => void;
  onSimulateNextSpeech: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const SmartHighlightsPanel: React.FC<SmartHighlightsPanelProps> = ({
  highlights,
  onTogglePin,
  onAddHighlight,
  onSimulateNextSpeech,
  onShowToast
}) => {
  const [filter, setFilter] = useState<'all' | 'pinned' | 'decision' | 'key_phrase'>('all');
  const [customPhrase, setCustomPhrase] = useState('');
  const [isAutoDetecting, setIsAutoDetecting] = useState(true);

  const filtered = highlights.filter((h) => {
    if (filter === 'pinned') return h.isPinned;
    if (filter === 'decision') return h.category === 'decision';
    if (filter === 'key_phrase') return h.category === 'key_phrase';
    return true;
  });

  const pinnedCount = highlights.filter((h) => h.isPinned).length;
  const decisionCount = highlights.filter((h) => h.category === 'decision').length;

  const handleAnalyzeCustomPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPhrase.trim()) return;

    const detected = analyzeTranscriptSentence(
      customPhrase,
      'Prerna (You)',
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );

    if (detected) {
      onAddHighlight(detected);
      setCustomPhrase('');
      onShowToast(`Detected: ${detected.category.replace('_', ' ')} (${detected.confidence}% match)`);
    } else {
      const manual: SmartHighlight = {
        id: 'hl-' + Date.now(),
        text: customPhrase.trim(),
        category: 'key_phrase',
        speaker: 'Prerna (You)',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        confidence: 90,
        isPinned: true,
        keywords: ['Highlight']
      };
      onAddHighlight(manual);
      setCustomPhrase('');
      onShowToast('Captured highlight');
    }
  };

  return (
    <div className="flex flex-col h-full space-y-3.5 text-xs">
      {/* 1. Status Banner */}
      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-[#38bdf8]">
            <span className="material-symbols-outlined text-[17px] animate-pulse">
              auto_awesome
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-[#f8fafc]">
              <span>Smart Highlights</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] bg-sky-500/15 text-[#38bdf8] font-semibold uppercase">
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Auto-detecting key phrases & decisions
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setIsAutoDetecting(!isAutoDetecting);
            onShowToast(isAutoDetecting ? 'Auto-detect paused' : 'Auto-detect resumed');
          }}
          className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
            isAutoDetecting
              ? 'bg-sky-500/10 border-sky-500/30 text-[#38bdf8]'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}
        >
          {isAutoDetecting ? 'Listening' : 'Paused'}
        </button>
      </div>

      {/* 2. Simulation Button */}
      <button
        onClick={onSimulateNextSpeech}
        className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[#38bdf8] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
      >
        <span className="material-symbols-outlined text-[15px]">
          record_voice_over
        </span>
        <span>Simulate Spoken Decision</span>
      </button>

      {/* 3. Filter Pills */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setFilter('all')}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
            filter === 'all'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          All ({highlights.length})
        </button>
        <button
          onClick={() => setFilter('pinned')}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
            filter === 'pinned'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          Pinned ({pinnedCount})
        </button>
        <button
          onClick={() => setFilter('decision')}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
            filter === 'decision'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          Decisions ({decisionCount})
        </button>
      </div>

      {/* 4. List */}
      <div className="space-y-2 max-h-[360px] overflow-y-auto pr-0.5">
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-xl border transition-all ${
                item.isPinned
                  ? 'bg-slate-950 border-sky-500/40'
                  : 'bg-slate-950/60 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-bold text-[#38bdf8] uppercase">{item.category}</span>
                <button
                  onClick={() => {
                    onTogglePin(item.id);
                    onShowToast(item.isPinned ? 'Unpinned' : 'Pinned');
                  }}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    push_pin
                  </span>
                </button>
              </div>

              <p className="text-slate-200 font-medium leading-relaxed">"{item.text}"</p>

              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                <span>{item.speaker} · {item.time}</span>
                <span className="font-semibold text-[#38bdf8]">{item.confidence}% Match</span>
              </div>
            </div>
          ))
        ) : (
          <div className="p-4 text-center text-xs text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
            No highlights found for this filter.
          </div>
        )}
      </div>

      {/* 5. Custom Input */}
      <form onSubmit={handleAnalyzeCustomPhrase} className="pt-2 border-t border-slate-800">
        <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 focus-within:border-[#38bdf8]">
          <input
            type="text"
            value={customPhrase}
            onChange={(e) => setCustomPhrase(e.target.value)}
            placeholder="Test AI phrase detection..."
            className="flex-1 bg-transparent text-xs text-[#f8fafc] placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!customPhrase.trim()}
            className="px-2 py-1 rounded-lg bg-sky-600 disabled:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
          >
            Analyze
          </button>
        </div>
      </form>
    </div>
  );
};
