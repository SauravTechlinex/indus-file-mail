import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Building2,
  MapPin,
  Calendar,
  Sparkles,
  ChevronRight,
  Layers,
  Award,
  Radio,
} from 'lucide-react';

interface MilestonesViewProps {
  onBack: () => void;
}

type WBLocation = 'Kolkata' | 'Diamond Harbour' | 'Howrah' | 'Dankuni' | 'Dumdum' | 'Kalyani' | 'Kachharapara';

interface MilestoneProject {
  id: number;
  title: string;
  location: WBLocation;
  districtNote: string;
  year: string;
  sector: string;
  highlight: string;
  progress: number;
}

const WB_LOCATIONS: WBLocation[] = ['Kolkata', 'Diamond Harbour', 'Howrah', 'Dankuni', 'Dumdum', 'Kalyani', 'Kachharapara'];

const COMPLETED_WB_2026: MilestoneProject[] = [
  {
    id: 1,
    title: 'Airport Metro Link & Terminal Integration (L&T)',
    location: 'Dumdum',
    districtNote: 'Dumdum, North 24 Parganas, West Bengal',
    year: '2026',
    sector: 'Metro & Transit',
    highlight: 'Elevated transit corridor & automated signaling commissioned in 2026.',
    progress: 100,
  },
  {
    id: 2,
    title: 'New Modular Telecom Tower Grid (12,480 West Bengal Units)',
    location: 'Diamond Harbour',
    districtNote: 'Diamond Harbour, South 24 Parganas, West Bengal',
    year: '2026',
    sector: 'Telecom Infrastructure',
    highlight: 'High-wind coastal modular tower deployment completed across South Bengal.',
    progress: 100,
  },
  {
    id: 3,
    title: 'JWS Cement Grinding & Logistics Terminal',
    location: 'Dankuni',
    districtNote: 'Dankuni, Hooghly, West Bengal',
    year: '2026',
    sector: 'Industrial Manufacturing',
    highlight: 'Automated bulk handling silos & industrial power bay handed over.',
    progress: 100,
  },
  {
    id: 4,
    title: 'Howrah Riverside Commercial & Utility Hub',
    location: 'Howrah',
    districtNote: 'Howrah, West Bengal',
    year: '2026',
    sector: 'Urban Infrastructure',
    highlight: '315 kVA substation, drainage grid, and structural stability certified.',
    progress: 100,
  },
  {
    id: 5,
    title: 'H&M Flagship Showroom & Luxury Fitment',
    location: 'Kolkata',
    districtNote: 'Park Street / South City, Kolkata, West Bengal',
    year: '2026',
    sector: 'Luxury Retail',
    highlight: 'Turnkey acoustic interior, HVAC, and smart lighting fitment delivered.',
    progress: 100,
  },
  {
    id: 6,
    title: 'Indus Regional Operations & Treasury Center',
    location: 'Kolkata',
    districtNote: 'Salt Lake Sector V, Kolkata, West Bengal',
    year: '2026',
    sector: 'Corporate Real Estate',
    highlight: 'Grade-A command center and server vault fully operational.',
    progress: 100,
  },
  {
    id: 7,
    title: 'JW Linkup — Ruby Kolkata',
    location: 'Kolkata',
    districtNote: 'Ruby Crossing, EM Bypass, Kolkata, West Bengal',
    year: '2026',
    sector: 'Luxury Hospitality',
    highlight: 'Flagship hospitality & commercial linkup infrastructure commissioned.',
    progress: 100,
  },
  {
    id: 8,
    title: 'AUDI Showroom — Kolkata Sector-4',
    location: 'Kolkata',
    districtNote: 'Sector-4, Salt Lake, Kolkata, West Bengal',
    year: '2026',
    sector: 'Luxury Automotive',
    highlight: 'Turnkey showroom architecture, acoustic glass façade, and MEP fitment.',
    progress: 100,
  },
  {
    id: 9,
    title: 'Urbana Luxury High-Rise Residences (Towers 4–7)',
    location: 'Kolkata',
    districtNote: 'EM Bypass, Anandapur, Kolkata, West Bengal',
    year: '2026',
    sector: 'Residential Flats',
    highlight: '42-floor luxury flat towers with sky-club, basement parking & MEP completed.',
    progress: 100,
  },
  {
    id: 10,
    title: 'South City Galaxy Residential Complex',
    location: 'Kolkata',
    districtNote: 'Prince Anwar Shah Rd, Kolkata, West Bengal',
    year: '2026',
    sector: 'Residential Flats',
    highlight: 'Premium 3 & 4 BHK gated apartment towers handed over in 2026.',
    progress: 100,
  },
];

