import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  SlidersHorizontal,
  MapPinOff,
  ShieldCheck,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import { usePurposePay } from '../context/PurposePayContext';
import InteractiveMapCanvas from '../components/agents/InteractiveMapCanvas';
import AgentCard from '../components/agents/AgentCard';
import ReservationModal from '../components/agents/ReservationModal';
import ActiveReservationBanner from '../components/agents/ActiveReservationBanner';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import { FlipGroup } from '../components/common/MotionPrimitives';
import { canBandCoverAmount } from '../utils/formatters';

const LIQUIDITY_RANK = { HIGH: 3, MEDIUM: 2, LOW: 1 };
const QUICK_CASH_AMOUNTS = [2000, 5000, 10000, 22000];

/*
 * Agent Finder organized top-to-bottom across the full available workspace width:
 * 1. Amount & location filters at top (aligned to the exact same left/right edges as map & grid).
 * 2. Full-width interactive Dhaka map immediately below (~304px desktop height; compact + expandable on mobile).
 * 3. Filtered result count + responsive comparison card grid (3 cols when >=300px usable card width, 2 on medium, 1 on phones).
 * 4. Steady map <-> card sync: selecting a card highlights its pin; selecting a pin highlights the card without jumping
 *    scroll and surfaces a "View agent" action that smoothly takes the user to that card.
 */
