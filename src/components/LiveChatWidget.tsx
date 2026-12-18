import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Plus,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  ChatSession,
  CHAT_EVENT_NAME,
  CHAT_SESSIONS_KEY,
  loadChatSessions,
  saveChatSessions,
} from '../utils/chatStore';

interface LiveChatWidgetProps {
  operatorId: string;
  operatorName: string;
  liveChatEnabled: boolean;
}

const PROBLEM_CATEGORIES = [
  'Payment & Settlement Issue',
  'License & NOC Query',
  'Court Agreement / Legal',
  'Profile / KYC Update',
  'Technical / Portal Issue',
  'General Complaint',
];

export function isWithinLiveChatHours(): boolean {
  try {
    const istHourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      hour12: false,
    }).format(new Date());
    const istHour = parseInt(istHourStr, 10);
    return !Number.isNaN(istHour) && istHour < 19;
  } catch {
    return new Date().getHours() < 19;
  }
}

export default function LiveChatWidget({
  operatorId,
  operatorName,
  liveChatEnabled,
}: LiveChatWidgetProps) {
  const isOpenHours = isWithinLiveChatHours();
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadChatSessions());
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const loaded = loadChatSessions();
    return loaded.length > 0 ? loaded[0].id : null;
  });

  // New chat form
  const [selectedProblem, setSelectedProblem] = useState<string>(PROBLEM_CATEGORIES[0]);
  const [initialMessage, setInitialMessage] = useState('');
  const [showNewChatForm, setShowNewChatForm] = useState<boolean>(() => loadChatSessions().length === 0);

  // Active chat reply input
  const [replyText, setReplyText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let poll: ReturnType<typeof setInterval> | null = null;
    let isMounted = true;

    const syncLocal = () => {
      const updated = loadChatSessions();
      setSessions(updated);
    };

    const fetchFromDb = async (): Promise<boolean> => {
      try {
        const res = await fetch(`/api/chat/sessions?operatorId=${encodeURIComponent(operatorId)}`);
        if (!res.ok) {
          if (poll) {
            clearInterval(poll);
            poll = null;
          }
          return false;
        }
        const data = await res.json();
        if (isMounted && data?.success && Array.isArray(data.sessions)) {
          setSessions(data.sessions);
          saveChatSessions(data.sessions);
          setActiveSessionId((prev) => {
            if (prev && data.sessions.some((s: ChatSession) => s.id === prev)) return prev;
            return data.sessions[0]?.id || null;
          });
          if (data.sessions.length === 0) {
            setShowNewChatForm(true);
          }
        }
        return true;
      } catch {
        if (poll) {
          clearInterval(poll);
          poll = null;
        }
        return false;
      }
    };

    void fetchFromDb().then((ok) => {
      if (ok && isMounted) {
        poll = setInterval(() => {
          void fetchFromDb();
        }, 3000);
      }
    });

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CHAT_SESSIONS_KEY) syncLocal();
    };

    window.addEventListener(CHAT_EVENT_NAME, syncLocal);
    window.addEventListener('storage', handleStorage);
    return () => {
      isMounted = false;
      if (poll) clearInterval(poll);
      window.removeEventListener(CHAT_EVENT_NAME, syncLocal);
      window.removeEventListener('storage', handleStorage);
    };
  }, [operatorId]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages.length]);

  const handleStartChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = initialMessage.trim();
    if (!text) return;

    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const newSession: ChatSession = {
      id: `CHAT-${Math.floor(1000 + Math.random() * 9000)}`,
      operatorId,
      operatorName,
      problemCategory: selectedProblem,
      status: 'Open',
      createdAt: new Date().toLocaleString('en-IN'),
      updatedAt: now,
      messages: [
        {
          id: `MSG-${Date.now()}`,
          senderType: 'user',
          senderName: operatorName,
          text,
          timestamp: now,
        },
      ],
    };

    const next = [newSession, ...sessions];
    saveChatSessions(next);
    setSessions(next);
    setActiveSessionId(newSession.id);
    setInitialMessage('');
    setShowNewChatForm(false);

    void fetch('/api/chat/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSession),
    }).catch(() => {});
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || activeSession.status === 'Closed') return;
    const text = replyText.trim();
    if (!text) return;

    const now = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const newMessage = {
      id: `MSG-${Date.now()}`,
      senderType: 'user' as const,
      senderName: operatorName,
      text,
      timestamp: now,
    };

    const updatedSessions = sessions.map((s) => {
      if (s.id !== activeSession.id) return s;
      return {
        ...s,
        updatedAt: now,
        messages: [...s.messages, newMessage],
      };
    });

    saveChatSessions(updatedSessions);
    setSessions(updatedSessions);
    setReplyText('');

    void fetch(`/api/chat/sessions/${activeSession.id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: newMessage }),
    }).catch(() => {});
  };

  if (!liveChatEnabled) {
    return (
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/90 flex items-start sm:items-center gap-3 text-xs text-amber-950">
        <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
          <Clock className="w-4 h-4" />
        </div>
        <div className="leading-relaxed">
          <strong className="font-bold block text-amber-900">Live Chat Temporarily Paused</strong>
          <span>
            Live chat support is currently paused by the administrator. Please check back shortly.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Daily Support Hours Banner */}
      <div className={`px-4 py-3 rounded-2xl border flex items-start sm:items-center justify-between gap-3 text-xs ${
        isOpenHours
          ? 'bg-emerald-50/60 border-emerald-200/80 text-emerald-950'
          : 'bg-amber-50/80 border-amber-200/90 text-amber-950'
      }`}>
        <div className="flex items-start sm:items-center gap-2.5">
          <Clock className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${isOpenHours ? 'text-[#007a3e]' : 'text-amber-700'}`} />
          <span>
            <strong className="font-bold">Live Chat Hours:</strong> Every day until <strong>7:00 PM IST</strong>.
            {!isOpenHours && ' Support is currently closed for today and will resume tomorrow.'}
          </span>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0 ${
          isOpenHours
            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            : 'bg-amber-100 text-amber-900 border border-amber-300'
        }`}>
          {isOpenHours ? 'Open Now' : 'After Hours'}
        </span>
      </div>
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          {sessions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setActiveSessionId(s.id);
                setShowNewChatForm(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                !showNewChatForm && activeSessionId === s.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  s.status === 'Active'
                    ? 'bg-emerald-400'
                    : s.status === 'Open'
                    ? 'bg-amber-400'
                    : 'bg-slate-400'
                }`}
              />
              <span>{s.id}</span>
              <span className="hidden sm:inline font-normal opacity-80">• {s.problemCategory}</span>
            </button>
          ))}
        </div>

        {isOpenHours && (
          <button
            type="button"
            onClick={() => setShowNewChatForm(true)}
            className="px-3.5 py-1.5 rounded-xl bg-[#007a3e] hover:bg-[#006030] text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Support Chat</span>
          </button>
        )}
      </div>

      {/* Start New Chat Form (Select Problem & Message) */}
      {isOpenHours && (showNewChatForm || !activeSession) && (
        <form
          onSubmit={handleStartChat}
          className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/90 flex flex-col gap-4 text-xs"
        >
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <MessageSquare className="w-4 h-4 text-[#007a3e]" />
            <span>Start a Live Support Chat</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Select Your Problem
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {PROBLEM_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedProblem(cat)}
                  className={`p-2.5 rounded-xl text-left font-semibold border transition-all cursor-pointer flex items-center justify-between ${
                    selectedProblem === cat
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{cat}</span>
                  {selectedProblem === cat && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Describe Your Issue
            </label>
            <textarea
              rows={3}
              required
              value={initialMessage}
              onChange={(e) => setInitialMessage(e.target.value)}
              placeholder={`Describe your ${selectedProblem.toLowerCase()}...`}
              className="p-3 rounded-xl bg-white border border-slate-200 text-slate-800 font-medium focus:outline-none focus:border-emerald-600 resize-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400">
              Operator: <strong className="font-mono text-slate-600">{operatorId}</strong>
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#007a3e] hover:bg-[#006030] text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-2 active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Start Live Chat</span>
            </button>
          </div>
        </form>
      )}

      {/* Active Chat Box */}
      {!showNewChatForm && activeSession && (
        <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs flex flex-col">
          {/* Chat Header */}
          <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold flex items-center gap-2">
                  <span>{activeSession.problemCategory}</span>
                  <span className="font-mono text-[10px] text-slate-400">{activeSession.id}</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {activeSession.status === 'Closed'
                    ? 'Chat Closed'
                    : activeSession.status === 'Active'
                    ? 'Support Agent Connected'
                    : 'Waiting for Support Agent...'}
                </span>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                activeSession.status === 'Active'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : activeSession.status === 'Open'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-700 text-slate-300'
              }`}
            >
              {activeSession.status}
            </span>
          </div>

          {/* Messages Area */}
          <div className="p-4 bg-slate-50/60 max-h-80 min-h-[220px] overflow-y-auto flex flex-col gap-3">
            {activeSession.messages.map((msg) => {
              const isUser = msg.senderType === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${isUser ? 'self-end items-end' : 'self-start items-start'}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 px-1 text-[10px] font-bold text-slate-500">
                    {!isUser && <UserCheck className="w-3 h-3 text-[#007a3e]" />}
                    <span>{msg.senderName}</span>
                    {msg.senderRole && <span className="text-slate-400 font-normal">• {msg.senderRole}</span>}
                    <span className="text-slate-400 font-mono font-normal">{msg.timestamp}</span>
                  </div>
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                      isUser
                        ? 'bg-[#007a3e] text-white rounded-tr-xs'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          {!isOpenHours ? (
            <div className="p-3.5 bg-amber-50/70 border-t border-amber-200 text-center text-xs text-amber-900 flex items-center justify-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>Live chat hours are until 7:00 PM IST every day. Please return tomorrow during support hours to send new messages.</span>
            </div>
          ) : activeSession.status === 'Closed' ? (
            <div className="p-3.5 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-slate-500 shrink-0" />
                <span>This support chat has been closed by support.</span>
              </span>
              <button
                type="button"
                onClick={() => setShowNewChatForm(true)}
                className="px-3.5 py-1.5 rounded-lg bg-[#007a3e] hover:bg-[#006030] text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Start Fresh Conversation</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#007a3e] hover:bg-[#006030] text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