const PENDING_WB_2026: MilestoneProject[] = [
  {
    id: 1,
    title: 'Luxury Bar (Milon Biswas) — Tier 2 RSPD Venue',
    location: 'Kolkata',
    districtNote: 'Kolkata / North 24 Parganas, West Bengal',
    year: '2026',
    sector: 'Luxury Hospitality',
    highlight: 'Central MEP & HVAC 95% complete; opening date announced at 95% total work.',
    progress: 85,
  },
  {
    id: 2,
    title: 'Quest Mall Premium Renovation & Façade Upgrade',
    location: 'Kolkata',
    districtNote: 'Syed Amir Ali Ave, Kolkata, West Bengal',
    year: '2026',
    sector: 'Commercial Retail',
    highlight: 'Luxury atrium flooring, acoustic paneling, and fire-safety testing underway.',
    progress: 72,
  },
  {
    id: 3,
    title: 'Amazon Warehouse (L&T)',
    location: 'Dankuni',
    districtNote: 'Dankuni Industrial Belt, Hooghly, West Bengal',
    year: '2026',
    sector: 'Logistics & Warehousing',
    highlight: 'High-bay automated fulfillment center & L&T structural works in progress.',
    progress: 65,
  },
  {
    id: 4,
    title: 'ZARA Shopping Store',
    location: 'Dumdum',
    districtNote: 'Dumdum Commercial Zone, Kolkata, West Bengal',
    year: '2026',
    sector: 'Luxury Retail',
    highlight: 'Flagship retail interior fitment, HVAC, and smart display lighting.',
    progress: 78,
  },
  {
    id: 5,
    title: 'ACC Adani Cement Plant',
    location: 'Howrah',
    districtNote: 'Howrah Industrial Corridor, West Bengal',
    year: '2026',
    sector: 'Industrial Manufacturing',
    highlight: 'Heavy cement grinding unit, silos, and industrial substation erection.',
    progress: 60,
  },
  {
    id: 6,
    title: 'Kalyan Station Construction',
    location: 'Kalyani',
    districtNote: 'Kalyani / Nadia Corridor, West Bengal',
    year: '2026',
    sector: 'Railways & Transit',
    highlight: 'Platform structural expansion, concourse roofing, and passenger amenities.',
    progress: 54,
  },
  {
    id: 7,
    title: 'Kachharapara Ishrachandra Bridge — L&T',
    location: 'Kachharapara',
    districtNote: 'Kachharapara, North 24 Parganas, West Bengal',
    year: '2026',
    sector: 'Bridges & Civil',
    highlight: 'Heavy girder erection and approach road construction with L&T.',
    progress: 58,
  },
  {
    id: 8,
    title: 'New Town Eco-Vista Sky Towers (Phase II)',
    location: 'Kolkata',
    districtNote: 'Action Area II, New Town, Kolkata, West Bengal',
    year: '2026',
    sector: 'Residential Flats',
    highlight: '32-storey luxury flat complex — interior finishing & lift commissioning.',
    progress: 74,
  },
  {
    id: 9,
    title: 'Rajarhat Grandeur Residential Enclave',
    location: 'Kolkata',
    districtNote: 'Rajarhat Main Rd, Kolkata, West Bengal',
    year: '2026',
    sector: 'Residential Flats',
    highlight: 'Multi-tower 1,200-unit flat project — façade & fire-safety works.',
    progress: 62,
  },
];

