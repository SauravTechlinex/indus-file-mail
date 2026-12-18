export interface ChatAgent {
  id: string;
  displayName: string;
  roleTitle: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderType: 'user' | 'agent';
  senderName: string;
  senderRole?: string;
  text: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  operatorId: string;
  operatorName: string;
  problemCategory: string;
  status: 'Open' | 'Active' | 'Closed';
  assignedAgentId?: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export const CHAT_AGENTS_KEY = 'indus_chat_agents';
export const CHAT_SESSIONS_KEY = 'indus_chat_sessions';
export const CHAT_EVENT_NAME = 'indus_chat_updated';

export const DEFAULT_CHAT_AGENTS: ChatAgent[] = [
  {
    id: 'agent-support-1',
    displayName: 'Agent Priya Sharma',
    roleTitle: 'Operator Support Desk',
    createdAt: '2026-12-01',
  },
  {
    id: 'agent-treasury-2',
    displayName: 'Officer R. Sen',
    roleTitle: 'Treasury & Settlement Desk',
    createdAt: '2026-12-01',
  },
  {
    id: 'agent-legal-3',
    displayName: 'Advisor A. Roy',
    roleTitle: 'Legal & Compliance Desk',
    createdAt: '2026-12-01',
  },
];

export function loadChatAgents(): ChatAgent[] {
  if (typeof window === 'undefined') return DEFAULT_CHAT_AGENTS;
  try {
    const raw = localStorage.getItem(CHAT_AGENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(CHAT_AGENTS_KEY, JSON.stringify(DEFAULT_CHAT_AGENTS));
  return DEFAULT_CHAT_AGENTS;
}

export function saveChatAgents(agents: ChatAgent[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CHAT_AGENTS_KEY, JSON.stringify(agents));
  window.dispatchEvent(new Event(CHAT_EVENT_NAME));
}

export function loadChatSessions(): ChatSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CHAT_SESSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveChatSessions(sessions: ChatSession[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CHAT_SESSIONS_KEY, JSON.stringify(sessions));
  window.dispatchEvent(new Event(CHAT_EVENT_NAME));
}
