import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Globe,
  ShieldCheck,
  ArrowRight,
  Building2,
  MapPin,
  Sparkles,
  CheckCircle2,
  Layers,
  Cpu,
  Landmark,
  LogIn,
  Lock,
  TrendingUp,
  X,
  Search,
} from 'lucide-react';
import IndusLogo from './IndusLogo';

interface IndusHomePageProps {
  onGoToLogin: () => void;
}

type CountryKey = 'all' | 'usa' | 'canada' | 'europe' | 'japan' | 'south_korea' | 'australia' | 'uae' | 'singapore' | 'india';

interface CountryServiceInfo {
  id: Exclude<CountryKey, 'all'>;
  name: string;
  flag: string;
  headquarters: string;
  tagline: string;
  badge: string;
  accentGradient: string;
  pillBg: string;
  locationsLabel: string;
  locations: { name: string; detail: string }[];
  services: string[];
}

const COUNTRIES_DATA: CountryServiceInfo[] = [
  {
    id: 'usa',
    name: 'United States (USA)',
    flag: '🇺🇸',
    headquarters: 'New York (Main Office)',
    tagline: 'Popular States & Metropolitan Hubs',
    badge: 'North America Operations',
    accentGradient: 'from-blue-600 to-indigo-700',
    pillBg: 'bg-blue-50 text-blue-800 border-blue-200',
    locationsLabel: 'Popular States',
    locations: [
      { name: 'New York (HQ)', detail: 'Manhattan Main Office • Commercial Hub' },
      { name: 'California', detail: 'Los Angeles • San Francisco' },
      { name: 'Texas', detail: 'Austin • Houston • Dallas' },
      { name: 'Florida', detail: 'Miami • Orlando Hospitality' },
      { name: 'Illinois', detail: 'Chicago Metro Hub' },
    ],
    services: ['Enterprise Hospitality', 'Smart 5G & Fiber', 'Commercial MEP'],
  },
  {
    id: 'canada',
    name: 'Canada',
    flag: '🇨🇦',
    headquarters: 'Ottawa (Capital Main Office)',
    tagline: 'Capital & Major Provincial Cities',
    badge: 'North America Network',
    accentGradient: 'from-red-600 to-rose-700',
    pillBg: 'bg-red-50 text-red-800 border-red-200',
    locationsLabel: 'Popular Provinces & Cities',
    locations: [
      { name: 'Ottawa (HQ)', detail: 'Ontario • Capital Main Office' },
      { name: 'Toronto', detail: 'Ontario • Financial & Mall Hub' },
      { name: 'Vancouver', detail: 'British Columbia • Pacific Gateway' },
      { name: 'Montreal & Calgary', detail: 'Quebec • Alberta' },
    ],
    services: ['Telecom & 5G Nodes', 'Mall Fitouts', 'Commercial MEP'],
  },
  {
    id: 'europe',
    name: 'Europe',
    flag: '🇪🇺',
    headquarters: 'London • Paris • Berlin (Capital Main Offices)',
    tagline: 'European Capital Cities & Commercial Corridors',
    badge: 'Europe Operations',
    accentGradient: 'from-indigo-600 to-violet-700',
    pillBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    locationsLabel: 'Capital Cities & Hubs',
    locations: [
      { name: 'London (UK HQ)', detail: 'United Kingdom Capital Main Office' },
      { name: 'Paris (France HQ)', detail: 'France Capital Main Office' },
      { name: 'Berlin (Germany HQ)', detail: 'Germany Capital Main Office' },
      { name: 'Madrid & Rome', detail: 'Spain & Italy Capital Operations' },
      { name: 'Amsterdam', detail: 'Netherlands Commercial Hub' },
    ],
    services: ['Luxury Hospitality', 'Telecom Infrastructure', 'Retail & Malls'],
  },
  {
    id: 'japan',
    name: 'Japan',
    flag: '🇯🇵',
    headquarters: 'Tokyo (Capital Main Office)',
    tagline: 'Capital & High-Precision Urban Cities',
    badge: 'East Asia Hub',
    accentGradient: 'from-rose-600 to-red-700',
    pillBg: 'bg-rose-50 text-rose-800 border-rose-200',
    locationsLabel: 'Major Cities',
    locations: [
      { name: 'Tokyo (HQ)', detail: 'Capital Main Office • Minato • Ginza' },
      { name: 'Osaka', detail: 'Umeda • Namba Commercial' },
      { name: 'Yokohama', detail: 'Port & Logistics Corridor' },
      { name: 'Kyoto & Nagoya', detail: 'Hospitality & Robotics Belt' },
    ],
    services: ['Acoustic Engineering', 'Automated Logistics', 'Precision HVAC'],
  },
  {
    id: 'south_korea',
    name: 'South Korea',
    flag: '🇰🇷',
    headquarters: 'Seoul (Capital Main Office)',
    tagline: 'Capital & Smart Tech Cities',
    badge: 'East Asia Network',
    accentGradient: 'from-sky-600 to-blue-700',
    pillBg: 'bg-sky-50 text-sky-800 border-sky-200',
    locationsLabel: 'Major Cities',
    locations: [
      { name: 'Seoul (HQ)', detail: 'Capital Main Office • Gangnam' },
      { name: 'Busan', detail: 'Maritime & Commercial Hub' },
      { name: 'Incheon', detail: 'Free Economic & Logistics Zone' },
      { name: 'Daegu', detail: 'Industrial & Tech Corridor' },
    ],
    services: ['5G & Telecom Nodes', 'Mega Mall Fitouts', 'Smart MEP'],
  },
  {
    id: 'australia',
    name: 'Australia',
    flag: '🇦🇺',
    headquarters: 'Canberra (Capital Main Office)',
    tagline: 'Capital & Coastal Commercial Cities',
    badge: 'Oceania Network',
    accentGradient: 'from-emerald-600 to-teal-700',
    pillBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    locationsLabel: 'Major Cities',
    locations: [
      { name: 'Canberra (HQ)', detail: 'ACT • Capital Main Office' },
      { name: 'Sydney', detail: 'New South Wales • CBD' },
      { name: 'Melbourne', detail: 'Victoria • Hospitality Hub' },
      { name: 'Brisbane & Perth', detail: 'Queensland • Western Australia' },
    ],
    services: ['Luxury Venues', 'Cold-Chain Parks', 'Statutory Compliance'],
  },
  {
    id: 'uae',
    name: 'United Arab Emirates (UAE)',
    flag: '🇦🇪',
    headquarters: 'Abu Dhabi (Capital Main Office)',
    tagline: 'Ultra-Modern Emirates & Global Luxury Hubs',
    badge: 'Middle East HQ',
    accentGradient: 'from-emerald-600 to-amber-600',
    pillBg: 'bg-amber-50 text-amber-800 border-amber-200',
    locationsLabel: 'Major Cities',
    locations: [
      { name: 'Abu Dhabi (HQ)', detail: 'Capital Main Office • Financial Free Zone' },
      { name: 'Dubai', detail: 'Downtown • Marina • Luxury Hospitality' },
      { name: 'Sharjah', detail: 'Commercial & Cultural Corridor' },
      { name: 'Al Ain', detail: 'Oasis & Infrastructure Hub' },
    ],
    services: ['Luxury Hospitality', 'Smart 5G & Fiber', 'Mega Mall Fitouts'],
  },
  {
    id: 'singapore',
    name: 'Singapore',
    flag: '🇸🇬',
    headquarters: 'Singapore (Capital Main Office)',
    tagline: 'Global Financial & Smart City-State Hub',
    badge: 'ASEAN Developed Hub',
    accentGradient: 'from-rose-600 to-red-700',
    pillBg: 'bg-rose-50 text-rose-800 border-rose-200',
    locationsLabel: 'Key Districts',
    locations: [
      { name: 'Singapore (HQ)', detail: 'Capital Main Office • Central Business District' },
      { name: 'Marina Bay', detail: 'Luxury Venues & Financial Core' },
      { name: 'Jurong', detail: 'Innovation & Industrial District' },
      { name: 'Changi', detail: 'Aviation & Cold-Chain Logistics' },
    ],
    services: ['Treasury & FinTech', 'Smart 5G Nodes', 'Luxury Retail'],
  },
  {
    id: 'india',
    name: 'Asia — India',
    flag: '🇮🇳',
    headquarters: 'New Delhi (Capital Main Office)',
    tagline: 'National Capital HQ & Regional Industrial Corridors',
    badge: 'Asia Core HQ',
    accentGradient: 'from-[#007a3e] to-emerald-700',
    pillBg: 'bg-emerald-50 text-[#007a3e] border-emerald-200',
    locationsLabel: 'Capital & Active Hubs',
    locations: [
      { name: 'New Delhi (HQ)', detail: 'Capital Main Office • Delhi NCR' },
      { name: 'West Bengal', detail: 'Kolkata • Howrah • Dankuni • Dumdum' },
      { name: 'Maharashtra', detail: 'Mumbai • Navi Mumbai' },
      { name: 'Karnataka', detail: 'Bengaluru Tech & MEP' },
    ],
    services: ['RSPD Protocol Operations', 'Industrial Plants', 'License Governance'],
  },
];