export default function MilestonesView({ onBack }: MilestonesViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [locationFilter, setLocationFilter] = useState<'ALL' | WBLocation>('ALL');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const filteredCompleted = COMPLETED_WB_2026.filter(
    (p) => locationFilter === 'ALL' || p.location === locationFilter
  );
  const filteredPending = PENDING_WB_2026.filter(
    (p) => locationFilter === 'ALL' || p.location === locationFilter
  );

  return (
    <div className="flex flex-col gap-6 pb-16 animate-in fade-in duration-500 w-full min-w-0">
      {/* Breadcrumb & Back Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#007a3e] text-white text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-sm shrink-0"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Portal</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <span>West Bengal Authority</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-700 font-bold">2026 Project Milestones</span>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-[#007a3e] border border-emerald-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          West Bengal • 2026 Official Ledger
        </span>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white p-6 sm:p-9 border border-slate-800 shadow-2xl">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-8">
          <Building2 className="w-56 h-56 text-emerald-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider w-fit">
              <Award className="w-3.5 h-3.5" />
              West Bengal State Infrastructure • Year 2026
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
              West Bengal 2026 Completed &amp; Pending Works
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Verified 2026 project status across <strong>Kolkata</strong>, <strong>Diamond Harbour</strong>, <strong>Howrah</strong>, <strong>Dankuni</strong>, and <strong>Dumdum</strong>.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-center">
              <span className="text-2xl font-black font-mono text-emerald-400 block">
                {COMPLETED_WB_2026.length}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Completed 2026
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-center">
              <span className="text-2xl font-black font-mono text-amber-400 block">
                {PENDING_WB_2026.length}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Pending 2026
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-center">
              <span className="text-2xl font-black font-mono text-white block">
                {WB_LOCATIONS.length}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                West Bengal Zones
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Status + Location Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: `All Works (${filteredCompleted.length + filteredPending.length})` },
            { id: 'completed' as const, label: `Completed 2026 (${filteredCompleted.length})` },
            { id: 'pending' as const, label: `Pending 2026 (${filteredPending.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#007a3e]" />
            Location:
          </span>
          <button
            type="button"
            onClick={() => setLocationFilter('ALL')}
            className={`px-3 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
              locationFilter === 'ALL'
                ? 'bg-[#007a3e] text-white border-[#007a3e]'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            All West Bengal
          </button>
          {WB_LOCATIONS.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setLocationFilter(loc)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                locationFilter === loc
                  ? 'bg-[#007a3e] text-white border-[#007a3e]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      {/* Section 1: Completed Work (2026) */}
      {(statusFilter === 'all' || statusFilter === 'completed') && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#007a3e] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-display font-bold text-slate-900">
                  Completed Works in West Bengal (2026)
                </h2>
                <p className="text-xs text-slate-500">
                  Commissioned &amp; handed over in 2026
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
              {filteredCompleted.length} Completed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCompleted.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.25 }}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {project.sector}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      100% Done
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{project.highlight}</p>
                  <div className="w-full h-1.5 bg-emerald-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full w-full" />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1 font-semibold truncate">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{project.districtNote}</span>
                  </span>
                  <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded shrink-0 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-500" />
                    {project.year}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Pending Works (2026) */}
      {(statusFilter === 'all' || statusFilter === 'pending') && (
        <section className="flex flex-col gap-4 mt-2">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-display font-bold text-slate-900">
                  Pending Works in West Bengal (2026)
                </h2>
                <p className="text-xs text-slate-500">
                  Active execution &amp; 2026 completion pipeline
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
              {filteredPending.length} Pending
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPending.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.25 }}
                className="p-5 rounded-2xl bg-white border border-amber-200/80 hover:border-amber-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                      {project.sector}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 font-mono">
                      <Layers className="w-3 h-3" />
                      {project.progress}%
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{project.highlight}</p>
                  <div className="w-full h-1.5 bg-amber-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1 font-semibold truncate">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span className="truncate">{project.districtNote}</span>
                  </span>
                  <span className="font-mono font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 shrink-0 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-amber-600" />
                    {project.year}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
