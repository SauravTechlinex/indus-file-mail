import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, RefreshCw, Lock, Database, Server, Sparkles, ArrowLeft, Globe } from 'lucide-react';
import IndusLogo from './IndusLogo';
import { SiteSettingsState } from './AdminPortal';

interface MaintenanceViewProps {
  siteSettings: SiteSettingsState;
  countryName?: string | null;
  onBack?: () => void;
}

export default function MaintenanceView({ siteSettings, countryName, onBack }: MaintenanceViewProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col relative overflow-x-hidden">
      {/* Subtle Clean Background Pattern */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:40px_40px] opacity-70" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[300px] bg-gradient-to-b from-emerald-50/80 to-transparent blur-3xl" />
      </div>

      {/* Top Global Header Bar (No West Bengal / State Authority header) */}
      <header className="w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md text-slate-900 relative z-10 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <IndusLogo size="sm" />
            <div className="hidden sm:flex flex-col border-l border-slate-200 pl-3.5">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#007a3e]">
                Global Operator Network
              </span>
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#007a3e]" />
                {countryName ? `Region: ${countryName}` : 'Scheduled Maintenance'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800 shrink-0">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Maintenance In Progress</span>
            </div>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-[#007a3e] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change Country</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Center Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.08)] overflow-hidden"
        >
          {/* Top Accent Line */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#007a3e] via-emerald-500 to-teal-500" />

          <div className="p-6 sm:p-9 flex flex-col items-center text-center gap-6">
            {/* Orbital Sync Icon */}
            <div className="relative w-18 h-18 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-300/90"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-full border border-slate-200"
              />
              <div className="w-11 h-11 rounded-2xl bg-[#007a3e] text-white flex items-center justify-center shadow-md shadow-emerald-700/20 relative z-10">
                <RefreshCw className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />
              </div>
            </div>

            {/* Title & Message */}
            <div className="flex flex-col gap-2.5 max-w-lg">
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight">
                {siteSettings.maintenanceTitle}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {siteSettings.maintenanceMessage}
              </p>
            </div>

            {/* Launching Very Soon Announcement Box */}
            <div className="w-full rounded-2xl bg-emerald-50/70 border border-emerald-200/90 p-5 flex flex-col items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#007a3e] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Launching Very Soon</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                The portal will launch very soon.
              </p>
              <p className="text-xs text-slate-600 max-w-md leading-relaxed">
                Our engineering and treasury teams are actively completing scheduled upgrades. Normal operator access will be restored as soon as verification finishes.
              </p>
            </div>

            {/* System Integrity Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-left">
              {[
                {
                  icon: Database,
                  title: 'Ledger & Records',
                  status: 'Encrypted & Safe',
                  color: 'text-emerald-700',
                },
                {
                  icon: Server,
                  title: 'Treasury Gateway',
                  status: 'Synchronizing',
                  color: 'text-amber-700',
                },
                {
                  icon: Lock,
                  title: 'Operator Accounts',
                  status: 'Zero Impact',
                  color: 'text-emerald-700',
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * (idx + 1), duration: 0.35 }}
                    className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-slate-900">{item.title}</span>
                      <span className={`text-[10px] font-bold ${item.color}`}>{item.status}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Footer Note */}
            <div className="pt-4 border-t border-slate-100 w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-[#007a3e]" />
                Indus Limited • Official Operator Network
              </span>
              <span>Thank you for your patience</span>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