const GLOBAL_COMPANIES_TICKER = [
  { flag: '🇺🇸', country: 'USA', name: 'AT&T', sector: 'Telecom' },
  { flag: '🇺🇸', country: 'USA', name: 'Verizon', sector: 'Telecom' },
  { flag: '🇺🇸', country: 'USA', name: 'T-Mobile', sector: 'Telecom' },
  { flag: '🇺🇸', country: 'USA', name: 'Simon Property Group', sector: 'Malls' },
  { flag: '🇺🇸', country: 'USA', name: 'Westfield USA', sector: 'Malls' },
  { flag: '🇨🇦', country: 'Canada', name: 'Rogers Communications', sector: 'Telecom' },
  { flag: '🇨🇦', country: 'Canada', name: 'Bell Canada', sector: 'Telecom' },
  { flag: '🇨🇦', country: 'Canada', name: 'TELUS', sector: 'Telecom' },
  { flag: '🇨🇦', country: 'Canada', name: 'Cadillac Fairview (CF Malls)', sector: 'Malls' },
  { flag: '🇪🇺', country: 'Europe', name: 'Vodafone Group', sector: 'Telecom' },
  { flag: '🇪🇺', country: 'Europe', name: 'Deutsche Telekom', sector: 'Telecom' },
  { flag: '🇪🇺', country: 'Europe', name: 'Orange Telecom', sector: 'Telecom' },
  { flag: '🇪🇺', country: 'Europe', name: 'Westfield Europe', sector: 'Malls' },
  { flag: '🇪🇺', country: 'Europe', name: 'Galeries Lafayette', sector: 'Malls' },
  { flag: '🇯🇵', country: 'Japan', name: 'NTT Docomo', sector: 'Telecom' },
  { flag: '🇯🇵', country: 'Japan', name: 'SoftBank', sector: 'Telecom' },
  { flag: '🇯🇵', country: 'Japan', name: 'KDDI (au)', sector: 'Telecom' },
  { flag: '🇯🇵', country: 'Japan', name: 'AEON Mall', sector: 'Malls' },
  { flag: '🇯🇵', country: 'Japan', name: 'Mitsui LaLaport', sector: 'Malls' },
  { flag: '🇰🇷', country: 'South Korea', name: 'SK Telecom', sector: 'Telecom' },
  { flag: '🇰🇷', country: 'South Korea', name: 'KT Corporation', sector: 'Telecom' },
  { flag: '🇰🇷', country: 'South Korea', name: 'Lotte World Mall', sector: 'Malls' },
  { flag: '🇰🇷', country: 'South Korea', name: 'Starfield COEX Mall', sector: 'Malls' },
  { flag: '🇦🇺', country: 'Australia', name: 'Telstra', sector: 'Telecom' },
  { flag: '🇦🇺', country: 'Australia', name: 'Optus', sector: 'Telecom' },
  { flag: '🇦🇺', country: 'Australia', name: 'Scentre Group (Westfield AU)', sector: 'Malls' },
  { flag: '🇦🇺', country: 'Australia', name: 'Vicinity Centres (Chadstone)', sector: 'Malls' },
  { flag: '🇦🇪', country: 'UAE', name: 'e& (Etisalat)', sector: 'Telecom' },
  { flag: '🇦🇪', country: 'UAE', name: 'du Telecom', sector: 'Telecom' },
  { flag: '🇦🇪', country: 'UAE', name: 'Dubai Mall (Emaar)', sector: 'Malls' },
  { flag: '🇦🇪', country: 'UAE', name: 'Mall of the Emirates', sector: 'Malls' },
  { flag: '🇸🇬', country: 'Singapore', name: 'Singtel', sector: 'Telecom' },
  { flag: '🇸🇬', country: 'Singapore', name: 'StarHub', sector: 'Telecom' },
  { flag: '🇸🇬', country: 'Singapore', name: 'Marina Bay Sands Shoppes', sector: 'Malls' },
  { flag: '🇸🇬', country: 'Singapore', name: 'VivoCity Singapore', sector: 'Malls' },
  { flag: '🇮🇳', country: 'India', name: 'Reliance Jio', sector: 'Telecom' },
  { flag: '🇮🇳', country: 'India', name: 'Bharti Airtel', sector: 'Telecom' },
  { flag: '🇮🇳', country: 'India', name: 'Quest Mall Kolkata', sector: 'Malls' },
  { flag: '🇮🇳', country: 'India', name: 'DLF Malls', sector: 'Malls' },
];

