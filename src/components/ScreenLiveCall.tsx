import React, { useState, useEffect, useRef } from 'react';
import {
  MeetingItem,
  CopilotMessage,
  INITIAL_COPILOT_MESSAGES,
  ASK_AURA_SUGGESTIONS,
  SmartHighlight,
  INITIAL_SMART_HIGHLIGHTS
} from '../data/mockData';
import { SmartHighlightsPanel } from './SmartHighlightsPanel';
import { analyzeTranscriptSentence } from '../utils/smartHighlightsEngine';

interface ScreenLiveCallProps {
  meeting: MeetingItem;
  onLeaveMeeting: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'warning') => void;
  onAddLiveSpeech?: (meetingId: string, sentence: string, speaker: string) => void;
}

export const ScreenLiveCall: React.FC<ScreenLiveCallProps> = ({
  meeting,
  onLeaveMeeting,
  onShowToast,
  onAddLiveSpeech
}) => {
  const [isMicMuted, setIsMicMuted] = useState(true);
  const [isVideoOff, setIsVideoOff] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [activeSideTab, setActiveSideTab] = useState<'none' | 'highlights' | 'ai' | 'transcript' | 'notes' | 'participants'>('none');
  const [callDuration, setCallDuration] = useState('00:05');

  // Live spoken text state
  const [liveSpokenInput, setLiveSpokenInput] = useState('');
  const [lastSpokenSentence, setLastSpokenSentence] = useState<string | null>(null);
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Screen Share Notes State
  const [screenShareNotes, setScreenShareNotes] = useState<string[]>([]);

  // Local meeting transcript state
  const [liveTranscript, setLiveTranscript] = useState<{ speaker: string; time: string; text: string }[]>(
    meeting.transcript || []
  );

  // AI Copilot state
  const [aiMessages, setAiMessages] = useState<CopilotMessage[]>(INITIAL_COPILOT_MESSAGES);
  const [inputQuery, setInputQuery] = useState('');
  const [isAiResponding, setIsAiResponding] = useState(false);

  // Smart Highlights State
  const [highlights, setHighlights] = useState<SmartHighlight[]>(
    meeting.smartHighlights || INITIAL_SMART_HIGHLIGHTS
  );
  const [recentlyDetected, setRecentlyDetected] = useState<SmartHighlight | null>(null);

  // DOM & Media Stream Refs
  const recognitionRef = useRef<any>(null);
  const userVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const userMediaStreamRef = useRef<MediaStream | null>(null);
  const screenMediaStreamRef = useRef<MediaStream | null>(null);

  // Call timer
  useEffect(() => {
    let seconds = 5;
    const interval = setInterval(() => {
      seconds++;
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      setCallDuration(`${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle Webcam On/Off MediaStream
  useEffect(() => {
    if (!isVideoOff) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ video: true, audio: false })
          .then((stream) => {
            userMediaStreamRef.current = stream;
            if (userVideoRef.current) {
              userVideoRef.current.srcObject = stream;
            }
            onShowToast('Camera activated', 'success');
          })
          .catch((err) => {
            console.warn('Webcam permission or device not available:', err);
            onShowToast('Camera mode active (Preview mode)', 'info');
          });
      } else {
        onShowToast('Camera mode active', 'info');
      }
    } else {
      if (userMediaStreamRef.current) {
        userMediaStreamRef.current.getTracks().forEach((track) => track.stop());
        userMediaStreamRef.current = null;
      }
    }

    return () => {
      if (userMediaStreamRef.current) {
        userMediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isVideoOff]);

  // Handle Screen Share On/Off & AI Automated Screen Note Taking
  const handleToggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        let stream: MediaStream | null = null;
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
          try {
            stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
            screenMediaStreamRef.current = stream;
            if (screenVideoRef.current) {
              screenVideoRef.current.srcObject = stream;
            }
            stream.getVideoTracks()[0].onended = () => {
              setIsScreenSharing(false);
              onShowToast('Screen sharing ended', 'info');
            };
          } catch (err) {
            console.warn('Screen share permission cancelled or unavailable:', err);
          }
        }

        setIsScreenSharing(true);
        onShowToast('Screen share active! AI is taking presentation notes...', 'info');

        // Automatically log Screen Share Notes
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const noteText = 'Aura AI Notes: Screen Share started by Prerna (You) — Capturing presentation slides & architecture parameters.';

        handleProcessLiveSpokenSentence(noteText, 'Aura Screen AI');
        setScreenShareNotes((prev) => [...prev, noteText]);

        // Add Screen Share Highlight
        const screenHighlight: SmartHighlight = {
          id: 'hl-screen-' + Date.now(),
          text: 'Shared presentation slides: Multi-region failover & cluster replication parameters',
          category: 'decision',
          speaker: 'Prerna (Screen Share)',
          time,
          confidence: 98,
          isPinned: true,
          keywords: ['Screen Share', 'Presentation', 'Slides']
        };

        setHighlights((prev) => [screenHighlight, ...prev]);
        setRecentlyDetected(screenHighlight);
      } catch (e) {
        setIsScreenSharing(true);
      }
    } else {
      if (screenMediaStreamRef.current) {
        screenMediaStreamRef.current.getTracks().forEach((track) => track.stop());
        screenMediaStreamRef.current = null;
      }
      setIsScreenSharing(false);
      onShowToast('Screen share stopped. Presentation summary saved.', 'info');
    }
  };

  // Initialize Web Speech API for real-time live microphone tracking
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const result = event.results[i];
            if (result.isFinal) {
              const finalSentence = result[0].transcript.trim();
              if (finalSentence) {
                handleProcessLiveSpokenSentence(finalSentence, 'Prerna (You)');
              }
            } else {
              interimTranscript += result[0].transcript;
            }
          }
          if (interimTranscript) {
            setLastSpokenSentence(`Speaking: "${interimTranscript}"`);
          }
        };

        recognition.onerror = (err: any) => {
          console.warn('Speech recognition status:', err);
          setIsListeningVoice(false);
        };

        recognition.onend = () => {
          if (!isMicMuted && isListeningVoice) {
            try {
              recognition.start();
            } catch (e) {
              setIsListeningVoice(false);
            }
          } else {
            setIsListeningVoice(false);
          }
        };

        recognitionRef.current = recognition;
      } catch (e) {
        console.warn('Speech recognition init:', e);
      }
    }
  }, [isMicMuted]);

  // Manage Web Speech Recognition based on mic mute state
  useEffect(() => {
    if (!isMicMuted) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListeningVoice(true);
          onShowToast('Microphone active. Listening to your voice...', 'info');
        } catch (e) {
          setIsListeningVoice(true);
        }
      } else {
        setIsListeningVoice(true);
      }
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setIsListeningVoice(false);
      setLastSpokenSentence(null);
    }
  }, [isMicMuted]);

  // Core handler: Processes incoming real spoken sentence dynamically
  const handleProcessLiveSpokenSentence = (sentence: string, speaker: string = 'Prerna (You)') => {
    if (!sentence.trim()) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const cleanText = sentence.trim();

    // 1. Add to live transcript
    const newEntry = { speaker, time, text: cleanText };
    setLiveTranscript((prev) => [...prev, newEntry]);
    if (onAddLiveSpeech) {
      onAddLiveSpeech(meeting.id, cleanText, speaker);
    }

    setLastSpokenSentence(`${speaker}: "${cleanText}"`);

    // 2. Dynamic AI sentence analysis for decision/action/highlight tracking
    const detected = analyzeTranscriptSentence(cleanText, speaker, time);

    if (detected) {
      setHighlights((prev) => [detected, ...prev]);
      setRecentlyDetected(detected);
      onShowToast(`AI Tracked ${detected.category === 'decision' ? 'Decision' : 'Highlight'}: "${detected.text.slice(0, 30)}..."`, 'info');

      setTimeout(() => {
        setRecentlyDetected((curr) => (curr?.id === detected.id ? null : curr));
      }, 5000);
    }
  };

  const handleManualSubmitSpokenText = (e: React.FormEvent) => {
    e.preventDefault();
    if (liveSpokenInput.trim()) {
      handleProcessLiveSpokenSentence(liveSpokenInput.trim(), 'Prerna (You)');
      setLiveSpokenInput('');
    }
  };

  const handleTogglePin = (id: string) => {
    setHighlights((prev) =>
      prev.map((h) => (h.id === id ? { ...h, isPinned: !h.isPinned } : h))
    );
  };

  const handleAddHighlight = (newHighlight: SmartHighlight) => {
    setHighlights((prev) => [newHighlight, ...prev]);
    setRecentlyDetected(newHighlight);
    setTimeout(() => {
      setRecentlyDetected((curr) => (curr?.id === newHighlight.id ? null : curr));
    }, 5000);
  };

  const handleSendAiPrompt = (queryText: string) => {
    if (!queryText.trim()) return;

    const userMsg: CopilotMessage = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: queryText
    };

    setAiMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsAiResponding(true);

    setTimeout(() => {
      let reply = '';
      const q = queryText.toLowerCase();

      if (q.includes('decision')) {
        const decisions = highlights.filter((h) => h.category === 'decision').map((h) => `• ${h.text}`).join('\n');
        reply = decisions
          ? `Tracked decisions from this call:\n${decisions}`
          : 'No formal decisions detected yet. Unmute your mic or speak a decision to record it!';
      } else if (q.includes('action') || q.includes('todo')) {
        reply = 'Action items recorded: Prerna to review staging deployment and coordinate team validation.';
      } else if (q.includes('screen') || q.includes('presentation')) {
        reply = `Screen Share AI Notes (${screenShareNotes.length} captured):\nAura is actively indexing presentation content from your shared screen.`;
      } else {
        reply = `Live Summary: ${liveTranscript.length} speech entries logged. Aura is continuously indexing your voice and shared screen notes.`;
      }

      const botMsg: CopilotMessage = {
        id: 'aura-' + Date.now(),
        sender: 'aura',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: reply
      };

      setAiMessages((prev) => [...prev, botMsg]);
      setIsAiResponding(false);
    }, 600);
  };

  return (
    <div className="flex flex-col w-full h-screen bg-[#060911] text-[#f8fafc] overflow-hidden select-none">
      {/* 1. TOP HEADER BAR */}
      <header className="h-14 px-4 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shrink-0" />
          <h1 className="text-sm sm:text-base font-bold text-[#f8fafc] truncate">
            {meeting.title}
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-[#38bdf8] border border-slate-700">
            {meeting.platform}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Screen Share Status Pill */}
          {isScreenSharing && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-500/40 text-xs font-semibold text-[#38bdf8]">
              <span className="material-symbols-outlined text-[15px] animate-pulse">present_to_all</span>
              <span>Screen Sharing (AI Taking Notes)</span>
            </div>
          )}

          {/* Live Voice Status Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-xs font-medium text-[#38bdf8]">
            <span className={`w-1.5 h-1.5 rounded-full ${isListeningVoice ? 'bg-emerald-400 animate-ping' : 'bg-[#38bdf8] animate-pulse'}`} />
            <span className="hidden sm:inline">
              {isListeningVoice ? 'Listening to Voice' : 'AI Assistant Active'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg">
            <span className="material-symbols-outlined text-[15px] text-slate-400">timer</span>
            <span>{callDuration}</span>
          </div>
        </div>
      </header>

      {/* 2. MAIN CALL AREA */}
      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 flex flex-col p-3 sm:p-4 bg-[#060911] relative overflow-hidden">
          {/* Live detection popup */}
          {recentlyDetected && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-md w-[calc(100%-2rem)] bg-slate-900/95 border border-sky-500/50 shadow-2xl backdrop-blur-xl rounded-2xl p-3 text-xs flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="material-symbols-outlined text-[18px] text-[#38bdf8]">auto_awesome</span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#38bdf8] uppercase tracking-wider block">
                    AI Highlight Detected
                  </span>
                  <p className="text-[#f8fafc] font-medium truncate text-xs">
                    "{recentlyDetected.text}"
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRecentlyDetected(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* MAIN VIDEO & SCREEN SHARE GRID */}
          <div className="flex-1 w-full h-full flex flex-col md:flex-row gap-3 items-center justify-center min-h-0">
            {/* SCREEN SHARE PRESENTATION WINDOW */}
            {isScreenSharing && (
              <div className="relative flex-1 w-full h-full bg-slate-950 rounded-2xl overflow-hidden border-2 border-sky-500/50 shadow-2xl flex flex-col items-center justify-center group">
                {/* Real Screen Share Video Element */}
                <video
                  ref={screenVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />

                {/* Simulated Presentation Canvas Overlay when video stream is pending */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none bg-gradient-to-b from-slate-950/80 via-transparent to-slate-950/90">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-semibold text-[#38bdf8]">
                      <span className="material-symbols-outlined text-[16px] text-sky-400 animate-pulse">present_to_all</span>
                      <span>Shared Screen Presentation</span>
                    </div>

                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>AI Taking Presentation Notes Live</span>
                    </div>
                  </div>

                  <div className="self-center text-center p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md max-w-lg">
                    <span className="material-symbols-outlined text-[36px] text-[#38bdf8] mb-1">
                      slideshow
                    </span>
                    <h3 className="text-sm font-bold text-[#f8fafc]">Screen Presentation Active</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Aura AI is continuously taking structured notes from your shared slides and documents.
                    </p>
                  </div>

                  <div className="text-[11px] text-slate-400 text-right">
                    <span>Press "Stop Sharing" button to return to standard view</span>
                  </div>
                </div>
              </div>
            )}

            {/* PARTICIPANT VIDEO TILES */}
            <div className={`w-full ${isScreenSharing ? 'md:w-72 h-48 md:h-full flex-col' : 'h-full grid grid-cols-1 md:grid-cols-2'} gap-3 items-center justify-center`}>
              {/* Dr. Sarah Chen */}
              <div className="relative w-full h-full bg-slate-900/80 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col items-center justify-center min-h-[140px]">
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-sky-900 to-indigo-900 border-2 border-sky-500/40 flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-lg relative">
                    SC
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-red-400">
                      <span className="material-symbols-outlined text-[13px]">videocam_off</span>
                    </span>
                  </div>
                  <div className="text-center">
                    <h4 className="text-xs sm:text-sm font-bold text-[#f8fafc]">Dr. Sarah Chen</h4>
                    <p className="text-[11px] text-slate-400">Lead Architect</p>
                  </div>
                </div>

                <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-slate-800 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-semibold text-[#f8fafc]">Dr. Sarah Chen</span>
                </div>
              </div>

              {/* You (Prerna) - Webcam Feed or Avatar */}
              <div className="relative w-full h-full bg-slate-900/80 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col items-center justify-center min-h-[140px]">
                {!isVideoOff ? (
                  /* Webcam Video Element when Video is ON */
                  <div className="relative w-full h-full bg-black flex items-center justify-center">
                    <video
                      ref={userVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-semibold">
                      Camera On
                    </div>
                  </div>
                ) : (
                  /* Avatar Feed when Video is OFF */
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 border-2 ${!isMicMuted ? 'border-emerald-400 shadow-emerald-500/20' : 'border-slate-700'} flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-lg relative transition-all`}>
                      P
                      <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-300">
                        <span className="material-symbols-outlined text-[13px]">
                          {isMicMuted ? 'mic_off' : 'mic'}
                        </span>
                      </span>
                    </div>
                    <div className="text-center">
                      <h4 className="text-xs sm:text-sm font-bold text-[#f8fafc]">Prerna (You)</h4>
                      <p className="text-[11px] text-slate-400">
                        {!isMicMuted ? '🎙️ Mic Active' : 'Camera & Mic Off'}
                      </p>
                    </div>
                  </div>
                )}

                <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-slate-800 flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${!isMicMuted ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                  <span className="text-[11px] font-semibold text-[#f8fafc]">You</span>
                  {!isVideoOff && <span className="text-[10px] text-emerald-400 font-medium">Video On</span>}
                </div>
              </div>
            </div>
          </div>

          {/* LIVE SPOKEN BANNER */}
          {lastSpokenSentence && (
            <div className="mt-3 p-2.5 rounded-xl bg-slate-950/90 border border-slate-800/80 backdrop-blur-md flex items-center justify-between text-xs animate-in fade-in">
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-[16px] text-emerald-400 shrink-0">graphic_eq</span>
                <p className="text-slate-200 font-medium truncate">{lastSpokenSentence}</p>
              </div>
              <button
                onClick={() => setLastSpokenSentence(null)}
                className="text-slate-500 hover:text-slate-300 text-[11px] ml-2 shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* DYNAMIC LIVE SPEECH INPUT BAR */}
          <form onSubmit={handleManualSubmitSpokenText} className="mt-2 flex items-center gap-2">
            <div className="flex-1 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2 focus-within:border-[#38bdf8] transition-colors">
              <span className="material-symbols-outlined text-[18px] text-[#38bdf8]">record_voice_over</span>
              <input
                type="text"
                value={liveSpokenInput}
                onChange={(e) => setLiveSpokenInput(e.target.value)}
                placeholder="Speak into microphone or type your statement live..."
                className="flex-1 bg-transparent text-xs text-[#f8fafc] placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!liveSpokenInput.trim()}
              className="px-4 py-2 rounded-xl bg-sky-600 disabled:bg-slate-800 hover:bg-sky-500 text-white disabled:text-slate-500 text-xs font-semibold transition-all cursor-pointer"
            >
              Speak & Log
            </button>
          </form>
        </div>

        {/* SIDE DRAWER TAB */}
        {activeSideTab !== 'none' && (
          <aside className="w-full sm:w-80 md:w-96 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0 z-20 absolute sm:relative inset-y-0 right-0">
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#38bdf8]">
                  {activeSideTab === 'highlights'
                    ? 'auto_awesome'
                    : activeSideTab === 'ai'
                    ? 'neurology'
                    : activeSideTab === 'transcript'
                    ? 'transcribe'
                    : activeSideTab === 'notes'
                    ? 'edit_note'
                    : 'groups'}
                </span>
                <h3 className="text-xs font-bold text-[#f8fafc] uppercase tracking-wider">
                  {activeSideTab === 'highlights' && `Smart Highlights (${highlights.length})`}
                  {activeSideTab === 'ai' && 'AI Assistant'}
                  {activeSideTab === 'transcript' && `Live Transcript (${liveTranscript.length})`}
                  {activeSideTab === 'notes' && 'Notes'}
                  {activeSideTab === 'participants' && `Participants (${meeting.participantCount})`}
                </h3>
              </div>

              <button
                onClick={() => setActiveSideTab('none')}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-white"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {activeSideTab === 'highlights' && (
                <SmartHighlightsPanel
                  highlights={highlights}
                  onTogglePin={handleTogglePin}
                  onAddHighlight={handleAddHighlight}
                  onSimulateNextSpeech={() => {
                    handleProcessLiveSpokenSentence('Approved Raft-based distributed quorum across regional cluster nodes', 'Prerna (You)');
                  }}
                  onShowToast={onShowToast}
                />
              )}

              {activeSideTab === 'ai' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-[10px] font-bold text-[#38bdf8] uppercase">Ask Aura Live</span>
                    <div className="space-y-1">
                      {ASK_AURA_SUGGESTIONS.map((sug, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendAiPrompt(sug)}
                          className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] block transition-colors cursor-pointer"
                        >
                          "{sug}"
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {aiMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-2.5 rounded-xl ${
                          msg.sender === 'user'
                            ? 'bg-sky-600 text-white ml-4'
                            : 'bg-slate-950 border border-slate-800 text-slate-200'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSideTab === 'transcript' && (
                <div className="space-y-2">
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                    💡 Unmute your mic or share screen. Spoken words and presentation notes appear here automatically.
                  </div>
                  {liveTranscript.map((t, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-semibold text-[#38bdf8]">{t.speaker}</span>
                        <span className="text-slate-400 font-mono">{t.time}</span>
                      </div>
                      <p className="text-slate-300">{t.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSideTab === 'notes' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-[10px] font-bold text-[#38bdf8] uppercase">Automated Screen & Meeting Notes</span>
                    {screenShareNotes.length > 0 ? (
                      <div className="space-y-1">
                        {screenShareNotes.map((note, i) => (
                          <div key={i} className="p-2 rounded bg-slate-900 text-slate-300 text-[11px]">
                            {note}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 text-[11px]">
                        Start Screen Share or speak to automatically log presentation notes here.
                      </p>
                    )}
                  </div>

                  <textarea
                    defaultValue={meeting.notes}
                    rows={6}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-[#f8fafc] focus:outline-none focus:border-[#38bdf8]"
                  />
                  <button
                    onClick={() => onShowToast('Notes saved')}
                    className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-[#38bdf8] cursor-pointer"
                  >
                    Save Notes
                  </button>
                </div>
              )}

              {activeSideTab === 'participants' && (
                <div className="space-y-2">
                  {meeting.participants?.map((p) => (
                    <div key={p.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-[#f8fafc] text-xs">{p.name}</p>
                        <p className="text-[10px] text-slate-400">{p.role}</p>
                      </div>
                      {p.isHost && (
                        <span className="px-2 py-0.5 rounded text-[10px] bg-sky-500/10 text-[#38bdf8] border border-sky-500/20">
                          Host
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* 3. FOOTER CONTROLS BAR */}
      <div className="h-16 px-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0 z-30">
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <span className="material-symbols-outlined text-[16px] text-[#38bdf8]">lock</span>
          <span>Encrypted Voice Stream</span>
        </div>

        {/* Media Controls */}
        <div className="flex items-center gap-2 sm:gap-3 mx-auto sm:mx-0">
          {/* Mic Mute/Unmute */}
          <button
            onClick={() => {
              setIsMicMuted(!isMicMuted);
            }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              isMicMuted ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
            }`}
            title={isMicMuted ? 'Unmute Mic to speak' : 'Mute Mic'}
          >
            <span className="material-symbols-outlined text-[20px]">
              {isMicMuted ? 'mic_off' : 'mic'}
            </span>
          </button>

          {/* Camera On/Off */}
          <button
            onClick={() => {
              setIsVideoOff(!isVideoOff);
            }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              isVideoOff ? 'bg-red-500 text-white' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
            }`}
            title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
          >
            <span className="material-symbols-outlined text-[20px]">
              {isVideoOff ? 'videocam_off' : 'videocam'}
            </span>
          </button>

          {/* Screen Share Toggle */}
          <button
            onClick={handleToggleScreenShare}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              isScreenSharing ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen & AI Take Notes'}
          >
            <span className="material-symbols-outlined text-[20px]">present_to_all</span>
          </button>

          {/* Leave Call */}
          <button
            onClick={onLeaveMeeting}
            className="px-4 h-10 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">call_end</span>
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>

        {/* Side Drawers trigger buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveSideTab(activeSideTab === 'transcript' ? 'none' : 'transcript')}
            className={`p-2 rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer ${
              activeSideTab === 'transcript' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Live Transcript"
          >
            <span className="material-symbols-outlined text-[20px]">transcribe</span>
          </button>

          <button
            onClick={() => setActiveSideTab(activeSideTab === 'highlights' ? 'none' : 'highlights')}
            className={`p-2 rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer ${
              activeSideTab === 'highlights' ? 'bg-sky-600 text-white' : 'text-[#38bdf8] hover:bg-slate-800'
            }`}
            title="Smart Highlights"
          >
            <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
          </button>

          <button
            onClick={() => setActiveSideTab(activeSideTab === 'notes' ? 'none' : 'notes')}
            className={`p-2 rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer ${
              activeSideTab === 'notes' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Notes"
          >
            <span className="material-symbols-outlined text-[20px]">edit_note</span>
          </button>

          <button
            onClick={() => setActiveSideTab(activeSideTab === 'ai' ? 'none' : 'ai')}
            className={`p-2 rounded-xl text-xs flex items-center gap-1 transition-all cursor-pointer ${
              activeSideTab === 'ai' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Ask Aura"
          >
            <span className="material-symbols-outlined text-[20px]">neurology</span>
          </button>
        </div>
      </div>
    </div>
  );
};
