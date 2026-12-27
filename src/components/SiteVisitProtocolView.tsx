import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Building2,
  Users,
  ClipboardCheck,
  IndianRupee,
  Cpu,
  GraduationCap,
  ShieldCheck,
  AlertTriangle,
  Clock,
  ChevronRight,
  CheckCircle2,
  FileBadge,
} from 'lucide-react';

interface SiteVisitProtocolViewProps {
  onBack: () => void;
}

const PROTOCOL_STEPS = [
  {
    step: 1,
    title: 'Site Visit',
    icon: Building2,
    description:
      'Once site work reaches 95% completion, Indus Limited officials will call the site owner and conduct a physical walkthrough of the project site or factory.',
  },
  {
    step: 2,
    title: 'Office Meeting',
    icon: Users,
    description:
      'A formal executive & operations meeting will be held at the Indus Limited office with all agreement holders to align on pre-launch readiness.',
  },
  {
    step: 3,
    title: 'Understanding Your Work',
    icon: ClipboardCheck,
    description:
      'Detailed briefing on your operational role, daily supervision workflows, compliance checks, and coordination with Indus corporate teams.',
  },
  {
    step: 4,
    title: 'Company Payment Briefing (As Per Agreement)',
    icon: IndianRupee,
    description:
      'Transparent explanation of how much Indus Limited will pay the user according to the signed agreement, including profit-share ratios and payout schedules.',
  },
  {
    step: 5,
    title: 'Creating a Central System',
    icon: Cpu,
    description:
      'Deployment and configuration of the centralized ERP, POS, inventory, and treasury reporting system connecting the venue to Indus headquarters.',
  },
  {
    step: 6,
    title: 'Office System Training',
    icon: GraduationCap,
    description:
      'Hands-on office system training covering software dashboards, daily ledger reconciliation, statutory compliance, and escalation workflows.',
  },
];

export default function SiteVisitProtocolView({ onBack }: SiteVisitProtocolViewProps) {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  return (
    <div className="flex flex-col gap-6 pb-16 animate-in fade-in duration-500 w-full min-w-0">
      {/* Top Breadcrumb & Back Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#007a3e] text-white text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-sm shrink-0"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Profile Security</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <span>Profile Security</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-700 font-bold">95% Site Visit Protocol</span>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          Triggered at 95% Completion (Current: 85%)
        </span>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white p-6 sm:p-9 border border-slate-800 shadow-2xl">
        <div className="relative z-10 flex flex-col gap-3 max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider w-fit">
            <CheckCircle2 className="w-3.5 h-3.5" />
            95% Completion Onboarding &amp; Site Visit Protocol
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            What Happens When Site Work Reaches 95% Complete
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            For all operators and partners who have signed the agreement, the following 6-step official protocol is executed by Indus Limited once physical site or factory work reaches 95% completion.
          </p>
        </div>
      </div>

      {/* 6-Step Protocol Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PROTOCOL_STEPS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 shadow-xs flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#007a3e] border border-emerald-200 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white">
                  Step 0{item.step}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                {item.step}. {item.title}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Notice 1: Ownership & Free License Transfer Policy */}
      <div className="p-6 rounded-3xl bg-amber-50/80 border-2 border-amber-300/90 shadow-xs flex flex-col sm:flex-row items-start gap-4">
        <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center shrink-0">
          <FileBadge className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-200 text-amber-950">
              Official Ownership &amp; License Notice
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Indus Ownership &amp; Post-Agreement Free License Transfer
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            All of these plants and projects will be owned by <strong>Indus Limited</strong>, and all statutory licenses will remain in the name of <strong>Indus Limited</strong> until the user&apos;s agreement expires. After the agreement period expires, the company will transfer all licenses to the user&apos;s own name <strong>free of cost</strong>, because the user&apos;s capital contribution is very low compared to the company&apos;s investment.
          </p>
          <p className="text-xs sm:text-sm text-amber-950 font-medium leading-relaxed bg-amber-100/70 border border-amber-300/80 rounded-xl px-3.5 py-2.5 mt-1">
            <strong>Land &amp; Building Ownership:</strong> Land and building ownership will remain with <strong>Indus Limited</strong>; the payment for the land and building will have to be made by the user <strong>when the agreement ends</strong> (upon expiry of the agreement term).
          </p>
        </div>
      </div>

      {/* Notice 2: Delay Profit Benefit / Delay Fee Policy */}
      <div className="p-6 rounded-3xl bg-emerald-50/80 border-2 border-emerald-300/90 shadow-xs flex flex-col sm:flex-row items-start gap-4">
        <div className="w-11 h-11 rounded-2xl bg-[#007a3e] text-white flex items-center justify-center shrink-0 shadow-sm">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="flex flex-col gap-1.5 flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#007a3e] text-white">
              Delay Protection Notice
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-amber-700" />
              Status: Not Yet Started
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Profit Benefits &amp; Delay Fee Transfer Guarantee
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            If the plant or project is delayed beyond the scheduled time, and the time or completion percentage shown to the user is delayed from being finalized, then <strong>Indus Limited</strong> will start paying profit benefit or delay fee directly to the user as compensation for this delay.
          </p>
          <div className="mt-1 px-3.5 py-2 rounded-xl bg-white/80 border border-emerald-200/90 text-xs font-semibold text-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>
              <strong>Current Status:</strong> Profit Benefits &amp; Delay Fee Transfer has not yet started.
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
        <AlertTriangle className="w-4 h-4 text-slate-500 shrink-0" />
        <span>
          This protocol is binding under the Tier 2 RSPD Agreement. Questions can be raised via Profile Security → Contact &amp; Live Chat.
        </span>
      </div>
    </div>
  );
}
