import React, { useState, useMemo } from 'react';
import {
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Map as MapIcon,
  List,
  MapPinOff,
  Banknote,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import InteractiveMapCanvas from '../components/agents/InteractiveMapCanvas';
import AgentCard from '../components/agents/AgentCard';
import ReservationModal from '../components/agents/ReservationModal';
import ActiveReservationBanner from '../components/agents/ActiveReservationBanner';
import DemoBanner from '../components/common/DemoBanner';
import EmptyState from '../components/common/EmptyState';
import { canBandCoverAmount } from '../utils/formatters';

const LIQUIDITY_RANK = { HIGH: 3, MEDIUM: 2, LOW: 1 };

export default function AgentFinder() {
  const { isBn, tr, bnNum, fmtBDT, agents } = usePurposePay();

  const [searchQuery, setSearchQuery] = useState('');
  const [minPayoutAmount, setMinPayoutAmount] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('DISTANCE');
  const [mobileView, setMobileView] = useState('SPLIT_LIST');
  const [selectedAgent, setSelectedAgent] = useState(agents[0] || null);
  const [modalAgent, setModalAgent] = useState(null);

  const filteredAgents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minAmt = Number(minPayoutAmount) || 0;

    return agents
      .filter((agent) => {
        if (q) {
          const matchesEn =
            agent.shopName.toLowerCase().includes(q) ||
            agent.area.toLowerCase().includes(q) ||
            agent.landmark.toLowerCase().includes(q);
          const matchesBn =
            (agent.shopNameBn || '').includes(q) ||
            (agent.areaBn || '').includes(q) ||
            (agent.landmarkBn || '').includes(q);
          if (!matchesEn && !matchesBn) return false;
        }
        if (openOnly && !agent.isOpen) return false;
        if (verifiedOnly && !agent.isVerified) return false;
        if (minAmt > 0 && !canBandCoverAmount(agent.liquidityBand, minAmt)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'LIQUIDITY') {
          const rankDiff = LIQUIDITY_RANK[b.liquidityBand] - LIQUIDITY_RANK[a.liquidityBand];
          if (rankDiff !== 0) return rankDiff;
        }
        return a.distanceMeters - b.distanceMeters;
      });
  }, [agents, searchQuery, minPayoutAmount, openOnly, verifiedOnly, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setMinPayoutAmount('');
    setOpenOnly(false);
    setVerifiedOnly(false);
    setSortBy('DISTANCE');
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-primary">
            {tr(
              'Liquidity-Aware Cash-Out Agent Finder',
              'ক্যাশ-তারল্য ভিত্তিক নিকটস্থ এজেন্ট অনুসন্ধান'
            )}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            {tr(
              'Verify physical cash availability before walking over and lock a 15-minute cash reservation.',
              'দোকানে হেঁটে যাওয়ার আগেই নগদ ক্যাশ থাকার নিশ্চয়তা দেখুন এবং ১৫ মিনিটের জন্য ক্যাশ রিজার্ভ করুন।'
            )}
          </p>
        </div>
        <DemoBanner
          compact
          label="Simulated Demo Liquidity — Round 1 Prototype"
          labelBn="সিমুলেটেড ডেমো তারল্য — রাউন্ড ১ প্রোটোটাইপ"
        />
      </div>

      {/* Privacy & Agent Safety Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#111C30] to-[#171D2E] border border-sky-electric/25 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-sky-electric/15 border border-sky-electric/30 flex items-center justify-center text-sky-electric shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="text-xs leading-relaxed">
          <p className="font-bold text-ink-primary">
            {tr(
              'Why PurposePay Shows Safe Liquidity Bands — Never Exact Drawer Figures',
              'কেন পারপাস-পে ক্যাশ ড্রয়ারের সঠিক টাকার বদলে নিরাপদ তারল্য ব্যান্ড দেখায়'
            )}
          </p>
          <p className="text-ink-muted mt-0.5">
            {isBn ? (
              <>
                দোকানে ঠিক কত টাকা ক্যাশ আছে তা প্রকাশ করলে এমএফএস এজেন্টরা ছিনতাই বা ডাকাতির ঝুঁকিতে পড়তে পারেন। তাই নিরাপদ ব্যান্ড (
                <span className="text-liquidity-high font-semibold">উচ্চ &gt;৳২০ হাজার</span>,{' '}
                <span className="text-liquidity-medium font-semibold">মাঝারি ৳৫–২০ হাজার</span>,{' '}
                <span className="text-liquidity-low font-semibold">স্বল্প &lt;৳৫ হাজার</span>) দেখিয়ে এজেন্টের নিরাপত্তা ও আপনার সফল ক্যাশ-আউট উভয়ই নিশ্চিত করা হয়।
              </>
            ) : (
              <>
                Displaying exact cash holdings exposes neighborhood MFS shopkeepers to robbery risk. Safe bands (
                <span className="text-liquidity-high font-semibold">High &gt;৳20k</span>,{' '}
                <span className="text-liquidity-medium font-semibold">Medium ৳5k–20k</span>,{' '}
                <span className="text-liquidity-low font-semibold">Low &lt;৳5k</span>) protect agent safety while guaranteeing your withdrawal won’t fail.
              </>
            )}
          </p>
        </div>
      </div>

      {/* Active Reservation Strip */}
      <ActiveReservationBanner />

      {/* Filter & Smart Amount Controls */}
      <div className="p-4 rounded-2xl surface-elevated space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr(
                'Search Mohakhali, Badda, Niketan, shop name...',
                'মহাখালী, বাড্ডা, নিকেতন বা দোকানের নাম খুঁজুন...'
              )}
              aria-label={tr('Search by area or shop name', 'এলাকা বা দোকানের নাম দিয়ে খুঁজুন')}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-canvas border border-white/10 focus:border-sky-electric focus:outline-none text-xs sm:text-sm text-ink-primary"
            />
          </div>

          {/* Smart Payout Filter */}
          <div className="md:col-span-4 relative">
            <Banknote className="w-4 h-4 text-sky-electric absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              min="0"
              step="500"
              value={minPayoutAmount}
              onChange={(e) => setMinPayoutAmount(e.target.value)}
              placeholder={tr(
                'Can pay me at least ৳ (e.g. 10000)',
                'কমপক্ষে কত টাকা তুলবেন ৳ (যেমন ১০০০০)'
              )}
              aria-label={tr('Can pay me at least amount in BDT', 'সর্বনিম্ন ক্যাশ-আউট পরিমাণ')}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-canvas border border-sky-electric/30 focus:border-sky-electric focus:outline-none text-xs sm:text-sm font-semibold text-ink-primary num-tabular"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-3 relative">
            <SlidersHorizontal className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label={tr('Sort agents', 'এজেন্ট সাজান')}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-canvas border border-white/10 focus:border-purpose focus:outline-none text-xs sm:text-sm font-semibold text-ink-primary"
            >
              <option value="DISTANCE" className="bg-sidebar">
                {tr('Sort: Nearest Distance', 'ক্রম: সবচেয়ে কাছে')}
              </option>
              <option value="LIQUIDITY" className="bg-sidebar">
                {tr('Sort: Highest Liquidity', 'ক্রম: সর্বোচ্চ ক্যাশ তারল্য')}
              </option>
            </select>
          </div>
        </div>

        {/* Filter Pills & Quick Smart Amount Chips */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOpenOnly((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                openOnly
                  ? 'bg-liquidity-high/15 text-liquidity-high border-liquidity-high/40'
                  : 'bg-canvas text-ink-muted hover:text-ink-primary border-white/10'
              }`}
            >
              {openOnly ? tr('✓ Open Now', '✓ এখন খোলা') : tr('Open Now', 'এখন খোলা')}
            </button>

            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                verifiedOnly
                  ? 'bg-purpose/15 text-purpose-light border-purpose/40'
                  : 'bg-canvas text-ink-muted hover:text-ink-primary border-white/10'
              }`}
            >
              {verifiedOnly
                ? tr('✓ Verified Agents Only', '✓ শুধু ভেরিফায়েড এজেন্ট')
                : tr('Verified Agents Only', 'শুধু ভেরিফায়েড এজেন্ট')}
            </button>

            {[10000, 22000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() =>
                  setMinPayoutAmount((prev) => (Number(prev) === amt ? '' : String(amt)))
                }
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border num-tabular transition-colors ${
                  Number(minPayoutAmount) === amt
                    ? 'bg-sky-electric/20 text-sky-electric border-sky-electric/45'
                    : 'bg-canvas text-ink-muted hover:text-ink-primary border-white/10'
                }`}
              >
                ≥ {fmtBDT(amt)}
              </button>
            ))}
          </div>

          <span className="text-xs text-ink-muted num-tabular">
            {isBn ? (
              <>
                মোট {bnNum(agents.length)}টির মধ্যে{' '}
                <strong className="text-ink-primary">{bnNum(filteredAgents.length)}টি</strong> নিকটস্থ এজেন্ট দেখাচ্ছে
              </>
            ) : (
              <>
                Showing <strong className="text-ink-primary">{filteredAgents.length}</strong> of{' '}
                {agents.length} nearby agents
              </>
            )}
          </span>
        </div>
      </div>

      {/* Mobile Segmented Toggle: Map View | List View */}
      <div className="lg:hidden grid grid-cols-2 p-1 rounded-2xl bg-card border border-white/10">
        <button
          type="button"
          onClick={() => setMobileView('SPLIT_LIST')}
          className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            mobileView === 'SPLIT_LIST'
              ? 'bg-purpose text-white shadow-purpose-glow'
              : 'text-ink-muted hover:text-ink-primary'
          }`}
        >
          <List className="w-4 h-4" />
          <span>
            {tr(
              `List View (${filteredAgents.length})`,
              `তালিকা ভিউ (${bnNum(filteredAgents.length)})`
            )}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView('MAP')}
          className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
            mobileView === 'MAP'
              ? 'bg-sky-electric text-canvas shadow-sky-glow'
              : 'text-ink-muted hover:text-ink-primary'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>{tr('Map View', 'ম্যাপ ভিউ')}</span>
        </button>
      </div>

      {/* Desktop Split Layout / Mobile Segmented Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className={`lg:col-span-5 space-y-3 ${
            mobileView === 'MAP' ? 'hidden lg:block' : 'block'
          }`}
        >
          {filteredAgents.length === 0 ? (
            <EmptyState
              icon={<MapPinOff className="w-6 h-6" />}
              title={tr('No matching MFS agents nearby', 'কাছাকাছি কোনো মিলে যাওয়া এজেন্ট নেই')}
              description={tr(
                'No agents match this minimum cash-out amount or filter combination. Try lowering the payout filter or resetting.',
                'এই সর্বনিম্ন টাকার পরিমাণ বা ফিল্টারের সাথে কোনো এজেন্ট মেলেনি। টাকার পরিমাণ কমিয়ে দেখুন অথবা ফিল্টার রিসেট করুন।'
              )}
              actionLabel={tr('Reset All Filters', 'সব ফিল্টার রিসেট করুন')}
              onAction={handleResetFilters}
            />
          ) : (
            filteredAgents.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                isSelected={selectedAgent?.id === agent.id}
                onSelect={(agt) => {
                  setSelectedAgent(agt);
                }}
                onReserve={(agt) => {
                  setSelectedAgent(agt);
                  setModalAgent(agt);
                }}
              />
            ))
          )}
        </div>

        <div
          className={`lg:col-span-7 lg:sticky lg:top-20 ${
            mobileView === 'SPLIT_LIST' ? 'hidden lg:block' : 'block'
          }`}
        >
          <InteractiveMapCanvas
            agents={filteredAgents}
            selectedAgent={
              filteredAgents.some((a) => a.id === selectedAgent?.id)
                ? selectedAgent
                : filteredAgents[0] || null
            }
            onSelectAgent={(agt) => setSelectedAgent(agt)}
            onReserveAgent={(agt) => setModalAgent(agt)}
          />
        </div>
      </div>

      <ReservationModal
        agent={modalAgent}
        isOpen={Boolean(modalAgent)}
        onClose={() => setModalAgent(null)}
      />
    </div>
  );
}
