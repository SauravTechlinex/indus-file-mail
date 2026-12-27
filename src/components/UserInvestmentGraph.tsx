import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Building2,
  User,
  Sparkles,
  CheckCircle2,
  ArrowUpDown,
  Info,
  Layers,
} from 'lucide-react';

interface PaymentRecord {
  id: string;
  shortLabel: string;
  title: string;
  date: string;
  txnId: string;
  amount: number;
  type: 'agreement' | 'extra';
  category: string;
}

const COMPANY_INVESTMENT = 70000000; // ₹7.00 Cr (7,00,00,000)

const USER_PAYMENTS: PaymentRecord[] = [
  {
    id: 'TXN-01',
    shortLabel: 'GST File',
    title: 'GST File Amount',
    date: '05 Jun 2025',
    txnId: 'UPI/515612309471/SBIN',
    amount: 5000,
    type: 'extra',
    category: 'Statutory Filing',
  },
  {
    id: 'TXN-02',
    shortLabel: 'FSSAI',
    title: 'FSSAI License Amount',
    date: '15 Jul 2025',
    txnId: 'NEFT/SBIN0000042/715202544910',
    amount: 17000,
    type: 'extra',
    category: 'License Fee',
  },
  {
    id: 'TXN-03',
    shortLabel: 'Court Case',
    title: 'Court Case Dismissal Amount',
    date: '23 Sep 2025',
    txnId: 'IMPS/526616054821/SBIN',
    amount: 15000,
    type: 'extra',
    category: 'Tribunal Closure',
  },
  {
    id: 'TXN-04',
    shortLabel: 'Agreement',
    title: 'Amount of Agreement (Tier 3 Base)',
    date: '28 Oct 2025',
    txnId: 'RTGS/SBIN0000042/102820251402',
    amount: 140000,
    type: 'agreement',
    category: 'Agreement Base',
  },
  {
    id: 'TXN-05',
    shortLabel: 'Allowance',
    title: 'Allowance Amount',
    date: '28 Nov 2025',
    txnId: 'UPI/533211507824/SBIN',
    amount: 5000,
    type: 'extra',
    category: 'Allowance',
  },
  {
    id: 'TXN-06',
    shortLabel: 'Bidding',
    title: 'Bidding Amount',
    date: '14 Jun 2026',
    txnId: 'NEFT/SBIN0000042/614202688319',
    amount: 13000,
    type: 'extra',
    category: 'Deposit',
  },
  {
    id: 'TXN-07',
    shortLabel: 'Court Agr.',
    title: 'Court Agreement Amount',
    date: '28 Jun 2026',
    txnId: 'UPI/617940281533/SBIN',
    amount: 11500,
    type: 'extra',
    category: 'Legal Fee',
  },
  {
    id: 'TXN-08',
    shortLabel: '1.5Cr Proc.',
    title: 'Special Request Processing Fee (1.5 Cr Valuation)',
    date: '18 Sep 2026',
    txnId: 'RTGS/SBIN0000042/918202677301',
    amount: 50000,
    type: 'extra',
    category: 'Special Protocol',
  },
  {
    id: 'TXN-09',
    shortLabel: 'T2 Advance',
    title: 'Tier 2 Upgrade — Part 1: Advance',
    date: '21 Oct 2026',
    txnId: 'UPI/629841059284/YESB',
    amount: 17000,
    type: 'agreement',
    category: 'Tier 2 Upgrade',
  },
  {
    id: 'TXN-10',
    shortLabel: 'T2 Final',
    title: 'Tier 2 Upgrade — Part 2: Final Settlement',
    date: '02 Nov 2026',
    txnId: 'NEFT/SBIN0000042/849201948102',
    amount: 100000,
    type: 'agreement',
    category: 'Tier 2 Upgrade',
  },
];

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val);

const formatCompactINR = (val: number) => {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
  return `₹${val}`;
};

type ViewMode = 'all_payments' | 'company_vs_user' | 'agreement_vs_extra';
type PaymentFilter = 'all' | 'agreement' | 'extra';
type SortMode = 'date' | 'amount';