export default function AgentFinder() {
  const [searchParams] = useSearchParams();
  const { isBn, tr, bnNum, fmtBDT, agents } = usePurposePay();

  const [minPayoutAmount, setMinPayoutAmount] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('DISTANCE');
  const [mobileMapExpanded, setMobileMapExpanded] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(agents[0] || null);
  const [highlightedAgentId, setHighlightedAgentId] = useState(null);
  const [modalAgent, setModalAgent] = useState(null);
  const [reservingAgentId, setReservingAgentId] = useState(null);

  const amountInputRef = useRef(null);
  const highlightTimerRef = useRef(null);

  // When arriving from Home "Cash out" (/agents?cashout=1), focus the cash amount input
  useEffect(() => {
    if (searchParams.get('cashout') === '1' || searchParams.get('reserve') === '1') {
      requestAnimationFrame(() => {
        amountInputRef.current?.focus({ preventScroll: true });
      });
    }
  }, [searchParams]);

  useEffect(
    () => () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    },
    []
  );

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

  const activeSecondaryFiltersCount =
    (openOnly ? 1 : 0) + (verifiedOnly ? 1 : 0) + (sortBy !== 'DISTANCE' ? 1 : 0);

  const hasAnyActiveFilter =
    Boolean(minPayoutAmount) || Boolean(searchQuery.trim()) || activeSecondaryFiltersCount > 0;

  // Selecting either a card or a pin keeps the page scroll steady while updating selection
  const handleSelectAgent = (agent) => {
    setSelectedAgent(agent);
  };

  // Explicit "View agent" action on the map takes the user smoothly to the matching card
  const handleViewAgentCard = (agent) => {
    if (!agent) return;
    setSelectedAgent(agent);
    const cardEl = document.getElementById(`agent-card-${agent.id}`);
    if (cardEl && typeof cardEl.scrollIntoView === 'function') {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      cardEl.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'center',
      });
      cardEl.focus?.({ preventScroll: true });
      setHighlightedAgentId(agent.id);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => {
        setHighlightedAgentId(null);
      }, 1400);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setMinPayoutAmount('');
    setOpenOnly(false);
    setVerifiedOnly(false);
    setSortBy('DISTANCE');
  };

  const effectiveSelected = filteredAgents.some((a) => a.id === selectedAgent?.id)
    ? selectedAgent
    : filteredAgents[0] || null;

  return (
    <div className="space-y-5 w-full">
      {/* Page Heading */}
      <div data-stage="heading">
        <h1 className="page-heading text-ink">
          {tr('Find a Cash-Out Agent', 'ক্যাশ-আউট এজেন্ট খুঁজুন')}
        </h1>
        <p className="text-caption sm:text-body text-ink-muted mt-1">
          {tr(
            'Check approximate cash ranges nearby and ask a demo agent to confirm a 15-minute hold before walking over.',
            'কাছের দোকানে সম্ভাব্য ক্যাশ সীমা দেখুন এবং যাওয়ার আগে ডেমো এজেন্টের কাছে ১৫ মিনিটের হোল্ড নিশ্চিত করুন।'
          )}
        </p>
      </div>

      {/* Confirmed Reservation Hold Banner (rendered ONLY after reservation flow succeeds) */}
      <ActiveReservationBanner />

      {/* 1. Top Filters: Amount + Location + Secondary Filters */}
      <div data-stage="controls">
        <Card padding="p-4 sm:p-5" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          {/* How much cash do you need? */}
          <div className="md:col-span-6">
            <label
              htmlFor="cashout-need-input"
              className="block text-body font-semibold text-ink mb-1.5"
            >
              {tr('How much cash do you need?', 'আপনার কত টাকা ক্যাশ প্রয়োজন?')}
            </label>
            <div className="relative">
              <span
                className="absolute left-4 top-1/2 -translate-y-1/2 text-title font-semibold text-brand-ink select-none"
                aria-hidden="true"
              >
                ৳
              </span>
              <input
                ref={amountInputRef}
                id="cashout-need-input"
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="search"
                min="0"
                step="500"
                value={minPayoutAmount}
                onChange={(e) => setMinPayoutAmount(e.target.value)}
                placeholder={tr('Enter amount (e.g. 10000)', 'টাকার পরিমাণ লিখুন (যেমন ১০০০০)')}
                className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body font-semibold text-ink placeholder:text-ink-muted placeholder:font-normal num-tabular"
              />
            </div>
          </div>

          {/* Location or shop name */}
          <div className="md:col-span-6">
            <label
              htmlFor="agent-location-input"
              className="block text-body font-medium text-ink mb-1.5"
            >
              {tr('Location or shop name', 'এলাকা বা দোকানের নাম')}
            </label>
            <div className="relative">
              <MapPin
                className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="agent-location-input"
                type="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr(
                  'Mohakhali, Badda, Niketan, shop name...',
                  'মহাখালী, বাড্ডা, নিকেতন বা দোকানের নাম...'
                )}
                className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-row bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body text-ink placeholder:text-ink-muted"
              />
            </div>
          </div>
        </div>

        {/* Quick Cash Chips + Secondary "Filters" Toggle */}
        <div className="space-y-2.5 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
          <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
            {QUICK_CASH_AMOUNTS.map((amt) => {
              const active = Number(minPayoutAmount) === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() =>
                    setMinPayoutAmount((prev) => (Number(prev) === amt ? '' : String(amt)))
                  }
                  aria-pressed={active}
                  className={`press-scale min-h-[40px] px-2 sm:px-3.5 py-1.5 rounded-full text-micro sm:text-caption font-medium border num-tabular ${
                    active
                      ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                      : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                  }`}
                >
                  {fmtBDT(amt)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            {hasAnyActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="press-scale inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-full text-caption font-medium text-ink-muted hover:text-ink hover:bg-surface-sunken"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tr('Reset', 'রিসেট')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              className={`press-scale inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full text-caption font-medium border ${
                filtersOpen || activeSecondaryFiltersCount > 0
                  ? 'bg-brand-soft text-brand-ink border-brand/30'
                  : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tr('Filters', 'ফিল্টার')}</span>
              {activeSecondaryFiltersCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-surface-ink text-ink-inverse text-micro num-tabular">
                  {bnNum(activeSecondaryFiltersCount)}
                </span>
              )}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-fast ${
                  filtersOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Smoothly Collapsible Secondary Filters */}
        <div className="collapse-grid" data-open={filtersOpen}>
          <div className="collapse-inner">
            <div className="pt-3 border-t border-line space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setOpenOnly((v) => !v)}
                  aria-pressed={openOnly}
                  className={`press-scale min-h-[40px] px-3.5 py-1.5 rounded-full text-caption font-medium border ${
                    openOnly
                      ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                      : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                  }`}
                >
                  {openOnly ? tr('✓ Open now', '✓ এখন খোলা') : tr('Open now', 'এখন খোলা')}
                </button>

                <button
                  type="button"
                  onClick={() => setVerifiedOnly((v) => !v)}
                  aria-pressed={verifiedOnly}
                  className={`press-scale min-h-[40px] px-3.5 py-1.5 rounded-full text-caption font-medium border ${
                    verifiedOnly
                      ? 'bg-surface-ink text-ink-inverse border-surface-ink'
                      : 'bg-surface-card text-ink border-line-strong hover:bg-surface-sunken'
                  }`}
                >
                  {verifiedOnly
                    ? tr('✓ Verified agents only', '✓ শুধু ভেরিফায়েড এজেন্ট')
                    : tr('Verified agents only', 'শুধু ভেরিফায়েড এজেন্ট')}
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label={tr('Sort agents', 'এজেন্ট সাজান')}
                  className="min-h-[42px] px-3.5 py-1.5 rounded-full bg-surface-card border border-line-strong focus:border-ink focus:outline-none text-body sm:text-caption font-medium text-ink"
                >
                  <option value="DISTANCE">
                    {tr('Sort: Nearest first', 'ক্রম: সবচেয়ে কাছে')}
                  </option>
                  <option value="LIQUIDITY">
                    {tr('Sort: Highest cash band', 'ক্রম: সর্বোচ্চ ক্যাশ ব্যান্ড')}
                  </option>
                </select>
              </div>

              <p className="text-caption text-ink-muted flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-positive shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {tr(
                    'Approximate cash bands (High >৳20k, Medium ৳5k–20k, Low <৳5k) show where cash may be available. Exact drawer totals stay hidden until the demo agent confirms your request.',
                    'আনুমানিক ক্যাশ ব্যান্ড (উচ্চ >৳২০হা., মাঝারি ৳৫–২০হা., স্বল্প <৳৫হা.) থেকে কোথায় ক্যাশ পাওয়া যেতে পারে তা দেখানো হয়। ডেমো এজেন্ট নিশ্চিত না করা পর্যন্ত হোল্ড তৈরি হয় না।'
                  )}
                </span>
              </p>
            </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 2. Full-Width Interactive Map Immediately Below Filters */}
      <div data-stage="map">
        <InteractiveMapCanvas
          agents={filteredAgents}
          selectedAgent={effectiveSelected}
          onSelectAgent={handleSelectAgent}
          onViewAgent={handleViewAgentCard}
          mobileExpanded={mobileMapExpanded}
          onToggleMobileExpanded={() => setMobileMapExpanded((v) => !v)}
        />
      </div>

      {/* 3. Filtered Result Count + Responsive FLIP Comparison Card Grid Directly Below Map */}
      <section aria-label={tr('Nearby agents', 'কাছের এজেন্ট তালিকা')} className="space-y-3.5">
        <div
          data-stage="secondary"
          data-testid="agent-results-header"
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <p className="text-body font-semibold text-ink num-tabular">
            {isBn ? (
              <>
                <span>{bnNum(filteredAgents.length)}টি সম্ভাব্য এজেন্ট</span>
                {Number(minPayoutAmount) > 0 && (
                  <span className="font-normal text-caption text-ink-muted ml-2">
                    ({fmtBDT(minPayoutAmount)} পাওয়া যেতে পারে · ডেমো এজেন্ট নিশ্চিত করবেন)
                  </span>
                )}
              </>
            ) : (
              <>
                <span>
                  {filteredAgents.length}{' '}
                  {filteredAgents.length === 1 ? 'possible match' : 'possible matches'}
                </span>
                {Number(minPayoutAmount) > 0 && (
                  <span className="font-normal text-caption text-ink-muted ml-2">
                    ({fmtBDT(minPayoutAmount)} may be available — confirmed by demo agent on request)
                  </span>
                )}
              </>
            )}
          </p>

          <span className="text-caption text-ink-muted">
            {sortBy === 'LIQUIDITY'
              ? tr('Sorted by highest cash band', 'সর্বোচ্চ ক্যাশ ব্যান্ড অনুসারে')
              : tr('Sorted by walking distance', 'হাঁটা দূরত্ব অনুসারে')}
          </span>
        </div>

        {filteredAgents.length === 0 ? (
          <EmptyState
            icon={<MapPinOff className="w-6 h-6" aria-hidden="true" />}
            title={tr('No matching agents nearby', 'কাছাকাছি কোনো মিলে যাওয়া এজেন্ট নেই')}
            description={tr(
              'Try lowering the cash amount or resetting your filters.',
              'টাকার পরিমাণ কমিয়ে দেখুন অথবা ফিল্টার রিসেট করুন।'
            )}
            actionLabel={tr('Reset filters', 'ফিল্টার রিসেট করুন')}
            onAction={handleResetFilters}
          />
        ) : (
          <FlipGroup
            data-testid="agent-results-grid"
            items={filteredAgents}
            getKey={(agent) => agent.id}
            className="grid grid-cols-1 md:grid-cols-2 min-[1376px]:grid-cols-3 gap-4 items-stretch"
            itemClassName="h-full min-w-0"
            renderItem={(agent) => (
              <AgentCard
                agent={agent}
                isSelected={effectiveSelected?.id === agent.id}
                isHighlighted={highlightedAgentId === agent.id}
                isReserving={reservingAgentId === agent.id}
                onSelect={handleSelectAgent}
                onReserve={(agt) => {
                  handleSelectAgent(agt);
                  setModalAgent(agt);
                }}
              />
            )}
          />
        )}
      </section>

      <ReservationModal
        agent={modalAgent}
        isOpen={Boolean(modalAgent)}
        defaultAmount={minPayoutAmount}
        onReservingChange={setReservingAgentId}
        onClose={() => setModalAgent(null)}
      />
    </div>
  );
}
