import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  LogIn,
  LogOut,
  Wrench,
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  Activity,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Power,
  Megaphone,
  RefreshCw,
  FileBadge,
  IndianRupee,
  Building2,
  Eye,
  EyeOff,
  Clock,
  Check,
  Plus,
  Trash2,
  Send,
  UserCheck,
} from 'lucide-react';
import IndusLogo from './IndusLogo';
import {
  ChatAgent,
  ChatSession,
  CHAT_AGENTS_KEY,
  CHAT_EVENT_NAME,
  CHAT_SESSIONS_KEY,
  loadChatAgents,
  loadChatSessions,
  saveChatAgents,
  saveChatSessions,
} from '../utils/chatStore';

export interface ProfitStatementEntry {
  id: string;
  date: string;
  txnId: string;
  particulars: string;
  type: 'CREDIT' | 'WITHDRAWAL';
  method: string;
  amount: number;
  status: 'Settled' | 'Processing';
}

export interface OwnerProfileData {
  name: string;
  address: string;
  pinCode: string;
  email: string;
  phone: string;
  nominee: string;
  nomineeRelation: string;
}

export interface ProfileUpdateRequest {
  id: string;
  submittedAt: string;
  status: 'Pending Verification' | 'Verified' | 'Discrepancy Flagged';
  proposedValues: OwnerProfileData;
  changedFields: string[];
  adminRemark?: string;
}

export const DEFAULT_OWNER_PROFILE: OwnerProfileData = {
  name: 'Milan Biswas',
  address: 'Bagangram North 24 Parganes',
  pinCode: '743251',
  email: '',
  phone: '+91 9339492781',
  nominee: 'Usha Rani Biswas',
  nomineeRelation: 'Mother',
};

export interface RefundItem {
  id: string;
  amount: number;
  status: 'Initiated' | 'Processing' | 'Credit';
  reference: string;
  note: string;
  date: string;
}

export interface RefundConfig {
  refundEnabled: boolean;
  refundAmount: number;
  refundStatus: 'Initiated' | 'Processing' | 'Credit';
  refundReference: string;
  refundNote: string;
  refunds?: RefundItem[];
}

export const DEFAULT_REFUND_CONFIG: RefundConfig = {
  refundEnabled: false,
  refundAmount: 0,
  refundStatus: 'Initiated',
  refundReference: 'REF-IL-2026-WB-7983',
  refundNote: 'Refund disbursement to registered SBI Bank Account.',
  refunds: [],
};

export interface TierChangeRequest {
  id: string;
  requestedType: 'Upgrade to Tier 1' | 'Downgrade to Tier 3';
  reason: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  adminNote?: string;
}

export interface TierChangeConfig {
  allowTierChangeRequest: boolean;
  tierLockMessage: string;
  tierRequest?: TierChangeRequest | null;
}

export const DEFAULT_TIER_CHANGE_CONFIG: TierChangeConfig = {
  allowTierChangeRequest: true,
  tierLockMessage: 'You will no longer be able to upgrade or downgrade the tier directly.',
  tierRequest: null,
};

export interface SiteSettingsState {
  maintenanceMode: boolean;
  maintenanceCountries?: string[];
  maintenanceTitle: string;
  maintenanceMessage: string;
  maintenanceEta: string;
  announcementEnabled: boolean;
  announcementText: string;
  importantTickerEnabled?: boolean;
  liveChatEnabled: boolean;
  profitTransferEnabled: boolean;
  profitEntries: ProfitStatementEntry[];
  refundConfig?: RefundConfig;
  tierChangeConfig?: TierChangeConfig;
  ownerProfile?: OwnerProfileData;
  profileUpdateRequest?: ProfileUpdateRequest | null;
  updatedBy?: string;
  updatedAt?: string;
}