export default function UserInvestmentGraph() {
  const [viewMode, setViewMode] = useState<ViewMode>('all_payments');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('date');
  const [useLogScale, setUseLogScale] = useState<boolean>(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>('TXN-04');

  const totals = useMemo(() => {
    const agreementTotal = USER_PAYMENTS.filter((p) => p.type === 'agreement').reduce(
      (sum, p) => sum + p.amount,
      0
    );
    const extraTotal = USER_PAYMENTS.filter((p) => p.type === 'extra').reduce(
      (sum, p) => sum + p.amount,
      0
    );
    const userTotal = agreementTotal + extraTotal;
    const userSharePercent = ((userTotal / COMPANY_INVESTMENT) * 100).toFixed(2);
    return { agreementTotal, extraTotal, userTotal, userSharePercent };
  }, []);

  const displayedPayments = useMemo(() => {
    const filtered = USER_PAYMENTS.filter((p) =>
      paymentFilter === 'all' ? true : p.type === paymentFilter
    );
    if (sortMode === 'amount') {
      return [...filtered].sort((a, b) => b.amount - a.amount);
    }
    return filtered;
  }, [paymentFilter, sortMode]);

  const activePayment = useMemo(() => {
    const targetId = hoveredId || selectedId;
    return USER_PAYMENTS.find((p) => p.id === targetId) || USER_PAYMENTS[3];
  }, [hoveredId, selectedId]);

  const maxPaymentAmount = useMemo(
    () => Math.max(...displayedPayments.map((p) => p.amount), 1),
    [displayedPayments]
  );

  const comparisonBars = useMemo(
    () => [
      {
        id: 'company',
        label: 'Indus Company Invested',
        shortLabel: 'Company (Indus)',
        amount: COMPANY_INVESTMENT,
        subtext: 'Plant, MEP, HVAC, Infrastructure & Working Capital (₹7 Cr Investment)',
        barClass: 'from-slate-800 to-slate-950',
        badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      },
      {
        id: 'user_total',
        label: 'User Total Invested',
        shortLabel: 'User Total',
        amount: totals.userTotal,
        subtext: `All 10 cleared payments (${totals.userSharePercent}% of Company Capital)`,
        barClass: 'from-emerald-500 to-emerald-700',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      },
      {
        id: 'user_agreement',
        label: 'Agreement Payments',
        shortLabel: 'Agreement',
        amount: totals.agreementTotal,
        subtext: 'Tier 3 Base (₹1,40,000) + Tier 2 Upgrade (₹1,17,000)',
        barClass: 'from-teal-500 to-teal-700',
        badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
      },
      {
        id: 'user_extra',
        label: 'Extra Payments (Outside Agreement)',
        shortLabel: 'Extra Paid',
        amount: totals.extraTotal,
        subtext: 'GST, FSSAI, Court Case, Allowance, Bidding, Court Agr. & 1.5Cr Fee',
        barClass: 'from-indigo-500 to-indigo-700',
        badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      },
    ],
    [totals]
  );

  const getComparisonHeightPercent = (amount: number) => {
    if (useLogScale) {
      const minLog = Math.log10(50000);
      const maxLog = Math.log10(COMPANY_INVESTMENT);
      const valLog = Math.log10(Math.max(amount, 50000));
      return Math.max(12, Math.min(100, ((valLog - minLog) / (maxLog - minLog)) * 88 + 12));
    }
    return Math.max(3, Math.round((amount / COMPANY_INVESTMENT) * 100));
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0 shadow-xs">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                Interactive Capital Ledger • Live Bar Analytics
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Graph
              </span>
            </div>
            <h4 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
              User Investment Graph
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Compare Indus Limited&apos;s investment against your total payments, agreement capital, and extra payments outside the agreement.
            </p>
          </div>
        </div>

        {/* Interactive Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('all_payments')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'all_payments'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Payments (10)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('company_vs_user')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'company_vs_user'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Company vs User
          </button>
          <button
            type="button"
            onClick={() => setViewMode('agreement_vs_extra')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'agreement_vs_extra'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Agreement vs Extra
          </button>
        </div>
      </div>

      {/* 4 Investment Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Company Invested (Indus)
            </span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-xl font-black font-mono text-white">
            {formatINR(COMPANY_INVESTMENT)}
          </span>
          <span className="text-[11px] text-slate-400">
            ₹7.00 Crore Plant &amp; Corporate Asset Investment
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              User Total Invested
            </span>
            <User className="w-4 h-4 text-emerald-700" />
          </div>
          <span className="text-xl font-black font-mono text-emerald-950">
            {formatINR(totals.userTotal)}
          </span>
          <span className="text-[11px] text-emerald-800 font-medium">
            {totals.userSharePercent}% of Company Investment • 10 Payments
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
              Agreement Payments
            </span>
            <CheckCircle2 className="w-4 h-4 text-teal-700" />
          </div>
          <span className="text-xl font-black font-mono text-teal-950">
            {formatINR(totals.agreementTotal)}
          </span>
          <span className="text-[11px] text-teal-800 font-medium">
            ₹1,40,000 Base + ₹1,17,000 Tier 2 Upgrade
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800">
              Extra Payments (Non-Agreement)
            </span>
            <Sparkles className="w-4 h-4 text-indigo-600" />
          </div>
          <span className="text-xl font-black font-mono text-indigo-950">
            {formatINR(totals.extraTotal)}
          </span>
          <span className="text-[11px] text-indigo-800 font-medium">
            7 Extra Payments (GST, FSSAI, Court, Fee, etc.)
          </span>
        </div>
      </div>

      {/* VIEW 1: ALL USER PAYMENTS BAR GRAPH */}
      {viewMode === 'all_payments' && (
        <div className="flex flex-col gap-4">
          {/* Filter & Sort Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All Payments (${USER_PAYMENTS.length})` },
                  { id: 'agreement', label: 'Agreement Only (3)' },
                  { id: 'extra', label: 'Extra Payments Only (7)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPaymentFilter(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    paymentFilter === item.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSortMode((prev) => (prev === 'date' ? 'amount' : 'date'))}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-emerald-700" />
              <span>Sort: {sortMode === 'date' ? 'Chronological' : 'Highest Amount'}</span>
            </button>
          </div>

          {/* Interactive Bar Chart Area */}
          <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/60 to-white p-4 sm:p-6 overflow-hidden">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <div className="flex items-center gap-4 text-[11px] font-bold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
                  Agreement Payment ({formatINR(totals.agreementTotal)})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-indigo-600 inline-block" />
                  Extra Payment ({formatINR(totals.extraTotal)})
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                Hover or click any bar to inspect full transaction details
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[520px] w-full">
                <div className="h-72 flex items-end gap-1.5 sm:gap-2.5 pt-12 pb-2 px-1 sm:px-2 border-b border-slate-200 relative">
                  {/* Horizontal Reference Grid Lines */}
                  {[25, 50, 75, 100].map((pct) => (
                    <div
                      key={pct}
                      style={{ bottom: `${pct}%` }}
                      className="absolute left-0 right-0 border-t border-dashed border-slate-200/80 pointer-events-none"
                    />
                  ))}

                  {displayedPayments.map((payment, idx) => {
                    const heightPct = Math.max(8, Math.round((payment.amount / maxPaymentAmount) * 100));
                    const isActive = (hoveredId || selectedId) === payment.id;
                    const isAgreement = payment.type === 'agreement';
                    const tooltipAlignClass =
                      idx === 0
                        ? 'left-0'
                        : idx === displayedPayments.length - 1
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2';

                    return (
                      <div
                        key={payment.id}
                        onMouseEnter={() => setHoveredId(payment.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => setSelectedId(payment.id)}
                        className="flex-1 min-w-0 flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer group relative z-10"
                      >
                        {/* Floating Tooltip Clamped Inside Chart */}
                        {isActive && (
                          <div
                            className={`absolute top-1 ${tooltipAlignClass} bg-slate-900 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap shadow-lg z-20 pointer-events-none`}
                          >
                            {formatINR(payment.amount)} • {payment.date}
                          </div>
                        )}

                        {/* Value Label Above Bar */}
                        <span
                          className={`text-[9.5px] sm:text-[10px] font-mono font-bold transition-colors truncate max-w-full ${
                            isActive ? 'text-slate-900' : 'text-slate-500'
                          }`}
                        >
                          {formatCompactINR(payment.amount)}
                        </span>

                        {/* Animated Bar */}
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${heightPct}%` }}
                          transition={{ duration: 0.45, delay: idx * 0.03 }}
                          className={`w-full max-w-[40px] rounded-t-xl transition-all relative ${
                            isAgreement
                              ? isActive
                                ? 'bg-gradient-to-t from-emerald-700 to-emerald-400 ring-2 ring-emerald-400/60 shadow-md'
                                : 'bg-gradient-to-t from-emerald-600 to-emerald-500 hover:brightness-110'
                              : isActive
                              ? 'bg-gradient-to-t from-indigo-700 to-indigo-400 ring-2 ring-indigo-400/60 shadow-md'
                              : 'bg-gradient-to-t from-indigo-600 to-indigo-500 hover:brightness-110'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* X-Axis Labels */}
                <div className="flex items-start gap-1.5 sm:gap-2.5 pt-2.5 px-1 sm:px-2">
                  {displayedPayments.map((payment) => {
                    const isActive = (hoveredId || selectedId) === payment.id;
                    return (
                      <button
                        key={payment.id}
                        type="button"
                        onClick={() => setSelectedId(payment.id)}
                        className={`flex-1 min-w-0 text-center cursor-pointer transition-colors ${
                          isActive ? 'text-slate-900 font-extrabold' : 'text-slate-500 font-semibold'
                        }`}
                      >
                        <span className="text-[9.5px] sm:text-[10px] block leading-tight truncate">
                          {payment.shortLabel}
                        </span>
                        <span className="text-[9px] text-slate-400 block mt-0.5 truncate">
                          {payment.date.slice(3)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Selected / Hovered Payment Live Inspector */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${
                    activePayment.type === 'agreement'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                  }`}
                >
                  {activePayment.type === 'agreement' ? 'Agreement Payment' : 'Extra Payment (Outside Agreement)'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{activePayment.txnId}</span>
              </div>
              <h5 className="text-sm font-bold text-white">{activePayment.title}</h5>
              <span className="text-xs text-slate-400">
                Date: {activePayment.date} • Category: {activePayment.category}
              </span>
            </div>

            <div className="flex flex-col sm:items-end shrink-0">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Payment Amount
              </span>
              <span className="text-2xl font-black font-mono text-emerald-400">
                {formatINR(activePayment.amount)}
              </span>
              <span className="text-[11px] text-slate-400">
                {((activePayment.amount / totals.userTotal) * 100).toFixed(1)}% of User Total
              </span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: COMPANY VS USER BAR GRAPH */}
      {viewMode === 'company_vs_user' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-3">
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Info className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Indus Limited has invested <strong className="text-slate-900">₹7,00,00,000</strong> compared to your total investment of{' '}
                <strong className="text-emerald-700">{formatINR(totals.userTotal)}</strong> ({totals.userSharePercent}%).
              </span>
            </div>
            <button
              type="button"
              onClick={() => setUseLogScale((prev) => !prev)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-700" />
              <span>Scale: {useLogScale ? 'Proportional (Readable)' : 'Exact Linear'}</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/60 to-white p-5 sm:p-6">
            <div className="h-72 flex items-end justify-around gap-4 sm:gap-8 pt-8 pb-2 border-b border-slate-200">
              {comparisonBars.map((bar, idx) => {
                const heightPct = getComparisonHeightPercent(bar.amount);
                return (
                  <div
                    key={bar.id}
                    className="flex-1 max-w-[140px] h-full flex flex-col items-center justify-end gap-2 group"
                  >
                    <span className="text-xs font-mono font-black text-slate-900 text-center">
                      {formatCompactINR(bar.amount)}
                    </span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={{ duration: 0.5, delay: idx * 0.08 }}
                      className={`w-full max-w-[68px] rounded-t-2xl bg-gradient-to-t ${bar.barClass} shadow-md group-hover:brightness-110 transition-all`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-4 gap-2 sm:gap-4 pt-3">
              {comparisonBars.map((bar) => (
                <div key={bar.id} className="text-center flex flex-col items-center gap-0.5">
                  <span className="text-[11px] font-bold text-slate-900">{bar.shortLabel}</span>
                  <span className="text-[10px] font-mono text-slate-500">{formatINR(bar.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {comparisonBars.map((bar) => (
              <div
                key={bar.id}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-slate-900 block">{bar.label}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">{bar.subtext}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-black border shrink-0 ${bar.badgeClass}`}>
                  {formatINR(bar.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 3: AGREEMENT VS EXTRA PAYMENTS */}
      {viewMode === 'agreement_vs_extra' && (
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/60 to-white p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h5 className="text-sm font-bold text-slate-900">
                  Agreement Capital vs Extra Payments Breakdown
                </h5>
                <p className="text-xs text-slate-500">
                  Out of {formatINR(totals.userTotal)} total paid, {formatINR(totals.agreementTotal)} is agreement capital and{' '}
                  {formatINR(totals.extraTotal)} is extra payments.
                </p>
              </div>
              <span className="text-xs font-mono font-black px-3 py-1 rounded-lg bg-slate-900 text-white self-start sm:self-auto">
                Total: {formatINR(totals.userTotal)}
              </span>
            </div>

            {/* Horizontal Interactive Comparison Bars */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-900">
                    Agreement Payments (Tier 3 Base + Tier 2 Upgrade)
                  </span>
                  <span className="font-mono font-black text-emerald-800">
                    {formatINR(totals.agreementTotal)} (
                    {((totals.agreementTotal / totals.userTotal) * 100).toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full h-8 rounded-xl bg-slate-100 overflow-hidden p-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(totals.agreementTotal / totals.userTotal) * 100}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-indigo-900">
                    Extra Payments Apart From Agreement (7 Transactions)
                  </span>
                  <span className="font-mono font-black text-indigo-800">
                    {formatINR(totals.extraTotal)} (
                    {((totals.extraTotal / totals.userTotal) * 100).toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full h-8 rounded-xl bg-slate-100 overflow-hidden p-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(totals.extraTotal / totals.userTotal) * 100}%` }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="h-full rounded-lg bg-gradient-to-r from-indigo-600 to-violet-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Two-Column Breakdown List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 flex flex-col gap-2.5">
              <div className="flex items-center justify-between border-b border-emerald-200/70 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                  Agreement Payments (3)
                </span>
                <span className="text-xs font-mono font-black text-emerald-900">
                  {formatINR(totals.agreementTotal)}
                </span>
              </div>
              {USER_PAYMENTS.filter((p) => p.type === 'agreement').map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs gap-2">
                  <div>
                    <span className="font-bold text-slate-900 block">{p.title}</span>
                    <span className="text-[10px] text-slate-500">{p.date}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-800 shrink-0">
                    {formatINR(p.amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 flex flex-col gap-2.5">
              <div className="flex items-center justify-between border-b border-indigo-200/70 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-900">
                  Extra Payments (7)
                </span>
                <span className="text-xs font-mono font-black text-indigo-900">
                  {formatINR(totals.extraTotal)}
                </span>
              </div>
              {USER_PAYMENTS.filter((p) => p.type === 'extra').map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs gap-2">
                  <div>
                    <span className="font-bold text-slate-900 block">{p.title}</span>
                    <span className="text-[10px] text-slate-500">{p.date}</span>
                  </div>
                  <span className="font-mono font-bold text-indigo-800 shrink-0">
                    {formatINR(p.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
