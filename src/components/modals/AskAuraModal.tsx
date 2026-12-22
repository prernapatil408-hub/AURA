import React, { useState, useRef, useEffect } from 'react';
import { ASK_AURA_SUGGESTIONS, CopilotMessage, INITIAL_COPILOT_MESSAGES } from '../../data/mockData';

interface AskAuraModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const AskAuraModal: React.FC<AskAuraModalProps> = ({
  isOpen,
  onClose,
  initialPrompt,
  onShowToast
}) => {
  const [messages, setMessages] = useState<CopilotMessage[]>(INITIAL_COPILOT_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt) {
      handleSend(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!isOpen) return null;

  const handleSend = (text?: string) => {
    const query = (text || inputValue).trim();
    if (!query) return;

    const userMessage: CopilotMessage = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: query
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = '';
      const qLower = query.toLowerCase();

      if (qLower.includes('decision')) {
        reply = 'Key decisions agreed upon: 1) Approved Raft-based distributed quorum for regional nodes. 2) Scheduled deployment staging sign-off for Friday 5:00 PM. 3) Adopted partitioned hash ring architecture.';
      } else if (qLower.includes('action') || qLower.includes('todo')) {
        reply = 'Your top action items: 1) Alex M. to verify fallback node configuration by Friday noon. 2) Prerna to review automated rollback policies in staging.';
      } else if (qLower.includes('summarize') || qLower.includes('summary')) {
        reply = 'Summary: The engineering leads aligned on multi-region replication parameters with a 120ms failover timeout. Production release is greenlighted for Friday.';
      } else {
        reply = `Based on your recent meetings, the team has reached consensus on core multi-region architecture. Aura is syncing meeting notes.`;
      }

      const botMessage: CopilotMessage = {
        id: 'aura-' + Date.now(),
        sender: 'aura',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: reply,
        actions: ['Copy to Notes', 'Share']
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[560px] max-h-[90vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-purple-500 flex items-center justify-center text-white shadow-sm">
              <span className="material-symbols-outlined text-[19px]">neurology</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#f8fafc]">Ask Aura Assistant</h2>
              </div>
              <p className="text-[11px] text-slate-400">
                Search & query across all meeting summaries, decisions & follow-ups
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-2.5 bg-slate-950/60 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {ASK_AURA_SUGGESTIONS.map((sug, i) => (
            <button
              key={i}
              onClick={() => handleSend(sug)}
              className="px-3 py-1 rounded-xl text-xs font-medium bg-slate-800/80 text-slate-300 hover:text-[#38bdf8] hover:bg-slate-800 border border-slate-700 transition-all shrink-0 cursor-pointer"
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-900">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-sky-600 text-white rounded-tr-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.sender === 'aura' && (
                  <div className="flex items-center gap-1.5 mb-1.5 text-[11px] font-semibold text-[#38bdf8]">
                    <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                    <span>Aura Assistant</span>
                  </div>
                )}
                <p>{msg.text}</p>

                {msg.actions && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center gap-2">
                    {msg.actions.map((act) => (
                      <button
                        key={act}
                        onClick={() => onShowToast(`Action saved: ${act}`)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 transition-all cursor-pointer"
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.time}</span>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-[#38bdf8] bg-slate-950 p-3 rounded-2xl w-fit border border-slate-800">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] animate-bounce [animation-delay:0.4s]" />
              <span className="text-[11px] text-slate-400 ml-1">Aura is reading meeting notes...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-slate-800 bg-slate-950">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 focus-within:border-[#38bdf8] transition-all"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask Aura about decisions, notes, action items..."
              className="flex-1 bg-transparent text-xs text-[#f8fafc] placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                inputValue.trim()
                  ? 'bg-sky-600 hover:bg-sky-500 text-white cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>Ask</span>
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