const ALL_CITIES_LIST = [
  // USA (6)
  { country: 'United States (USA)', flag: '🇺🇸', city: 'New York', region: 'New York • Main Office (HQ)', isHq: true },
  { country: 'United States (USA)', flag: '🇺🇸', city: 'Los Angeles', region: 'California', isHq: false },
  { country: 'United States (USA)', flag: '🇺🇸', city: 'San Francisco', region: 'California', isHq: false },
  { country: 'United States (USA)', flag: '🇺🇸', city: 'Austin', region: 'Texas', isHq: false },
  { country: 'United States (USA)', flag: '🇺🇸', city: 'Miami', region: 'Florida', isHq: false },
  { country: 'United States (USA)', flag: '🇺🇸', city: 'Chicago', region: 'Illinois', isHq: false },
  // Canada (5)
  { country: 'Canada', flag: '🇨🇦', city: 'Ottawa', region: 'Ontario • Capital Main Office (HQ)', isHq: true },
  { country: 'Canada', flag: '🇨🇦', city: 'Toronto', region: 'Ontario', isHq: false },
  { country: 'Canada', flag: '🇨🇦', city: 'Vancouver', region: 'British Columbia', isHq: false },
  { country: 'Canada', flag: '🇨🇦', city: 'Montreal', region: 'Quebec', isHq: false },
  { country: 'Canada', flag: '🇨🇦', city: 'Calgary', region: 'Alberta', isHq: false },
  // Europe (7)
  { country: 'Europe', flag: '🇪🇺', city: 'London', region: 'United Kingdom • Capital Main Office', isHq: true },
  { country: 'Europe', flag: '🇪🇺', city: 'Paris', region: 'France • Capital Main Office', isHq: true },
  { country: 'Europe', flag: '🇪🇺', city: 'Berlin', region: 'Germany • Capital Main Office', isHq: true },
  { country: 'Europe', flag: '🇪🇺', city: 'Madrid', region: 'Spain', isHq: false },
  { country: 'Europe', flag: '🇪🇺', city: 'Rome', region: 'Italy', isHq: false },
  { country: 'Europe', flag: '🇪🇺', city: 'Amsterdam', region: 'Netherlands', isHq: false },
  { country: 'Europe', flag: '🇪🇺', city: 'Zurich', region: 'Switzerland', isHq: false },
  // Japan (5)
  { country: 'Japan', flag: '🇯🇵', city: 'Tokyo', region: 'Kanto • Capital Main Office (HQ)', isHq: true },
  { country: 'Japan', flag: '🇯🇵', city: 'Osaka', region: 'Kansai', isHq: false },
  { country: 'Japan', flag: '🇯🇵', city: 'Yokohama', region: 'Kanagawa', isHq: false },
  { country: 'Japan', flag: '🇯🇵', city: 'Kyoto', region: 'Kansai', isHq: false },
  { country: 'Japan', flag: '🇯🇵', city: 'Nagoya', region: 'Chubu', isHq: false },
  // South Korea (4)
  { country: 'South Korea', flag: '🇰🇷', city: 'Seoul', region: 'Capital Main Office (HQ)', isHq: true },
  { country: 'South Korea', flag: '🇰🇷', city: 'Busan', region: 'Yeongnam', isHq: false },
  { country: 'South Korea', flag: '🇰🇷', city: 'Incheon', region: 'Capital Region', isHq: false },
  { country: 'South Korea', flag: '🇰🇷', city: 'Daegu', region: 'North Gyeongsang', isHq: false },
  // Australia (5)
  { country: 'Australia', flag: '🇦🇺', city: 'Canberra', region: 'ACT • Capital Main Office (HQ)', isHq: true },
  { country: 'Australia', flag: '🇦🇺', city: 'Sydney', region: 'New South Wales', isHq: false },
  { country: 'Australia', flag: '🇦🇺', city: 'Melbourne', region: 'Victoria', isHq: false },
  { country: 'Australia', flag: '🇦🇺', city: 'Brisbane', region: 'Queensland', isHq: false },
  { country: 'Australia', flag: '🇦🇺', city: 'Perth', region: 'Western Australia', isHq: false },
  // United Arab Emirates (4)
  { country: 'United Arab Emirates (UAE)', flag: '🇦🇪', city: 'Abu Dhabi', region: 'Capital Main Office (HQ)', isHq: true },
  { country: 'United Arab Emirates (UAE)', flag: '🇦🇪', city: 'Dubai', region: 'Dubai Emirate • Global Commercial Hub', isHq: false },
  { country: 'United Arab Emirates (UAE)', flag: '🇦🇪', city: 'Sharjah', region: 'Sharjah Emirate', isHq: false },
  { country: 'United Arab Emirates (UAE)', flag: '🇦🇪', city: 'Al Ain', region: 'Abu Dhabi Region', isHq: false },
  // Singapore (4)
  { country: 'Singapore', flag: '🇸🇬', city: 'Singapore', region: 'Capital Main Office (HQ) • CBD', isHq: true },
  { country: 'Singapore', flag: '🇸🇬', city: 'Marina Bay', region: 'Central Region', isHq: false },
  { country: 'Singapore', flag: '🇸🇬', city: 'Jurong', region: 'West Region • Innovation Hub', isHq: false },
  { country: 'Singapore', flag: '🇸🇬', city: 'Changi', region: 'East Region • Logistics Hub', isHq: false },
  // Asia — India (6)
  { country: 'Asia — India', flag: '🇮🇳', city: 'New Delhi', region: 'Delhi NCR • Capital Main Office (HQ)', isHq: true },
  { country: 'Asia — India', flag: '🇮🇳', city: 'Kolkata', region: 'West Bengal', isHq: false },
  { country: 'Asia — India', flag: '🇮🇳', city: 'Howrah', region: 'West Bengal', isHq: false },
  { country: 'Asia — India', flag: '🇮🇳', city: 'Mumbai', region: 'Maharashtra', isHq: false },
  { country: 'Asia — India', flag: '🇮🇳', city: 'Bengaluru', region: 'Karnataka', isHq: false },
  { country: 'Asia — India', flag: '🇮🇳', city: 'Hyderabad', region: 'Telangana', isHq: false },
];

