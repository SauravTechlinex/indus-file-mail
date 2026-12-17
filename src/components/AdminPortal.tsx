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
} from 'lucide-react';
import IndusLogo from './IndusLogo';

export interface SiteSettingsState {
  maintenanceMode: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
  maintenanceEta: string;
  announcementEnabled: boolean;
  announcementText: string;
  liveChatEnabled: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsState = {
  maintenanceMode: false,
  maintenanceTitle: 'Scheduled System & Treasury Maintenance',
  maintenanceMessage:
    'The Indus Limited Operator Portal is currently undergoing scheduled security upgrades and treasury ledger synchronization. Normal access will resume shortly.',
  maintenanceEta: 'Launching Very Soon',
  announcementEnabled: false,
  announcementText: 'All Tier 2 RSPD Protocol records and NOC certificates are now live.',
  liveChatEnabled: false,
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

type AdminSection = 'dashboard' | 'maintenance' | 'users' | 'tickets' | 'settings' | 'logs';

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

  // Activity Log
  const [auditLogs, setAuditLogs] = useState<Array<{ time: string; action: string; actor: string }>>([
    { time: 'System Boot', action: 'Admin Console initialized (/admin)', actor: 'System' },
  ]);

  useEffect(() => {
    setDraftSettings(siteSettings);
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
                    <span className="font-bold text-slate-900 block">Enable Site-Wide Maintenance Mode</span>
                    <span className="text-slate-500">
                      Visitors on all non-admin routes will see the maintenance page below.
                    </span>
                  </div>
                </label>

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

          {/* 3. USERS & OPERATORS */}
          {activeSection === 'users' && (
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
          )}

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
