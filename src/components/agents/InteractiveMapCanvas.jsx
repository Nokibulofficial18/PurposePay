import React, { useState } from 'react';
import {
  Plus,
  Minus,
  Navigation,
  BadgeCheck,
  Clock,
  ArrowRight,
  Footprints,
  Compass,
} from 'lucide-react';
import DemoBanner from '../common/DemoBanner';
import LiquidityBadge from './LiquidityBadge';
import Button from '../common/Button';
import { getLiquidityBandMeta } from '../../utils/formatters';
import { usePurposePay } from '../../context/PurposePayContext';

const USER_SVG_X = 460;
const USER_SVG_Y = 312;

export default function InteractiveMapCanvas({
  agents = [],
  selectedAgent,
  onSelectAgent,
  onReserveAgent,
}) {
  const { language, isBn, tr, bnNum } = usePurposePay();
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom((z) => Math.min(1.3, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const handleReset = () => setZoom(1);

  const targetSvgX = selectedAgent ? selectedAgent.mapCoords.x * 10 : null;
  const targetSvgY = selectedAgent ? selectedAgent.mapCoords.y * 6.5 : null;
  const midSvgX = targetSvgX !== null ? (USER_SVG_X + targetSvgX) / 2 : 0;
  const midSvgY = targetSvgY !== null ? (USER_SVG_Y + targetSvgY) / 2 : 0;

  return (
    <div className="relative w-full h-[450px] sm:h-[540px] lg:h-[620px] rounded-3xl bg-[#060A13] border border-white/12 overflow-hidden shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.09)] select-none">
      {/* Top Floating Cartographic HUD */}
      <div className="absolute top-3.5 left-3.5 right-14 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto">
          <DemoBanner compact />
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0E1526]/92 text-ink-primary border border-white/10 backdrop-blur-md">
          <Compass className="w-3.5 h-3.5 text-sky-electric" />
          <span>
            {tr(
              'Dhaka · Mohakhali – Gulshan Link – Badda',
              'ঢাকা · মহাখালী – গুলশান লিংক – বাড্ডা করিডোর'
            )}
          </span>
          <span className="hidden sm:inline text-ink-subtle font-mono text-[10px]">
            {tr('23.78°N 90.41°E', '২৩.৭৮°উঃ ৯০.৪১°পূঃ')}
          </span>
        </span>
      </div>

      {/* Right Map Zoom / Recenter Controls */}
      <div className="absolute top-3.5 right-3.5 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label={tr('Zoom in map', 'ম্যাপ বড় করুন')}
          className="w-8 h-8 rounded-xl bg-[#0E1526]/90 hover:bg-card-hover border border-white/12 shadow-specular flex items-center justify-center text-ink-primary transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label={tr('Zoom out map', 'ম্যাপ ছোট করুন')}
          className="w-8 h-8 rounded-xl bg-[#0E1526]/90 hover:bg-card-hover border border-white/12 shadow-specular flex items-center justify-center text-ink-primary transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label={tr('Recenter map', 'নিজের অবস্থানে ফিরুন')}
          title={tr('Recenter on your location', 'আপনার অবস্থানে কেন্দ্র করুন')}
          className="w-8 h-8 rounded-xl bg-[#0E1526]/90 hover:bg-card-hover border border-white/12 shadow-specular flex items-center justify-center text-sky-electric transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Interactive Stylized Dhaka Dark Vector Canvas */}
      <div
        className="w-full h-full transition-transform duration-300 ease-out origin-center"
        style={{ transform: `scale(${zoom})` }}
      >
        <svg
          viewBox="0 0 1000 650"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          role="img"
          aria-label={tr(
            'Interactive Dhaka Cash-Out Agent Map',
            'ঢাকার ইন্টারেক্টিভ ক্যাশ-আউট এজেন্ট ম্যাপ'
          )}
        >
          <defs>
            <pattern id="dhaka_grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke="rgba(148,163,184,0.055)"
                strokeWidth="1"
              />
            </pattern>
            <radialGradient id="user_radius" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
              <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lake_water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#091B32" />
              <stop offset="50%" stopColor="#0C2440" />
              <stop offset="100%" stopColor="#08182C" />
            </linearGradient>
          </defs>

          <rect width="1000" height="650" fill="#070B15" />
          <rect width="1000" height="650" fill="url(#dhaka_grid)" />

          {/* Urban Neighborhood Blocks */}
          <g fill="#0D1425" stroke="rgba(255,255,255,0.035)" strokeWidth="1">
            <rect x="65" y="75" width="185" height="125" rx="12" />
            <rect x="285" y="90" width="215" height="120" rx="12" />
            <rect x="85" y="240" width="175" height="150" rx="12" />
            <rect x="300" y="248" width="205" height="152" rx="12" />
            <rect x="115" y="428" width="215" height="145" rx="12" />
            <rect x="368" y="435" width="192" height="140" rx="12" />
            <rect x="698" y="88" width="225" height="155" rx="12" />
            <rect x="712" y="282" width="220" height="168" rx="12" />
            <rect x="688" y="478" width="235" height="125" rx="12" />
          </g>

          {/* Gulshan-Badda Lake */}
          <path
            d="M 565 0 C 590 120, 555 210, 595 315 C 630 405, 585 510, 540 650 L 648 650 C 682 515, 708 405, 670 305 C 635 215, 668 110, 642 0 Z"
            fill="url(#lake_water)"
            stroke="#38BDF8"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />

          {/* Secondary Neighborhood Roads */}
          <g stroke="#182238" strokeWidth="5.5" fill="none" strokeLinecap="round">
            <path d="M 40 218 L 960 255" />
            <path d="M 140 55 L 210 610" />
            <path d="M 382 45 L 340 615" />
            <path d="M 790 35 L 822 625" />
            <path d="M 75 415 L 935 455" />
          </g>

          {/* Major Dhaka Arterial Highways */}
          <g stroke="#22304C" strokeWidth="12" fill="none" strokeLinecap="round">
            <path d="M 275 0 L 240 650" />
            <path d="M 255 280 L 960 245" />
            <path d="M 760 0 L 795 650" />
          </g>
          <g stroke="#394E79" strokeWidth="1.8" strokeDasharray="7 8" fill="none">
            <path d="M 275 0 L 240 650" />
            <path d="M 255 280 L 960 245" />
            <path d="M 760 0 L 795 650" />
          </g>

          {/* Link Road Bridge Deck */}
          <line
            x1="572"
            y1="264"
            x2="665"
            y2="259"
            stroke="#475E8E"
            strokeWidth="14"
            strokeLinecap="butt"
          />

          {/* Area & Landmark Typography (Bilingual!) */}
          <g
            fill="rgba(148,163,184,0.55)"
            fontSize={isBn ? '12.5' : '11.5'}
            fontWeight="700"
            letterSpacing={isBn ? '0.3' : '1.3'}
            fontFamily="Hind Siliguri, Plus Jakarta Sans, Inter, sans-serif"
          >
            <text x="298" y="180">
              {tr('MOHAKHALI WIRELESS', 'মহাখালী ওয়্যারলেস')}
            </text>
            <text x="112" y="152">
              {tr('TB GATE · ICDDR,B', 'টিবি গেট · আইসিডিডিআর,বি')}
            </text>
            <text x="452" y="502">
              {tr('NIKETAN', 'নিকেতন')}
            </text>
            <text x="135" y="520">
              {tr('TEJGAON LINK', 'তেজগাঁও লিংক')}
            </text>
            <text x="805" y="172">
              {tr('MIDDLE BADDA', 'মধ্য বাড্ডা')}
            </text>
            <text x="808" y="382">
              {tr('MERUL BADDA · BRACU', 'মেরুল বাড্ডা · ব্র্যাকইউ')}
            </text>
            <text x="582" y="190" fill="rgba(56,189,248,0.65)" fontSize={isBn ? '11.5' : '10.5'}>
              {tr('GULSHAN LAKE', 'গুলশান লেক')}
            </text>
          </g>

          {/* Concentric 250m & 500m Walking Radar Rings */}
          <circle cx={USER_SVG_X} cy={USER_SVG_Y} r="205" fill="url(#user_radius)" />
          <circle
            cx={USER_SVG_X}
            cy={USER_SVG_Y}
            r="105"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="4 5"
          />
          <circle
            cx={USER_SVG_X}
            cy={USER_SVG_Y}
            r="205"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.3"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
          <text
            x={USER_SVG_X + 110}
            y={USER_SVG_Y - 6}
            fill="rgba(56,189,248,0.5)"
            fontSize="10"
            fontWeight="700"
          >
            {tr('250m', '২৫০ মি.')}
          </text>
          <text
            x={USER_SVG_X + 158}
            y={USER_SVG_Y - 118}
            fill="rgba(56,189,248,0.5)"
            fontSize="10"
            fontWeight="700"
          >
            {tr('500m WALK ZONE', '৫০০ মি. হাঁটার সীমা')}
          </text>

          {/* Dynamic Walking Path Route Line to Selected Agent */}
          {selectedAgent && targetSvgX !== null && (
            <g>
              <line
                x1={USER_SVG_X}
                y1={USER_SVG_Y}
                x2={targetSvgX}
                y2={targetSvgY}
                stroke="#38BDF8"
                strokeOpacity="0.22"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <line
                x1={USER_SVG_X}
                y1={USER_SVG_Y}
                x2={targetSvgX}
                y2={targetSvgY}
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeDasharray="6 6"
                className="animate-dash-flow"
              />
              <g transform={`translate(${midSvgX}, ${midSvgY})`}>
                <rect
                  x="-50"
                  y="-11"
                  width="100"
                  height="22"
                  rx="11"
                  fill="#0B1325"
                  stroke="#38BDF8"
                  strokeOpacity="0.6"
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  fill="#38BDF8"
                  fontSize="10"
                  fontWeight="700"
                >
                  {isBn
                    ? `${bnNum(selectedAgent.walkMinutes)} মি. · ${bnNum(
                        selectedAgent.distanceMeters
                      )} মি.`
                    : `${selectedAgent.walkMinutes}m · ${selectedAgent.distanceMeters}m`}
                </text>
              </g>
            </g>
          )}

          {/* User Live Pin */}
          <g transform={`translate(${USER_SVG_X}, ${USER_SVG_Y})`}>
            <circle r="20" fill="#38BDF8" fillOpacity="0.2" />
            <circle r="8.5" fill="#38BDF8" stroke="#090B14" strokeWidth="3" />
            <rect
              x="-44"
              y="13"
              width="88"
              height="21"
              rx="6"
              fill="#090B14"
              stroke="#38BDF8"
              strokeOpacity="0.5"
            />
            <text
              x="0"
              y="27"
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="10"
              fontWeight="800"
            >
              {tr('YOU · LIVE', 'আপনি · লাইভ')}
            </text>
          </g>
        </svg>

        {/* Interactive HTML Overlay Markers */}
        {agents.map((agent) => {
          const meta = getLiquidityBandMeta(agent.liquidityBand, language);
          const active = selectedAgent?.id === agent.id;

          return (
            <button
              key={agent.id}
              type="button"
              onClick={() => onSelectAgent?.(agent)}
              style={{
                left: `${agent.mapCoords.x}%`,
                top: `${agent.mapCoords.y}%`,
              }}
              aria-label={`${tr(agent.shopName, agent.shopNameBn)} — ${meta.label}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none ${
                active ? 'z-20 scale-110' : 'z-10 hover:scale-110'
              } transition-transform duration-150`}
            >
              {agent.isOpen && (
                <span
                  className="absolute inset-0 rounded-full animate-ping opacity-35"
                  style={{ backgroundColor: meta.colorHex }}
                />
              )}

              <div
                className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-full border shadow-xl transition-all ${
                  active
                    ? 'bg-[#0D1528] border-sky-electric text-white ring-4 ring-sky-electric/25'
                    : 'bg-[#10182B]/95 border-white/20 text-ink-primary'
                } ${!agent.isOpen ? 'opacity-50' : ''}`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: meta.colorHex }}
                />
                <span className="text-[11px] font-extrabold num-tabular whitespace-nowrap">
                  {agent.liquidityBand === 'HIGH'
                    ? tr('>৳20k', '>৳২০হা.')
                    : agent.liquidityBand === 'MEDIUM'
                    ? tr('৳5k–20k', '৳৫–২০হা.')
                    : tr('<৳5k', '<৳৫হা.')}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Legend + Selected Agent Glass Dock */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-end justify-between gap-2.5 pointer-events-none">
        <div className="pointer-events-auto px-3.5 py-2 rounded-2xl bg-[#0D1425]/92 backdrop-blur-md border border-white/12 shadow-specular flex flex-wrap items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-ink-primary font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-liquidity-high" />
            {tr('High (>৳20k)', 'উচ্চ (>৳২০হা.)')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-primary font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-liquidity-medium" />
            {tr('Med (৳5k–20k)', 'মাঝারি (৳৫–২০হা.)')}
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-primary font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-liquidity-low" />
            {tr('Low (<৳5k)', 'স্বল্প (<৳৫হা.)')}
          </span>
        </div>

        {selectedAgent && (
          <div className="pointer-events-auto w-full sm:w-auto sm:min-w-[330px] p-3.5 rounded-2xl bg-[#11192E]/95 backdrop-blur-xl border border-sky-electric/45 shadow-2xl flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs sm:text-sm font-extrabold text-white truncate">
                  {tr(selectedAgent.shopName, selectedAgent.shopNameBn)}
                </p>
                {selectedAgent.isVerified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-liquidity-high shrink-0" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <LiquidityBadge band={selectedAgent.liquidityBand} showRange={false} size="sm" />
                <span className="text-[11px] text-ink-primary font-semibold inline-flex items-center gap-1 num-tabular">
                  <Footprints className="w-3 h-3 text-purpose-light" />
                  {isBn
                    ? `${bnNum(selectedAgent.distanceMeters)} মি.`
                    : `${selectedAgent.distanceMeters}m`}
                </span>
                <span className="text-[11px] text-ink-muted inline-flex items-center gap-1 num-tabular">
                  <Clock className="w-3 h-3 text-sky-electric" />
                  {tr(selectedAgent.freshness, selectedAgent.freshnessBn)}
                </span>
              </div>
            </div>
            <Button
              variant="sky"
              size="sm"
              disabled={!selectedAgent.isOpen}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={() => onReserveAgent?.(selectedAgent)}
            >
              {selectedAgent.isOpen ? tr('Reserve', 'রিজার্ভ') : tr('Closed', 'বন্ধ')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