export default function IndusHomePage({ onGoToLogin }: IndusHomePageProps) {
  const [showAllCitiesModal, setShowAllCitiesModal] = useState(false);
  const [citySearch, setCitySearch] = useState('');

  const featuredHomepageCountries = COUNTRIES_DATA.filter(
    (c) => c.id === 'usa' || c.id === 'japan'
  );

  const filteredCitiesList = ALL_CITIES_LIST.filter((item) => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.city.toLowerCase().includes(q) ||
      item.country.toLowerCase().includes(q) ||
      item.region.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col overflow-x-hidden">
      {/* Distinct Home Page Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <IndusLogo />
            <div className="hidden sm:flex flex-col border-l border-slate-200 pl-3">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#007a3e]">
                Indus Limited
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Agreement User Portal
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-bold text-slate-600">
            <a href="#global-network" className="hover:text-[#007a3e] transition-colors">
              Global Presence
            </a>
            <a href="#sectors" className="hover:text-[#007a3e] transition-colors">
              Core Sectors
            </a>
            <a href="#security" className="hover:text-[#007a3e] transition-colors">
              Security &amp; Governance
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onGoToLogin}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#007a3e] to-emerald-600 hover:from-[#006332] hover:to-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer flex items-center gap-2 active:scale-95"
            >
              <LogIn className="w-4 h-4" />
              <span>Operator Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Floating Object Animations */}
      <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        {/* Ambient Background Glows */}
        <div className="absolute -top-24 right-0 w-[460px] h-[460px] rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
        <div className="absolute top-32 -left-24 w-[380px] h-[380px] rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative z-10">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-6 flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#007a3e] text-xs font-extrabold uppercase tracking-wider w-fit shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>International Commercial &amp; Infrastructure Network</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-display font-bold text-slate-950 tracking-tight leading-[1.12]">
              Building World-Class Venues &amp;{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#007a3e] via-emerald-600 to-teal-600">
                Global Enterprise Infrastructure
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Welcome to the official <strong className="text-slate-900">Indus Limited Agreement User Portal</strong> — your secure gateway to manage active commercial agreements, statutory licenses, construction milestones, and treasury records.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoToLogin}
                className="px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-xl shadow-slate-900/15 transition-all cursor-pointer flex items-center gap-2.5 group active:scale-95"
              >
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>Sign In to Operator Portal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#global-network"
                className="px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm shadow-xs transition-all flex items-center gap-2"
              >
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>Explore Service Countries</span>
              </a>
            </div>

            {/* Quick Live Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 max-w-xl">
              <div>
                <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono block">15</span>
                <span className="text-[11px] font-semibold text-slate-500">Coordinates</span>
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-black text-[#007a3e] font-mono block">45+</span>
                <span className="text-[11px] font-semibold text-slate-500">Cities</span>
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono block">68 Lakh Cr+</span>
                <span className="text-[11px] font-semibold text-slate-500">Capital Banking</span>
              </div>
            </div>
          </motion.div>

          {/* Right Animated Floating Objects Showcase */}
          <div className="lg:col-span-6 relative min-h-[380px] sm:min-h-[440px] flex items-center justify-center">
            {/* Orbiting Decorative Rings */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-dashed border-emerald-300/70 pointer-events-none"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-teal-300/60 pointer-events-none"
            />

            {/* Main Floating Central Card */}
            <motion.div
              animate={{ y: [-8, 8, -8] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-20 w-full max-w-sm rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white p-6 shadow-2xl border border-slate-800"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Global Grid
                </span>
                <Globe className="w-5 h-5 text-emerald-400" />
              </div>

              <h3 className="text-lg font-bold text-white">Indus Global Service Nodes</h3>
              <p className="text-xs text-slate-400 mt-1">
                Active operations across North America, East Asia, Oceania &amp; South Asia.
              </p>

              <div className="grid grid-cols-2 gap-2.5 mt-5">
                {[
                  { flag: '🇺🇸', country: 'USA', sub: 'HQ: New York' },
                  { flag: '🇪🇺', country: 'Europe', sub: 'London • Paris • Berlin' },
                  { flag: '🇯🇵', country: 'Japan', sub: 'HQ: Tokyo' },
                  { flag: '🇰🇷', country: 'South Korea', sub: 'HQ: Seoul' },
                  { flag: '🇮🇳', country: 'Asia — India', sub: 'HQ: New Delhi' },
                  { flag: '🇨🇦', country: 'Canada & AU', sub: 'Ottawa • Canberra' },
                ].map((node) => (
                  <div
                    key={node.country}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2.5"
                  >
                    <span className="text-xl">{node.flag}</span>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-white block truncate">{node.country}</span>
                      <span className="text-[10px] text-emerald-300 block truncate">{node.sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Floating Object 1 (Top Right) */}
            <motion.div
              animate={{ y: [6, -10, 6], x: [0, 4, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute -top-2 right-2 z-30 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-4 py-3 shadow-lg items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block">RSPD Verified</span>
                <span className="text-[10px] text-slate-500">256-Bit Encrypted</span>
              </div>
            </motion.div>

            {/* Floating Object 2 (Bottom Left) */}
            <motion.div
              animate={{ y: [-6, 10, -6], x: [0, -4, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute -bottom-2 left-2 z-30 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-4 py-3 shadow-lg items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block">9 Global Regions</span>
                <span className="text-[10px] text-slate-500">45+ Active Cities</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Ticker 1: Global Telecom Companies */}
      <div className="w-full bg-slate-950 text-white border-y border-slate-800 py-3 overflow-hidden relative">
        <div className="flex w-max">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
            className="flex items-center gap-3 pr-3"
          >
            {[
              ...GLOBAL_COMPANIES_TICKER.filter((c) => c.sector === 'Telecom'),
              ...GLOBAL_COMPANIES_TICKER.filter((c) => c.sector === 'Telecom'),
            ].map((company, idx) => (
              <div
                key={`telecom-${company.name}-${idx}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 shrink-0"
              >
                <span className="text-base">{company.flag}</span>
                <span className="text-xs font-bold text-white whitespace-nowrap">{company.name}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Global Service Footprint Section (Scroll Animated) */}
      <section id="global-network" className="py-14 sm:py-20 px-4 sm:px-6 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
          >
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#007a3e]">
                Global Service Coverage
              </span>
              <h2 className="text-2xl sm:text-4xl font-display font-bold text-slate-900 tracking-tight">
                Featured Cities &amp; Global Network
              </h2>
              <p className="text-sm text-slate-600">
                Showing 2 primary cities on the homepage. Open the full directory to view all {ALL_CITIES_LIST.length} active cities and countries.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAllCitiesModal(true)}
              className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-[#007a3e] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-2 self-start lg:self-auto active:scale-95 shrink-0"
            >
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>View All Cities ({ALL_CITIES_LIST.length}+ Cities &amp; 9 Countries)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>

          {/* 2 Cities Preview on Homepage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredHomepageCountries.map((country, idx) => {
              const primaryCity = country.locations[0];
              return (
                <motion.div
                  key={country.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="rounded-3xl bg-slate-50/70 border border-slate-200/90 p-6 sm:p-7 flex flex-col gap-5 hover:shadow-lg hover:bg-white transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${country.accentGradient} text-white flex items-center justify-center text-2xl shadow-md shrink-0`}
                      >
                        {country.flag}
                      </div>
                      <div>
                        <span
                          className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border mb-1 ${country.pillBg}`}
                        >
                          {country.badge}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-slate-900">{country.name}</h3>
                        <p className="text-xs text-slate-500">{country.tagline}</p>
                      </div>
                    </div>
                  </div>

                  {/* Main Office / Headquarters Badge */}
                  <div className="px-3.5 py-2.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-xs font-bold truncate">{country.headquarters}</span>
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 shrink-0">
                      Headquarters
                    </span>
                  </div>

                  {/* Single Featured City Preview */}
                  <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#007a3e] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-slate-900 block">{primaryCity.name}</span>
                      <span className="text-xs text-slate-500 block">{primaryCity.detail}</span>
                    </div>
                  </div>

                  {/* Services Tags */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
                    {country.services.map((svc) => (
                      <span
                        key={svc}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {svc}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ticker 2: Global Mall & Retail Companies */}
      <div className="w-full bg-slate-900 text-white border-b border-slate-800 py-3 overflow-hidden relative">
        <div className="flex w-max">
          <motion.div
            animate={{ x: ['-50%', '0%'] }}
            transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
            className="flex items-center gap-3 pr-3"
          >
            {[
              ...GLOBAL_COMPANIES_TICKER.filter((c) => c.sector === 'Malls'),
              ...GLOBAL_COMPANIES_TICKER.filter((c) => c.sector === 'Malls'),
            ].map((company, idx) => (
              <div
                key={`mall-${company.name}-${idx}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 shrink-0"
              >
                <span className="text-base">{company.flag}</span>
                <span className="text-xs font-bold text-white whitespace-nowrap">{company.name}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Core Sectors Section (Scroll Animated) */}
      <section id="sectors" className="py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto flex flex-col gap-2"
          >
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#007a3e]">
              Enterprise Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
              Turnkey Execution Across 4 Core Sectors
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Building2,
                title: 'Luxury Hospitality & Clubs',
                desc: 'Acoustic engineering, bespoke interiors, culinary lines & licensed bar operations.',
              },
              {
                icon: Layers,
                title: 'Central MEP & HVAC',
                desc: 'Industrial air decontamination, climate engineering & fire-safety compliance.',
              },
              {
                icon: Cpu,
                title: 'Smart 5G & Fiber Nodes',
                desc: 'High-availability enterprise connectivity & automated security telemetry.',
              },
              {
                icon: Landmark,
                title: 'Treasury & Legal Governance',
                desc: 'RSPD Protocol settlements, court notarization & multi-tier statutory licensing.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col gap-3"
                >
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#007a3e] border border-emerald-200/80 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Login CTA Banner (Scroll Animated) */}
      <section id="security" className="px-4 sm:px-6 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl border border-slate-800"
        >
          <div className="flex flex-col gap-2 max-w-xl">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400">
              Authorized Partner Gateway
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold">
              Ready to Access Your Indus Operator Portal?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sign in with your Operator ID and Security Key to view live project milestones, commercial licenses, treasury statements, and agreement records.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToLogin}
            className="px-6 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg transition-all cursor-pointer flex items-center gap-2 shrink-0 active:scale-95"
          >
            <LogIn className="w-4 h-4" />
            <span>Proceed to Operator Login</span>
          </button>
        </motion.div>
      </section>

      {/* Distinct Home Page Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 px-4 sm:px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>© 2026 Indus Limited • Global Commercial &amp; Infrastructure Operations</span>
          <span>USA • Canada • Europe • Japan • South Korea • Australia • India (Capital Main Offices)</span>
        </div>
      </footer>

      {/* View All 35+ Cities & Countries Modal */}
      {showAllCitiesModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/70">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#007a3e] block">
                  Complete Global Directory
                </span>
                <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900">
                  All Active Cities &amp; Countries ({ALL_CITIES_LIST.length} Cities • 9 Regions)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAllCitiesModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:px-6 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="Search city, state, or country (e.g., New York, Tokyo, London, Seoul, Delhi)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="overflow-y-auto p-4 sm:p-6">
              {filteredCitiesList.length > 0 ? (
                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                    <span className="col-span-1">#</span>
                    <span className="col-span-4 sm:col-span-3">City</span>
                    <span className="col-span-4 sm:col-span-3">Country / Region</span>
                    <span className="hidden sm:block sm:col-span-3">State / Province</span>
                    <span className="col-span-3 sm:col-span-2 text-right">Office</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {filteredCitiesList.map((item, idx) => (
                      <div
                        key={`${item.country}-${item.city}-${idx}`}
                        className={`grid grid-cols-12 gap-2 px-4 py-3 items-center text-xs ${
                          item.isHq ? 'bg-emerald-50/40' : 'bg-white hover:bg-slate-50/80'
                        }`}
                      >
                        <span className="col-span-1 font-mono text-[11px] font-bold text-slate-400">
                          {idx + 1}
                        </span>
                        <span className="col-span-4 sm:col-span-3 font-bold text-slate-900 truncate">
                          {item.city}
                        </span>
                        <span className="col-span-4 sm:col-span-3 font-semibold text-slate-700 flex items-center gap-1.5 truncate">
                          <span>{item.flag}</span>
                          <span className="truncate">{item.country}</span>
                        </span>
                        <span className="hidden sm:block sm:col-span-3 text-slate-500 truncate">
                          {item.region}
                        </span>
                        <span className="col-span-3 sm:col-span-2 text-right">
                          {item.isHq ? (
                            <span className="inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                              Main HQ
                            </span>
                          ) : (
                            <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              Active Hub
                            </span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center text-xs text-slate-500">
                  No matching cities or countries found.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