export const MAINTENANCE_COUNTRY_OPTIONS = [
  'India',
  'United States (USA)',
  'Canada',
  'Europe',
  'Japan',
  'South Korea',
  'Australia',
  'United Arab Emirates (UAE)',
  'Singapore',
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsState = {
  maintenanceMode: false,
  maintenanceCountries: ['India'],
  maintenanceTitle: 'Scheduled System & Treasury Maintenance',
  maintenanceMessage:
    'The Indus Limited Operator Portal is currently undergoing scheduled security upgrades and treasury ledger synchronization. Normal access will resume shortly.',
  maintenanceEta: 'Launching Very Soon',
  announcementEnabled: false,
  announcementText: 'All Tier 2 RSPD Protocol records and NOC certificates are now live.',
  importantTickerEnabled: false,
  liveChatEnabled: true,
  profitTransferEnabled: false,
  profitEntries: [],
  refundConfig: DEFAULT_REFUND_CONFIG,
  tierChangeConfig: DEFAULT_TIER_CHANGE_CONFIG,
  ownerProfile: DEFAULT_OWNER_PROFILE,
  profileUpdateRequest: null,
};

export interface AdminTicket {
  id: string;
  operator: string;
  category: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  adminNote?: string;
}

interface AdminPortalProps {
  siteSettings: SiteSettingsState;
  onUpdateSettings: (next: SiteSettingsState) => Promise<void>;
  onVisitUserSite: () => void;
}

type AdminSection = 'dashboard' | 'maintenance' | 'payouts' | 'livechat' | 'users' | 'tickets' | 'settings' | 'logs';

export default function AdminPortal({
  siteSettings,
  onUpdateSettings,
  onVisitUserSite,
}: AdminPortalProps) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('indus_admin_logged_in') === 'true';
    }
    return false;
  });
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('indus_admin_token');
    }
    return null;
  });

  // Login Form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard state
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [draftSettings, setDraftSettings] = useState<SiteSettingsState>(siteSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // New Profit Credit / Withdrawal Entry Draft
  const [newEntryType, setNewEntryType] = useState<'CREDIT' | 'WITHDRAWAL'>('CREDIT');
  const [newEntryAmount, setNewEntryAmount] = useState('');
  const [newEntryDate, setNewEntryDate] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  );
  const [newEntryMethod, setNewEntryMethod] = useState('NEFT • SBI Bangaon');
  const [newEntryParticulars, setNewEntryParticulars] = useState('Monthly Profit Share Transfer');
  const [newEntryStatus, setNewEntryStatus] = useState<'Settled' | 'Processing'>('Settled');

  // Users
  const [usersList, setUsersList] = useState<
    Array<{
      _id: string;
      username: string;
      name: string;
      operatorNodeId: string;
      role: string;
      phone?: string;
      ckyc?: string;
      activeTier?: string;
    }>
  >([
    {
      _id: 'milan_biswas_verified',
      username: 'indus@milan@2026',
      name: 'Milan Biswas',
      operatorNodeId: 'Indus@Milan@2026',
      role: 'operator',
      phone: '9339492781',
      ckyc: '7998643-233976',
      activeTier: 'tier2',
    },
  ]);

  // Tickets
  const [tickets, setTickets] = useState<AdminTicket[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('indus_support_tickets');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
    }
    return [
      {
        id: 'CMP-2026-WB-7983',
        operator: 'Milan Biswas (Indus@Milan@2026)',
        category: 'General Inquiry',
        subject: 'Tier 2 NOC & Payment History Verification',
        message: 'Verified all 10 payment records and NOC certificate availability on portal.',
        status: 'Resolved',
        createdAt: '27 Nov 2026, 22:15 IST',
        adminNote: 'Confirmed and reconciled by Treasury.',
      },
    ];
  });

  // Live Chat & Agent Personas
  const [chatAgents, setChatAgents] = useState<ChatAgent[]>(() => loadChatAgents());
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => loadChatSessions());
  const [selectedChatId, setSelectedChatId] = useState<string | null>(() => {
    const loaded = loadChatSessions();
    return loaded.length > 0 ? loaded[0].id : null;
  });
  const [activeAgentId, setActiveAgentId] = useState<string>(() => {
    const loaded = loadChatAgents();
    return loaded[0]?.id || '';
  });
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentRole, setNewAgentRole] = useState('Support Desk');
  const [adminChatReply, setAdminChatReply] = useState('');

  // Owner Profile Verification & Discrepancy State
  const [adminProfileDraft, setAdminProfileDraft] = useState<OwnerProfileData>(
    () => siteSettings.ownerProfile || DEFAULT_OWNER_PROFILE
  );
  const [discrepancyRemark, setDiscrepancyRemark] = useState('');

  // Refund Controls Draft
  const [refundDraft, setRefundDraft] = useState<RefundConfig>(
    () => siteSettings.refundConfig || DEFAULT_REFUND_CONFIG
  );
  const [refundAmountInput, setRefundAmountInput] = useState<string>(() => {
    const amt = siteSettings.refundConfig?.refundAmount ?? 0;
    return amt > 0 ? String(amt) : '';
  });
  const [tierAdminNote, setTierAdminNote] = useState('');

  useEffect(() => {
    let poll: ReturnType<typeof setInterval> | null = null;
    let isMounted = true;

    const syncChat = () => {
      setChatAgents(loadChatAgents());
      setChatSessions(loadChatSessions());
    };

    const fetchChatFromDb = async (): Promise<boolean> => {
      try {
        const [agentsRes, sessionsRes] = await Promise.all([
          fetch('/api/chat/agents'),
          fetch('/api/chat/sessions'),
        ]);
        if (!agentsRes.ok || !sessionsRes.ok) {
          if (poll) {
            clearInterval(poll);
            poll = null;
          }
          return false;
        }
        const [agentsData, sessionsData] = await Promise.all([
          agentsRes.json(),
          sessionsRes.json(),
        ]);
        if (isMounted && agentsData?.success && Array.isArray(agentsData.agents)) {
          setChatAgents(agentsData.agents);
          saveChatAgents(agentsData.agents);
        }
        if (isMounted && sessionsData?.success && Array.isArray(sessionsData.sessions)) {
          setChatSessions(sessionsData.sessions);
          saveChatSessions(sessionsData.sessions);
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

    void fetchChatFromDb().then((ok) => {
      if (ok && isMounted) {
        poll = setInterval(() => {
          void fetchChatFromDb();
        }, 3000);
      }
    });

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CHAT_AGENTS_KEY || e.key === CHAT_SESSIONS_KEY) syncChat();
    };
    window.addEventListener(CHAT_EVENT_NAME, syncChat);
    window.addEventListener('storage', handleStorage);
    return () => {
      isMounted = false;
      if (poll) clearInterval(poll);
      window.removeEventListener(CHAT_EVENT_NAME, syncChat);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Activity Log
  const [auditLogs, setAuditLogs] = useState<Array<{ time: string; action: string; actor: string }>>([
    { time: 'System Boot', action: 'Admin Console initialized (/admin)', actor: 'System' },
  ]);

  useEffect(() => {
    setDraftSettings(siteSettings);
    if (siteSettings.ownerProfile) {
      setAdminProfileDraft(siteSettings.ownerProfile);
    }
    if (siteSettings.refundConfig) {
      setRefundDraft(siteSettings.refundConfig);
      setRefundAmountInput(
        siteSettings.refundConfig.refundAmount > 0 ? String(siteSettings.refundConfig.refundAmount) : ''
      );
    }
  }, [siteSettings]);

  const appendLog = (action: string) => {
    const time = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setAuditLogs((prev) => [{ time, action, actor: 'IndusAdmin@2026' }, ...prev.slice(0, 24)]);
  };

  useEffect(() => {
    if (!isAdminLoggedIn || !adminToken) return;
    fetch('/api/admin/users', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.users) && data.users.length > 0) {
          setUsersList(data.users);
        }
      })
      .catch(() => {
        // keep default local user list
      });
  }, [isAdminLoggedIn, adminToken]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    const cleanUser = username.trim();
    const cleanPass = password.trim();

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password: cleanPass }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        localStorage.setItem('indus_admin_logged_in', 'true');
        localStorage.setItem('indus_admin_token', data.token);
        setAdminToken(data.token);
        setIsAdminLoggedIn(true);
        appendLog('Administrator signed in via API');
        setIsLoggingIn(false);
        return;
      }

      setLoginError(data.message || 'Invalid administrator credentials.');
    } catch {
      // Offline / static fallback for admin credentials
      if (cleanUser === 'IndusAdmin@2026' && cleanPass === 'Indus#Master@Admin99') {
        localStorage.setItem('indus_admin_logged_in', 'true');
        localStorage.setItem('indus_admin_token', 'offline_admin_session');
        setAdminToken('offline_admin_session');
        setIsAdminLoggedIn(true);
        appendLog('Administrator signed in (local session)');
      } else {
        setLoginError('Invalid administrator username or password.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('indus_admin_logged_in');
    localStorage.removeItem('indus_admin_token');
    setAdminToken(null);
    setIsAdminLoggedIn(false);
    setUsername('');
    setPassword('');
  };

  const persistSettings = async (next: SiteSettingsState, label: string) => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      if (adminToken && adminToken !== 'offline_admin_session') {
        await fetch('/api/admin/settings', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(next),
        });
      }
    } catch {
      // localStorage persistence still updates immediately via onUpdateSettings
    } finally {
      await onUpdateSettings({ ...next, updatedAt: new Date().toISOString() });
      appendLog(label);
      setSaveMessage(label);
      setIsSaving(false);
      setTimeout(() => setSaveMessage(null), 3500);
    }
  };

  const handleToggleMaintenanceImmediate = async () => {
    const nextState: SiteSettingsState = {
      ...draftSettings,
      maintenanceMode: !draftSettings.maintenanceMode,
    };
    setDraftSettings(nextState);
    await persistSettings(
      nextState,
      nextState.maintenanceMode ? 'Enabled Maintenance Mode (Site Offline for Users)' : 'Disabled Maintenance Mode (Site Live)'
    );
  };

  const handleTicketStatusChange = (id: string, status: AdminTicket['status']) => {
    const updated = tickets.map((t) => (t.id === id ? { ...t, status } : t));
    setTickets(updated);
    localStorage.setItem('indus_support_tickets', JSON.stringify(updated));
    appendLog(`Updated ticket ${id} status to ${status}`);
  };

  // ========================
  // ADMIN LOGIN SCREEN (WP-ADMIN STYLE)
  // ========================
  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-[#f0f0f1] flex flex-col items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md flex flex-col gap-5">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center shadow-lg border border-slate-800">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-display font-bold text-slate-900">
              Indus Limited • Admin Console
            </h1>
            <p className="text-xs text-slate-500">
              Restricted Site Administration Portal (<span className="font-mono">/admin</span>)
            </p>
          </div>

          <form
            onSubmit={handleAdminLogin}
            className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-7 flex flex-col gap-4"
          >
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">Administrator Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700">Administrator Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="mt-1 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <LogIn className="w-4 h-4 text-emerald-400" />
              <span>{isLoggingIn ? 'Authenticating...' : 'Log In to Admin Portal'}</span>
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <button
              type="button"
              onClick={onVisitUserSite}
              className="hover:text-slate-900 font-semibold flex items-center gap-1 cursor-pointer"
            >
              ← Back to Indus Operator Site
            </button>
            <span className="font-mono text-[11px] text-slate-400">WP-Style Admin</span>
          </div>
        </div>
      </div>
    );
  }

  // ========================
  // ADMIN DASHBOARD (WP-ADMIN STYLE)
  // ========================
  const navItems: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'maintenance',
      label: 'Maintenance Mode',
      icon: Wrench,
      badge: draftSettings.maintenanceMode ? 'ON' : undefined,
    },
    {
      id: 'payouts',
      label: 'Profit & Payouts',
      icon: IndianRupee,
      badge: draftSettings.profitTransferEnabled ? 'LIVE' : undefined,
    },
    {
      id: 'livechat',
      label: 'Live Chat & Agents',
      icon: MessageSquare,
      badge: String(chatSessions.filter((c) => c.status !== 'Closed').length || chatSessions.length),
    },
    { id: 'users', label: 'Users & Operators', icon: Users, badge: String(usersList.length) },
    {
      id: 'tickets',
      label: 'Complaints & Reports',
      icon: MessageSquare,
      badge: String(tickets.filter((t) => t.status !== 'Resolved').length || tickets.length),
    },
    { id: 'settings', label: 'Portal Settings', icon: Settings },
    { id: 'logs', label: 'Activity Log', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f1] flex flex-col font-sans text-slate-900">
      {/* Top WordPress-Style Admin Bar */}
      <header className="h-12 bg-[#1d2327] text-slate-200 px-4 flex items-center justify-between border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-white">
            <IndusLogo className="h-6" />
            <span className="hidden sm:inline text-slate-400 font-normal">|</span>
            <span className="text-emerald-400 font-bold">Admin Console</span>
          </div>

          <button
            type="button"
            onClick={onVisitUserSite}
            className="text-xs text-slate-300 hover:text-white flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Visit User Site</span>
          </button>

          <span
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
              draftSettings.maintenanceMode
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                draftSettings.maintenanceMode ? 'bg-rose-400 animate-pulse' : 'bg-emerald-400'
              }`}
            ></span>
            {draftSettings.maintenanceMode ? 'Maintenance Mode Active' : 'Site Online'}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="hidden sm:inline text-slate-400">
            Howdy, <strong className="text-white">IndusAdmin@2026</strong>
          </span>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="px-3 py-1 rounded bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        {/* Left WP-Style Dark Sidebar */}
        <aside className="w-full md:w-60 bg-[#1d2327] text-slate-300 shrink-0 flex md:flex-col overflow-x-auto md:overflow-visible border-b md:border-b-0 md:border-r border-slate-800 p-2 md:py-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#2271b1] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      item.badge === 'ON'
                        ? 'bg-rose-500 text-white'
                        : active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-5 sm:p-7 max-w-6xl w-full flex flex-col gap-6">
          {saveMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          )}

          {/* 1. DASHBOARD OVERVIEW */}
          {activeSection === 'dashboard' && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Site Administration Dashboard</h2>
                  <p className="text-xs text-slate-500">
                    Central control panel for Indus Limited Operator Portal, Maintenance Mode, Users &amp; Support.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleMaintenanceImmediate}
                  disabled={isSaving}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-2 self-start sm:self-auto ${
                    draftSettings.maintenanceMode
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-rose-600 hover:bg-rose-700 text-white'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span>
                    {draftSettings.maintenanceMode ? 'Turn OFF Maintenance Mode' : 'Turn ON Maintenance Mode'}
                  </span>
                </button>
              </div>

              {/* At a Glance Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase text-slate-400 flex items-center justify-between">
                    Site Status <Wrench className="w-4 h-4 text-slate-400" />
                  </span>
                  <span
                    className={`text-lg font-black ${
                      draftSettings.maintenanceMode ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {draftSettings.maintenanceMode ? 'Maintenance Mode' : 'Live & Operational'}
                  </span>
                  <span className="text-[11px] text-slate-500">User portal access state</span>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase text-slate-400 flex items-center justify-between">
                    Settled Revenue <IndianRupee className="w-4 h-4 text-slate-400" />
                  </span>
                  <span className="text-lg font-black font-mono text-slate-900">₹3,73,500.00</span>
                  <span className="text-[11px] text-slate-500">10 verified payments</span>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase text-slate-400 flex items-center justify-between">
                    Active Licenses <FileBadge className="w-4 h-4 text-slate-400" />
                  </span>
                  <span className="text-lg font-black text-slate-900">9 / 9 Active</span>
                  <span className="text-[11px] text-slate-500">Includes KMC, EMU, Trade</span>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase text-slate-400 flex items-center justify-between">
                    Venue Progress <Building2 className="w-4 h-4 text-slate-400" />
                  </span>
                  <span className="text-lg font-black text-emerald-700">85% Complete</span>
                  <span className="text-[11px] text-slate-500">Opening date at 95%</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-amber-600" />
                    Maintenance Mode Control
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Taking the site into Maintenance Mode immediately replaces the Operator Portal with a scheduled maintenance notice while keeping <span className="font-mono font-bold">/admin</span> accessible for administrators.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveSection('maintenance')}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Configure Maintenance Message
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-indigo-600" />
                    Portal Features &amp; Announcements
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Broadcast a site-wide announcement banner to operators or manage complaints submitted from the Profile Security page.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveSection('settings')}
                      className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Open Portal Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('tickets')}
                      className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      View Tickets ({tickets.length})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. MAINTENANCE MODE */}
          {activeSection === 'maintenance' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Maintenance Mode Settings</h2>
                  <p className="text-xs text-slate-500">
                    Take the entire operator site offline for upgrades while keeping the Admin Console live.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleMaintenanceImmediate}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer ${
                    draftSettings.maintenanceMode
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{draftSettings.maintenanceMode ? 'Currently: ON' : 'Currently: OFF'}</span>
                </button>
              </div>

              <div className="flex flex-col gap-4 text-xs">
                <label className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftSettings.maintenanceMode}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, maintenanceMode: e.target.checked }))
                    }
                    className="w-4 h-4 accent-rose-600"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Enable Country-Specific Maintenance Mode</span>
                    <span className="text-slate-500">
                      The public Home Page stays open. When a user selects any checked country below for login, Maintenance Mode is shown instead of the login form.
                    </span>
                  </div>
                </label>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900 block">Countries Under Maintenance</span>
                      <span className="text-slate-500">
                        Select which countries should display the Maintenance Mode screen instead of the login page.
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setDraftSettings((prev) => ({
                            ...prev,
                            maintenanceCountries: [...MAINTENANCE_COUNTRY_OPTIONS],
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftSettings((prev) => ({
                            ...prev,
                            maintenanceCountries: ['India'],
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer"
                      >
                        India Only
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftSettings((prev) => ({
                            ...prev,
                            maintenanceCountries: [],
                          }))
                        }
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {MAINTENANCE_COUNTRY_OPTIONS.map((country) => {
                      const selectedList = draftSettings.maintenanceCountries || ['India'];
                      const isChecked = selectedList.includes(country);
                      return (
                        <label
                          key={country}
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-rose-50 border-rose-300 text-rose-950 font-bold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const current = draftSettings.maintenanceCountries || ['India'];
                              const nextList = e.target.checked
                                ? Array.from(new Set([...current, country]))
                                : current.filter((c) => c !== country);
                              setDraftSettings((prev) => ({
                                ...prev,
                                maintenanceCountries: nextList,
                              }));
                            }}
                            className="w-4 h-4 accent-rose-600"
                          />
                          <span className="text-xs">{country}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">Maintenance Headline</label>
                  <input
                    type="text"
                    value={draftSettings.maintenanceTitle}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, maintenanceTitle: e.target.value }))
                    }
                    className="p-2.5 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">Maintenance Notice Message</label>
                  <textarea
                    rows={3}
                    value={draftSettings.maintenanceMessage}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, maintenanceMessage: e.target.value }))
                    }
                    className="p-3 rounded-xl border border-slate-300 text-slate-900 resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">Estimated Restoration Time (ETA)</label>
                  <input
                    type="text"
                    value={draftSettings.maintenanceEta}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, maintenanceEta: e.target.value }))
                    }
                    className="p-2.5 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => persistSettings(draftSettings, 'Saved Maintenance Mode settings')}
                    className="px-5 py-2.5 rounded-xl bg-[#2271b1] hover:bg-[#135e96] text-white font-bold text-xs cursor-pointer flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSaving ? 'Saving...' : 'Save Maintenance Settings'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. PROFIT & PAYOUTS STATEMENT CONTROL */}
          {activeSection === 'payouts' && (() => {
            const entries = draftSettings.profitEntries || [];
            const totalCredited = entries
              .filter((e) => e.type === 'CREDIT')
              .reduce((sum, e) => sum + e.amount, 0);
            const totalWithdrawn = entries
              .filter((e) => e.type === 'WITHDRAWAL')
              .reduce((sum, e) => sum + e.amount, 0);
            const netBalance = totalCredited - totalWithdrawn;

            const handleAddEntry = async (e: React.FormEvent) => {
              e.preventDefault();
              const parsed = Number(newEntryAmount);
              if (!parsed || parsed <= 0) return;

              const entry: ProfitStatementEntry = {
                id: `PRF-${Date.now()}`,
                date: newEntryDate.trim() || '17 Dec 2026',
                txnId: `${newEntryType === 'CREDIT' ? 'CR' : 'WD'}/SBIN0000042/${Math.floor(10000000 + Math.random() * 90000000)}`,
                particulars: newEntryParticulars.trim() || (newEntryType === 'CREDIT' ? 'Profit Share Credited' : 'Operator Withdrawal'),
                type: newEntryType,
                method: newEntryMethod,
                amount: parsed,
                status: newEntryStatus,
              };

              const nextState: SiteSettingsState = {
                ...draftSettings,
                profitEntries: [...entries, entry],
              };
              setDraftSettings(nextState);
              setNewEntryAmount('');
              await persistSettings(nextState, `Added ${newEntryType} entry of ₹${parsed.toLocaleString('en-IN')}`);
            };

            const handleDeleteEntry = async (id: string) => {
              const nextState: SiteSettingsState = {
                ...draftSettings,
                profitEntries: entries.filter((item) => item.id !== id),
              };
              setDraftSettings(nextState);
              await persistSettings(nextState, `Removed profit statement entry ${id}`);
            };

            const handleToggleProfitStatement = async () => {
              const nextState: SiteSettingsState = {
                ...draftSettings,
                profitTransferEnabled: !draftSettings.profitTransferEnabled,
              };
              setDraftSettings(nextState);
              await persistSettings(
                nextState,
                nextState.profitTransferEnabled
                  ? 'Enabled Profit Credit & Withdrawal Statement on User Portal'
                  : 'Hid Profit Credit & Withdrawal Statement (No Profit Transferred)'
              );
            };

            return (
              <div className="flex flex-col gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Profit Credit &amp; Withdrawal Controls</h2>
                      <p className="text-xs text-slate-500">
                        Control whether profit credits and withdrawals are visible on the Payment Info tab and manage statement entries.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleProfitStatement}
                      disabled={isSaving}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0 ${
                        draftSettings.profitTransferEnabled
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>
                        {draftSettings.profitTransferEnabled
                          ? 'Statement Visible (ON)'
                          : 'No Profit Transferred (OFF)'}
                      </span>
                    </button>
                  </div>

                  {/* Summary Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold uppercase text-emerald-800">Total Credited</span>
                      <span className="text-lg font-black font-mono text-emerald-950">
                        ₹{totalCredited.toLocaleString('en-IN')}.00
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold uppercase text-rose-800">Total Withdrawn</span>
                      <span className="text-lg font-black font-mono text-rose-950">
                        ₹{totalWithdrawn.toLocaleString('en-IN')}.00
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold uppercase text-slate-500">Available Balance</span>
                      <span className="text-lg font-black font-mono text-slate-900">
                        ₹{netBalance.toLocaleString('en-IN')}.00
                      </span>
                    </div>
                  </div>

                  {/* Add New Entry Form */}
                  <form onSubmit={handleAddEntry} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-3 text-xs">
                    <span className="font-bold text-slate-800">Add Credit / Withdrawal Entry</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <select
                        value={newEntryType}
                        onChange={(e) => setNewEntryType(e.target.value as 'CREDIT' | 'WITHDRAWAL')}
                        className="p-2.5 rounded-lg border border-slate-300 bg-white font-semibold"
                      >
                        <option value="CREDIT">Credit (+ Profit to User)</option>
                        <option value="WITHDRAWAL">Withdrawal (- User Payout)</option>
                      </select>
                      <input
                        type="number"
                        min="1"
                        required
                        value={newEntryAmount}
                        onChange={(e) => setNewEntryAmount(e.target.value)}
                        placeholder="Amount (INR)"
                        className="p-2.5 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                      <input
                        type="text"
                        value={newEntryDate}
                        onChange={(e) => setNewEntryDate(e.target.value)}
                        placeholder="Date (e.g. 17 Dec 2026)"
                        className="p-2.5 rounded-lg border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        value={newEntryParticulars}
                        onChange={(e) => setNewEntryParticulars(e.target.value)}
                        placeholder="Particulars / Description"
                        className="p-2.5 rounded-lg border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        value={newEntryMethod}
                        onChange={(e) => setNewEntryMethod(e.target.value)}
                        placeholder="Method (e.g. NEFT • SBI Bangaon)"
                        className="p-2.5 rounded-lg border border-slate-300 bg-white"
                      />
                      <select
                        value={newEntryStatus}
                        onChange={(e) => setNewEntryStatus(e.target.value as 'Settled' | 'Processing')}
                        className="p-2.5 rounded-lg border border-slate-300 bg-white font-semibold"
                      >
                        <option value="Settled">Settled</option>
                        <option value="Processing">Processing</option>
                      </select>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="px-4 py-2 rounded-lg bg-[#2271b1] hover:bg-[#135e96] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Entry</span>
                      </button>
                    </div>
                  </form>

                  {/* Entries List */}
                  {entries.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                      No credit or withdrawal entries added yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">Date</th>
                            <th className="py-2.5 px-3">Ref / UTR</th>
                            <th className="py-2.5 px-3">Particulars</th>
                            <th className="py-2.5 px-3">Type</th>
                            <th className="py-2.5 px-3 text-right">Amount</th>
                            <th className="py-2.5 px-3 text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {entries.map((item) => (
                            <tr key={item.id}>
                              <td className="py-2.5 px-3 font-mono text-slate-700">{item.date}</td>
                              <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">{item.txnId}</td>
                              <td className="py-2.5 px-3 font-semibold text-slate-900">{item.particulars}</td>
                              <td className="py-2.5 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    item.type === 'CREDIT'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {item.type}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                                {item.type === 'CREDIT' ? '+' : '-'} ₹{item.amount.toLocaleString('en-IN')}.00
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteEntry(item.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Delete entry"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Refund Amount & Status Control (Multiple Refunds) */}
                {(() => {
                  const existingRefunds: RefundItem[] =
                    refundDraft.refunds && refundDraft.refunds.length > 0
                      ? refundDraft.refunds
                      : refundDraft.refundAmount > 0
                      ? [
                          {
                            id: 'REF-LEGACY-1',
                            amount: refundDraft.refundAmount,
                            status: refundDraft.refundStatus,
                            reference: refundDraft.refundReference,
                            note: refundDraft.refundNote,
                            date: new Date().toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            }),
                          },
                        ]
                      : [];

                  const totalRefundSum = existingRefunds.reduce((sum, r) => sum + r.amount, 0);

                  const handleAddRefund = async (e: React.FormEvent) => {
                    e.preventDefault();
                    const parsedAmount = Number(refundAmountInput) || 0;
                    if (parsedAmount <= 0) return;

                    const newItem: RefundItem = {
                      id: `REF-${Date.now()}`,
                      amount: parsedAmount,
                      status: refundDraft.refundStatus,
                      reference:
                        refundDraft.refundReference.trim() ||
                        `REF-IL-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                      note: refundDraft.refundNote.trim() || 'Refund disbursement to registered SBI Bank Account.',
                      date: new Date().toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      }),
                    };

                    const nextRefunds = [newItem, ...existingRefunds];
                    const nextRefund: RefundConfig = {
                      ...refundDraft,
                      refundAmount: parsedAmount,
                      refunds: nextRefunds,
                    };
                    setRefundDraft(nextRefund);
                    setRefundAmountInput('');
                    const nextState = { ...draftSettings, refundConfig: nextRefund };
                    setDraftSettings(nextState);
                    await persistSettings(
                      nextState,
                      `Added Refund: ₹${parsedAmount.toLocaleString('en-IN')} (${newItem.status})`
                    );
                  };

                  const handleUpdateRefundStatus = async (
                    id: string,
                    status: 'Initiated' | 'Processing' | 'Credit'
                  ) => {
                    const nextRefunds = existingRefunds.map((r) => (r.id === id ? { ...r, status } : r));
                    const nextRefund: RefundConfig = {
                      ...refundDraft,
                      refunds: nextRefunds,
                    };
                    setRefundDraft(nextRefund);
                    const nextState = { ...draftSettings, refundConfig: nextRefund };
                    setDraftSettings(nextState);
                    await persistSettings(nextState, `Updated refund ${id} status to ${status}`);
                  };

                  const handleDeleteRefund = async (id: string) => {
                    const nextRefunds = existingRefunds.filter((r) => r.id !== id);
                    const nextRefund: RefundConfig = {
                      ...refundDraft,
                      refundAmount: nextRefunds[0]?.amount || 0,
                      refunds: nextRefunds,
                    };
                    setRefundDraft(nextRefund);
                    const nextState = { ...draftSettings, refundConfig: nextRefund };
                    setDraftSettings(nextState);
                    await persistSettings(nextState, `Deleted refund entry ${id}`);
                  };

                  return (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <h2 className="text-lg font-bold text-slate-900">Refund Amount &amp; Status Control</h2>
                          <p className="text-xs text-slate-500">
                            Add multiple operator refunds and manage each status (Initiated, Processing, Credit) shown on Payment Info.
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 font-mono text-xs font-bold border border-slate-200">
                            Total: ₹{totalRefundSum.toLocaleString('en-IN')}.00 ({existingRefunds.length})
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextRefund: RefundConfig = {
                                ...refundDraft,
                                refunds: existingRefunds,
                                refundEnabled: !refundDraft.refundEnabled,
                              };
                              setRefundDraft(nextRefund);
                              const nextState = { ...draftSettings, refundConfig: nextRefund };
                              setDraftSettings(nextState);
                              await persistSettings(
                                nextState,
                                nextRefund.refundEnabled
                                  ? 'Enabled Refund Card on Payment Info'
                                  : 'Disabled Refund Card on Payment Info'
                              );
                            }}
                            disabled={isSaving}
                            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0 ${
                              refundDraft.refundEnabled
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>{refundDraft.refundEnabled ? 'Refund Visible (ON)' : 'Refund Hidden (OFF)'}</span>
                          </button>
                        </div>
                      </div>

                      <form
                        onSubmit={handleAddRefund}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
                      >
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold uppercase text-slate-500">Refund Amount (INR ₹)</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            placeholder="Enter amount (e.g. 25000)"
                            value={refundAmountInput}
                            onChange={(e) => {
                              const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
                              setRefundAmountInput(digitsOnly);
                            }}
                            className="p-2.5 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold uppercase text-slate-500">Refund Status</label>
                          <select
                            value={refundDraft.refundStatus}
                            onChange={(e) =>
                              setRefundDraft((prev) => ({
                                ...prev,
                                refundStatus: e.target.value as 'Initiated' | 'Processing' | 'Credit',
                              }))
                            }
                            className="p-2.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 cursor-pointer"
                          >
                            <option value="Initiated">Initiated</option>
                            <option value="Processing">Processing</option>
                            <option value="Credit">Credit</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold uppercase text-slate-500">Reference ID</label>
                          <input
                            type="text"
                            value={refundDraft.refundReference}
                            onChange={(e) =>
                              setRefundDraft((prev) => ({ ...prev, refundReference: e.target.value }))
                            }
                            className="p-2.5 rounded-lg border border-slate-300 bg-white font-mono text-slate-800"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold uppercase text-slate-500">Remark / Note</label>
                          <input
                            type="text"
                            value={refundDraft.refundNote}
                            onChange={(e) =>
                              setRefundDraft((prev) => ({ ...prev, refundNote: e.target.value }))
                            }
                            className="p-2.5 rounded-lg border border-slate-300 bg-white text-slate-800"
                          />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-4 flex justify-end pt-1">
                          <button
                            type="submit"
                            disabled={isSaving}
                            className="px-5 py-2 rounded-xl bg-[#2271b1] hover:bg-[#135e96] text-white font-bold text-xs cursor-pointer flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Refund</span>
                          </button>
                        </div>
                      </form>

                      {existingRefunds.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
                          No refunds added yet. Use the form above to add one or more refunds.
                        </div>
                      ) : (
                        <div className="overflow-x-auto border border-slate-200 rounded-xl">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                              <tr>
                                <th className="py-2.5 px-3">Date</th>
                                <th className="py-2.5 px-3">Reference ID</th>
                                <th className="py-2.5 px-3">Remark / Note</th>
                                <th className="py-2.5 px-3 text-right">Amount</th>
                                <th className="py-2.5 px-3">Status</th>
                                <th className="py-2.5 px-3 text-center">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {existingRefunds.map((item) => (
                                <tr key={item.id}>
                                  <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                                    {item.date}
                                  </td>
                                  <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                                    {item.reference}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-600">{item.note}</td>
                                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                                    ₹{item.amount.toLocaleString('en-IN')}.00
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <select
                                      value={item.status}
                                      onChange={(e) =>
                                        handleUpdateRefundStatus(
                                          item.id,
                                          e.target.value as 'Initiated' | 'Processing' | 'Credit'
                                        )
                                      }
                                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 text-[11px] cursor-pointer"
                                    >
                                      <option value="Initiated">Initiated</option>
                                      <option value="Processing">Processing</option>
                                      <option value="Credit">Credit</option>
                                    </select>
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteRefund(item.id)}
                                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                      title="Delete refund"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {/* 4. LIVE CHAT & ANONYMOUS AGENT PERSONAS */}
          {activeSection === 'livechat' && (() => {
            const activeSession = chatSessions.find((s) => s.id === selectedChatId) || chatSessions[0] || null;
            const currentAgent = chatAgents.find((a) => a.id === activeAgentId) || chatAgents[0];

            const handleCreateAgent = (e: React.FormEvent) => {
              e.preventDefault();
              const name = newAgentName.trim();
              if (!name) return;
              const created: ChatAgent = {
                id: `agent-${Date.now()}`,
                displayName: name,
                roleTitle: newAgentRole.trim() || 'Support Desk',
                createdAt: new Date().toLocaleDateString('en-IN'),
              };
              const nextAgents = [...chatAgents, created];
              saveChatAgents(nextAgents);
              setChatAgents(nextAgents);
              setActiveAgentId(created.id);
              setNewAgentName('');
              appendLog(`Created chat agent persona: ${created.displayName}`);

              if (adminToken && adminToken !== 'offline_admin_session') {
                void fetch('/api/chat/agents', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${adminToken}`,
                  },
                  body: JSON.stringify(created),
                }).catch(() => {});
              }
            };

            const handleDeleteAgent = (id: string) => {
              if (chatAgents.length <= 1) return;
              const nextAgents = chatAgents.filter((a) => a.id !== id);
              saveChatAgents(nextAgents);
              setChatAgents(nextAgents);
              if (activeAgentId === id && nextAgents[0]) {
                setActiveAgentId(nextAgents[0].id);
              }
              appendLog(`Removed chat agent persona (${id})`);

              if (adminToken && adminToken !== 'offline_admin_session') {
                void fetch(`/api/chat/agents/${id}`, {
                  method: 'DELETE',
                  headers: { Authorization: `Bearer ${adminToken}` },
                }).catch(() => {});
              }
            };

            const handleAdminSendReply = (e: React.FormEvent) => {
              e.preventDefault();
              if (!activeSession || !currentAgent) return;
              const text = adminChatReply.trim();
              if (!text) return;

              const now = new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              });

              const replyMsg = {
                id: `MSG-${Date.now()}`,
                senderType: 'agent' as const,
                senderName: currentAgent.displayName,
                senderRole: currentAgent.roleTitle,
                text,
                timestamp: now,
              };

              const updated = chatSessions.map((s) => {
                if (s.id !== activeSession.id) return s;
                return {
                  ...s,
                  status: 'Active' as const,
                  assignedAgentId: currentAgent.id,
                  updatedAt: now,
                  messages: [...s.messages, replyMsg],
                };
              });

              saveChatSessions(updated);
              setChatSessions(updated);
              setAdminChatReply('');
              appendLog(`Replied to ${activeSession.id} as "${currentAgent.displayName}"`);

              void fetch(`/api/chat/sessions/${activeSession.id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  message: replyMsg,
                  status: 'Active',
                  assignedAgentId: currentAgent.id,
                }),
              }).catch(() => {});
            };

            const handleChatStatus = (id: string, status: ChatSession['status']) => {
              const updated = chatSessions.map((s) => (s.id === id ? { ...s, status } : s));
              saveChatSessions(updated);
              setChatSessions(updated);
              appendLog(`Set chat ${id} status to ${status}`);

              if (adminToken && adminToken !== 'offline_admin_session') {
                void fetch(`/api/chat/sessions/${id}`, {
                  method: 'PATCH',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${adminToken}`,
                  },
                  body: JSON.stringify({ status }),
                }).catch(() => {});
              }
            };

            const handleDeleteChat = (id: string) => {
              const updated = chatSessions.filter((s) => s.id !== id);
              saveChatSessions(updated);
              setChatSessions(updated);
              if (selectedChatId === id) {
                setSelectedChatId(updated[0]?.id || null);
              }
              appendLog(`Deleted chat session ${id}`);

              if (adminToken && adminToken !== 'offline_admin_session') {
                void fetch(`/api/chat/sessions/${id}`, {
                  method: 'DELETE',
                  headers: { Authorization: `Bearer ${adminToken}` },
                }).catch(() => {});
              }
            };

            const handleClearAllChats = () => {
              if (chatSessions.length === 0) return;
              saveChatSessions([]);
              setChatSessions([]);
              setSelectedChatId(null);
              appendLog('Cleared all user chat history');

              if (adminToken && adminToken !== 'offline_admin_session') {
                void fetch('/api/chat/sessions', {
                  method: 'DELETE',
                  headers: { Authorization: `Bearer ${adminToken}` },
                }).catch(() => {});
              }
            };

            const handleToggleLiveChat = async () => {
              const nextState: SiteSettingsState = {
                ...draftSettings,
                liveChatEnabled: !draftSettings.liveChatEnabled,
              };
              setDraftSettings(nextState);
              await persistSettings(
                nextState,
                nextState.liveChatEnabled ? 'Enabled Live Chat on User Portal' : 'Paused Live Chat on User Portal'
              );
            };

            return (
              <div className="flex flex-col gap-5">
                {/* Live Chat Master Toggle Bar */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="font-bold text-slate-900 block text-sm">
                      User Portal Live Chat Status
                    </span>
                    <span className="text-slate-500">
                      Turn Live Chat ON so operators can select a problem and start chatting from Profile Security → Contact.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleLiveChat}
                    disabled={isSaving}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0 ${
                      draftSettings.liveChatEnabled
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-white'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{draftSettings.liveChatEnabled ? 'Live Chat: ON' : 'Live Chat: PAUSED (Click to Enable)'}</span>
                  </button>
                </div>
                {/* Separate Chat Users / Agent Personas Manager */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Separate Chat Users (Agent Personas)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Create alias support agents and reply using their name so the admin&apos;s real identity is never exposed.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold self-start sm:self-auto">
                      {chatAgents.length} Active Personas
                    </span>
                  </div>

                  {/* Agent Chips */}
                  <div className="flex flex-wrap gap-2">
                    {chatAgents.map((agent) => (
                      <div
                        key={agent.id}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${
                          activeAgentId === agent.id
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveAgentId(agent.id)}
                          className="flex items-center gap-1.5 font-bold cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{agent.displayName}</span>
                          <span className="font-normal opacity-75">({agent.roleTitle})</span>
                        </button>
                        {chatAgents.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAgent(agent.id)}
                            className="ml-1 opacity-60 hover:opacity-100 hover:text-rose-400 cursor-pointer"
                            title="Delete agent persona"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Create New Chat User Form */}
                  <form onSubmit={handleCreateAgent} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
                    <input
                      type="text"
                      required
                      value={newAgentName}
                      onChange={(e) => setNewAgentName(e.target.value)}
                      placeholder="New Agent Alias (e.g. Agent Kabir)"
                      className="p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={newAgentRole}
                      onChange={(e) => setNewAgentRole(e.target.value)}
                      placeholder="Department / Role (e.g. Excise Desk)"
                      className="p-2.5 rounded-lg border border-slate-300 bg-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-lg bg-[#2271b1] hover:bg-[#135e96] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Chat User</span>
                    </button>
                  </form>
                </div>

                {/* Two-Column Live Chat Console */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-3 min-h-[420px]">
                  {/* Left: Sessions List */}
                  <div className="border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
                    <div className="p-3.5 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700 flex items-center justify-between gap-2">
                      <span>User Support Chats ({chatSessions.length})</span>
                      {chatSessions.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllChats}
                          className="text-[11px] font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear History</span>
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-slate-100 overflow-y-auto max-h-[380px]">
                      {chatSessions.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          No user chats started yet. When an operator starts a chat from Profile Security → Contact, it will appear here.
                        </div>
                      ) : (
                        chatSessions.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSelectedChatId(s.id)}
                            className={`w-full p-3.5 text-left transition-colors cursor-pointer flex flex-col gap-1 ${
                              activeSession?.id === s.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-bold text-[11px] text-slate-900">{s.id}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  s.status === 'Active'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : s.status === 'Open'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {s.status}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-slate-800 truncate">{s.problemCategory}</span>
                            <span className="text-[11px] text-slate-500 truncate">
                              {s.messages[s.messages.length - 1]?.text || 'No messages'}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Right: Active Chat Conversation */}
                  <div className="lg:col-span-2 flex flex-col">
                    {!activeSession ? (
                      <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-400">
                        Select a chat session on the left to view and reply.
                      </div>
                    ) : (
                      <>
                        <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs">
                            <span className="font-bold text-slate-900">{activeSession.operatorName}</span>
                            <span className="text-slate-400 mx-1.5">•</span>
                            <span className="text-emerald-700 font-semibold">{activeSession.problemCategory}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-slate-500 font-medium">Chatting as:</span>
                            <select
                              value={activeAgentId}
                              onChange={(e) => setActiveAgentId(e.target.value)}
                              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 text-xs cursor-pointer"
                            >
                              {chatAgents.map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.displayName} ({a.roleTitle})
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                handleChatStatus(
                                  activeSession.id,
                                  activeSession.status === 'Closed' ? 'Active' : 'Closed'
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg font-bold text-xs border cursor-pointer transition-colors ${
                                activeSession.status === 'Closed'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                              }`}
                            >
                              {activeSession.status === 'Closed' ? 'Reopen Chat' : 'Close Chat'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteChat(activeSession.id)}
                              className="px-2.5 py-1 rounded-lg font-bold text-xs bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer flex items-center gap-1"
                              title="Delete this chat history"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex-1 p-4 bg-slate-50/40 overflow-y-auto max-h-[300px] flex flex-col gap-3">
                          {activeSession.messages.map((msg) => {
                            const isAgent = msg.senderType === 'agent';
                            return (
                              <div
                                key={msg.id}
                                className={`flex flex-col max-w-[80%] ${
                                  isAgent ? 'self-end items-end' : 'self-start items-start'
                                }`}
                              >
                                <span className="text-[10px] font-bold text-slate-500 mb-0.5 px-1">
                                  {msg.senderName} {msg.senderRole ? `(${msg.senderRole})` : ''} • {msg.timestamp}
                                </span>
                                <div
                                  className={`px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                                    isAgent
                                      ? 'bg-[#2271b1] text-white rounded-tr-xs'
                                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs'
                                  }`}
                                >
                                  {msg.text}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <form
                          onSubmit={handleAdminSendReply}
                          className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={adminChatReply}
                            onChange={(e) => setAdminChatReply(e.target.value)}
                            placeholder={`Reply as ${currentAgent?.displayName || 'Support Agent'}...`}
                            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#2271b1]"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-xl bg-[#2271b1] hover:bg-[#135e96] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Send Reply</span>
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 5. USERS & OPERATORS */}
          {activeSection === 'users' && (() => {
            const currentVerified = draftSettings.ownerProfile || DEFAULT_OWNER_PROFILE;
            const pendingReq = draftSettings.profileUpdateRequest;
            const fieldLabels: Array<{ key: keyof OwnerProfileData; label: string }> = [
              { key: 'name', label: 'Name' },
              { key: 'address', label: 'Address' },
              { key: 'pinCode', label: 'Pin Code' },
              { key: 'email', label: 'Email' },
              { key: 'phone', label: 'Phone Number' },
              { key: 'nominee', label: 'Nominee' },
              { key: 'nomineeRelation', label: 'Relationship of Nominee' },
            ];

            const handleApproveProfileUpdate = async () => {
              if (!pendingReq) return;
              const nextState: SiteSettingsState = {
                ...draftSettings,
                ownerProfile: pendingReq.proposedValues,
                profileUpdateRequest: {
                  ...pendingReq,
                  status: 'Verified',
                  adminRemark: discrepancyRemark.trim() || 'All updated details verified by Admin.',
                },
              };
              setDraftSettings(nextState);
              setAdminProfileDraft(pendingReq.proposedValues);
              setDiscrepancyRemark('');
              await persistSettings(nextState, 'Verified and applied operator profile update');
            };

            const handleFlagDiscrepancy = async () => {
              if (!pendingReq) return;
              const nextState: SiteSettingsState = {
                ...draftSettings,
                profileUpdateRequest: {
                  ...pendingReq,
                  status: 'Discrepancy Flagged',
                  adminRemark:
                    discrepancyRemark.trim() ||
                    'Discrepancy detected between submitted details and official KYC records.',
                },
              };
              setDraftSettings(nextState);
              setDiscrepancyRemark('');
              await persistSettings(nextState, 'Flagged discrepancy on operator profile edit');
            };

            const handleAdminDirectProfileSave = async (e: React.FormEvent) => {
              e.preventDefault();
              const nextState: SiteSettingsState = {
                ...draftSettings,
                ownerProfile: adminProfileDraft,
              };
              setDraftSettings(nextState);
              await persistSettings(nextState, 'Admin directly updated verified owner details');
            };

            return (
              <div className="flex flex-col gap-5">
                {/* Profile Verification & Discrepancy Review */}
                {pendingReq && (
                  <div className="bg-white rounded-xl border-2 border-amber-300 p-6 shadow-2xs flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">
                          Operator Profile Edit — Verification &amp; Discrepancy Check
                        </h2>
                        <p className="text-xs text-slate-500">
                          Submitted at {pendingReq.submittedAt} &bull; Status:{' '}
                          <strong className="text-slate-800">{pendingReq.status}</strong>
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold self-start sm:self-auto ${
                          pendingReq.status === 'Verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : pendingReq.status === 'Discrepancy Flagged'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {pendingReq.status}
                      </span>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">Field</th>
                            <th className="py-2.5 px-3">Current Verified</th>
                            <th className="py-2.5 px-3">User Submitted</th>
                            <th className="py-2.5 px-3">Match / Discrepancy</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {fieldLabels.map(({ key, label }) => {
                            const prevVal = currentVerified[key];
                            const nextVal = pendingReq.proposedValues[key];
                            const isChanged = prevVal !== nextVal;
                            return (
                              <tr key={key} className={isChanged ? 'bg-amber-50/50' : ''}>
                                <td className="py-2.5 px-3 font-bold text-slate-700">{label}</td>
                                <td className="py-2.5 px-3 text-slate-600">{prevVal}</td>
                                <td className="py-2.5 px-3 font-semibold text-slate-900">{nextVal}</td>
                                <td className="py-2.5 px-3">
                                  {isChanged ? (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                                      Changed / Review
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px]">
                                      Matched
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                      <input
                        type="text"
                        value={discrepancyRemark}
                        onChange={(e) => setDiscrepancyRemark(e.target.value)}
                        placeholder="Optional verification remark or discrepancy reason..."
                        className="flex-1 p-2.5 rounded-xl border border-slate-300 text-xs"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handleApproveProfileUpdate}
                          disabled={isSaving}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                        >
                          Verify &amp; Update
                        </button>
                        <button
                          type="button"
                          onClick={handleFlagDiscrepancy}
                          disabled={isSaving}
                          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
                        >
                          Flag Discrepancy
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Direct Admin Owner Details Editor */}
                <form
                  onSubmit={handleAdminDirectProfileSave}
                  className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-4"
                >
                  <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-base font-bold text-slate-900">
                      Admin Owner Details Editor (Direct Update)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Directly update verified operator details displayed on Profile Security.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    {fieldLabels.map(({ key, label }) => (
                      <div key={key} className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase text-slate-500">{label}</label>
                        <input
                          type="text"
                          value={adminProfileDraft[key]}
                          onChange={(e) =>
                            setAdminProfileDraft((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                          className="p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-4 py-2 rounded-xl bg-[#2271b1] hover:bg-[#135e96] text-white font-bold text-xs cursor-pointer"
                    >
                      Save Verified Details
                    </button>
                  </div>
                </form>

                {/* Registered Operators Table */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-4">
                  <div className="border-b border-slate-100 pb-4">
                    <h2 className="text-lg font-bold text-slate-900">Registered Operators</h2>
                    <p className="text-xs text-slate-500">
                      Accounts authorized to access the Indus Operator Portal.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                          <th className="py-2.5 px-3">Name</th>
                          <th className="py-2.5 px-3">Username / Node ID</th>
                          <th className="py-2.5 px-3">Phone</th>
                          <th className="py-2.5 px-3">CKYC</th>
                          <th className="py-2.5 px-3">Active Tier</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {usersList.map((u) => (
                          <tr key={u._id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-3 font-bold text-slate-900">{u.name}</td>
                            <td className="py-3 px-3 font-mono text-slate-700">{u.operatorNodeId || u.username}</td>
                            <td className="py-3 px-3 font-mono text-slate-600">{u.phone || '—'}</td>
                            <td className="py-3 px-3 font-mono text-slate-600">{u.ckyc || '—'}</td>
                            <td className="py-3 px-3">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold uppercase text-[10px]">
                                {u.activeTier || 'tier2'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 4. COMPLAINTS & SUPPORT TICKETS */}
          {activeSection === 'tickets' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-4">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">Operator Complaints &amp; Reports</h2>
                <p className="text-xs text-slate-500">
                  Manage reports submitted by operators from the Profile Security Contact desk.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {t.id}
                        </span>
                        <span className="font-bold text-slate-900">{t.subject}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">
                          {t.category}
                        </span>
                      </div>
                      <p className="text-slate-600">{t.message}</p>
                      <span className="text-[11px] text-slate-400">
                        {t.operator} &bull; {t.createdAt}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={t.status}
                        onChange={(e) =>
                          handleTicketStatusChange(t.id, e.target.value as AdminTicket['status'])
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 cursor-pointer"
                      >
                        <option value="Open">Open</option>
                        <option value="In Review">In Review</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. PORTAL SETTINGS */}
          {activeSection === 'settings' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">General Portal Settings</h2>
                <p className="text-xs text-slate-500">
                  Control site-wide announcements and portal communication features.
                </p>
              </div>

              <div className="flex flex-col gap-4 text-xs">
                <label className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(draftSettings.importantTickerEnabled)}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        importantTickerEnabled: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#2271b1]"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Show Important Announcement Ticker</span>
                    <span className="text-slate-500">
                      Displays the scrolling Important Announcement ticker bar (email reminder, West Bengal ledger &amp; View Milestone) below the header.
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftSettings.announcementEnabled}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        announcementEnabled: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#2271b1]"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Show Global Announcement Banner</span>
                    <span className="text-slate-500">
                      Displays a dismissible announcement bar at the top of the Operator Portal.
                    </span>
                  </div>
                </label>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-700">Announcement Text</label>
                  <input
                    type="text"
                    value={draftSettings.announcementText}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, announcementText: e.target.value }))
                    }
                    className="p-2.5 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>

                <label className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftSettings.liveChatEnabled}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, liveChatEnabled: e.target.checked }))
                    }
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Enable Live Chat Box Status</span>
                    <span className="text-slate-500">
                      Updates the Profile Security Contact desk badge from "Enabling Soon" to "Live".
                    </span>
                  </div>
                </label>

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => persistSettings(draftSettings, 'Updated General Portal Settings')}
                    className="px-5 py-2.5 rounded-xl bg-[#2271b1] hover:bg-[#135e96] text-white font-bold text-xs cursor-pointer flex items-center gap-2"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>

              {/* Tier Upgrade / Downgrade Request Control */}
              {(() => {
                const tierCfg = draftSettings.tierChangeConfig || DEFAULT_TIER_CHANGE_CONFIG;
                const req = tierCfg.tierRequest;
                return (
                  <div className="mt-4 pt-5 border-t border-slate-200 flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          Tier Upgrade / Downgrade Request Control
                        </h3>
                        <p className="text-xs text-slate-500">
                          Control whether operators can submit a Tier Upgrade / Downgrade request on the Upgrade Tier tab.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={async () => {
                          const nextTierCfg = {
                            ...tierCfg,
                            allowTierChangeRequest: !tierCfg.allowTierChangeRequest,
                          };
                          const nextState = { ...draftSettings, tierChangeConfig: nextTierCfg };
                          setDraftSettings(nextState);
                          await persistSettings(
                            nextState,
                            nextTierCfg.allowTierChangeRequest
                              ? 'Enabled Tier Change Request Button'
                              : 'Disabled Tier Change Request Button'
                          );
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0 ${
                          tierCfg.allowTierChangeRequest
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>
                          {tierCfg.allowTierChangeRequest ? 'Request Button: ON' : 'Request Button: OFF'}
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-col gap-1.5 text-xs">
                      <label className="font-bold text-slate-700">Tier Lock Notice Message</label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={tierCfg.tierLockMessage}
                          onChange={(e) =>
                            setDraftSettings((prev) => ({
                              ...prev,
                              tierChangeConfig: { ...tierCfg, tierLockMessage: e.target.value },
                            }))
                          }
                          className="flex-1 p-2.5 rounded-xl border border-slate-300 text-slate-900"
                        />
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => persistSettings(draftSettings, 'Updated Tier Lock Notice Message')}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shrink-0"
                        >
                          Save Notice
                        </button>
                      </div>
                    </div>

                    {req && (
                      <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex flex-col gap-3 text-xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-bold text-slate-900">
                            Submitted Tier Request: {req.requestedType} ({req.id})
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              req.status === 'Approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : req.status === 'Rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-200 text-amber-950'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <p className="text-slate-700">
                          <strong>Reason:</strong> {req.reason} <span className="text-slate-400">({req.submittedAt})</span>
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={tierAdminNote}
                            onChange={(e) => setTierAdminNote(e.target.value)}
                            placeholder="Optional admin decision note..."
                            className="flex-1 p-2 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const nextState = {
                                ...draftSettings,
                                tierChangeConfig: {
                                  ...tierCfg,
                                  tierRequest: {
                                    ...req,
                                    status: 'Approved' as const,
                                    adminNote: tierAdminNote.trim() || 'Request approved by Admin.',
                                  },
                                },
                              };
                              setDraftSettings(nextState);
                              setTierAdminNote('');
                              await persistSettings(nextState, `Approved tier request ${req.id}`);
                            }}
                            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextState = {
                                ...draftSettings,
                                tierChangeConfig: {
                                  ...tierCfg,
                                  tierRequest: {
                                    ...req,
                                    status: 'Rejected' as const,
                                    adminNote: tierAdminNote.trim() || 'Request declined by Admin.',
                                  },
                                },
                              };
                              setDraftSettings(nextState);
                              setTierAdminNote('');
                              await persistSettings(nextState, `Rejected tier request ${req.id}`);
                            }}
                            className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* 6. ACTIVITY LOG */}
          {activeSection === 'logs' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col gap-4">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">Admin Activity Log</h2>
                <p className="text-xs text-slate-500">Recent administrative actions in this session.</p>
              </div>
              <div className="divide-y divide-slate-100 text-xs">
                {auditLogs.map((log, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between gap-4">
                    <span className="font-semibold text-slate-800">{log.action}</span>
                    <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1.5 shrink-0">
                      <Clock className="w-3 h-3" />
                      {log.time} • {log.actor}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
