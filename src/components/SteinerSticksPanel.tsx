import { ArrowRight, BookOpen, CheckCircle2, Compass, Info, MoveHorizontal } from 'lucide-react';
import { SteinerStickAnalysis, SteinerStickValues } from '../types/ceph';

interface SteinerSticksPanelProps {
  steiner: SteinerStickAnalysis;
}

export function SteinerSticksPanel({ steiner }: SteinerSticksPanelProps) {
  const { current, anbCompromise, planned } = steiner;

  const holdawayTone =
    steiner.holdawayStatus === 'Ideal Holdaway Balance (1:1)' ||
    steiner.holdawayStatus === 'Acceptable Chin–Incisor Balance'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-amber-200 bg-amber-50 text-amber-800';

  return (
    <section
      aria-label="Steiner's Stick Analysis and Planned Incisor Position"
      className="print-panel-full rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 sm:text-base">
            Steiner&apos;s Stick Analysis &amp; Planned Incisor Position
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            3-step visual guide from patient&apos;s current teeth to the ideal treatment goal
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${holdawayTone}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {steiner.holdawayStatus} ({steiner.holdawayDiffMm >= 0 ? `+${steiner.holdawayDiffMm}` : steiner.holdawayDiffMm} mm)
          </span>
        </div>
      </div>

      {/* Simple "How to Read This" Key */}
      <div className="rounded-lg border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-700">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#117F73]" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-900">
              How to read each stick (each tooth has 2 simple numbers):
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-slate-600">
              <span>
                <strong className="text-slate-900">Top arm (U1):</strong> Upper incisor &mdash;{' '}
                <strong className="text-slate-800">mm</strong> = how far forward,{' '}
                <strong className="text-slate-800">°</strong> = tilt angle
              </span>
              <span>
                <strong className="text-slate-900">Bottom arm (L1):</strong> Lower incisor &mdash;{' '}
                <strong className="text-slate-800">mm</strong> = how far forward,{' '}
                <strong className="text-slate-800">°</strong> = tilt angle
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Stick Step-by-Step Chevron Diagram */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
        <SteinerChevronCard
          stepLabel="Step 1 · Patient Now"
          title="Current Patient"
          subtitle="Where the teeth sit right now"
          stick={current}
          summary={steiner.currentSummary}
          accent="slate"
        />
        <SteinerChevronCard
          stepLabel="Step 2 · Jaw Compromise"
          title={`ANB Compromise (${current.anb}°)`}
          subtitle="Standard Steiner target for this jaw gap"
          stick={anbCompromise}
          summary={steiner.anbCompromiseSummary}
          accent="sky"
        />
        <SteinerChevronCard
          stepLabel="Step 3 · Final Goal"
          title="Planned Position"
          subtitle={`Adjusted for chin depth (Pog–NB ${current.pogNbMm} mm)`}
          stick={planned}
          summary={steiner.plannedSummary}
          accent="teal"
        />
      </div>

      {/* Clear Planned Tooth Movement Summary */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          What Movement Is Needed? (Now &rarr; Final Goal)
        </h3>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {/* Upper Incisor Plan */}
          <div className="rounded-lg border border-slate-200/90 bg-slate-50/55 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">
                Upper Incisor (U1–NA)
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#117F73] ring-1 ring-teal-700/15">
                <MoveHorizontal className="h-3 w-3 shrink-0" aria-hidden="true" />
                {steiner.u1PlanAction}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-md border border-slate-200/80 bg-white px-3 py-2 text-[11.5px]">
              <div>
                <div className="text-[10.5px] font-medium text-slate-500">Forward Position</div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono font-semibold tabular-nums text-slate-900">
                  <span>{current.u1NaMm} mm</span>
                  <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  <span className="text-[#117F73]">{planned.u1NaMm} mm</span>
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-medium text-slate-500">Tilt Angle</div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono font-semibold tabular-nums text-slate-900">
                  <span>{current.u1NaDeg}°</span>
                  <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  <span className="text-[#117F73]">{planned.u1NaDeg}°</span>
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
              {steiner.u1PlanInference}
            </p>
          </div>

          {/* Lower Incisor Plan */}
          <div className="rounded-lg border border-slate-200/90 bg-slate-50/55 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">
                Lower Incisor (L1–NB &amp; Chin)
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#117F73] ring-1 ring-teal-700/15">
                <MoveHorizontal className="h-3 w-3 shrink-0" aria-hidden="true" />
                {steiner.l1PlanAction}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-md border border-slate-200/80 bg-white px-3 py-2 text-[11.5px]">
              <div>
                <div className="text-[10.5px] font-medium text-slate-500">Forward Position</div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono font-semibold tabular-nums text-slate-900">
                  <span>{current.l1NbMm} mm</span>
                  <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  <span className="text-[#117F73]">{planned.l1NbMm} mm</span>
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-medium text-slate-500">Tilt Angle</div>
                <div className="mt-0.5 flex items-center gap-1.5 font-mono font-semibold tabular-nums text-slate-900">
                  <span>{current.l1NbDeg}°</span>
                  <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  <span className="text-[#117F73]">{planned.l1NbDeg}°</span>
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
              {steiner.l1PlanInference}
            </p>
          </div>
        </div>

        {/* Feasibility & Textbook Reference */}
        <div className="rounded-lg border border-teal-700/20 bg-teal-50/45 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-teal-950">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#117F73]" aria-hidden="true" />
            <span>Is This Movement Safe? (Envelope Feasibility)</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {steiner.overallFeasibility}
          </p>
          <div className="mt-2 flex items-start gap-1.5 border-t border-teal-700/10 pt-2 text-[11px] text-teal-900/80">
            <BookOpen className="mt-0.5 h-3 w-3 shrink-0 text-[#117F73]" aria-hidden="true" />
            <span>
              <span className="font-semibold">Ref:</span> {steiner.reference}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function SteinerChevronCard({
  stepLabel,
  title,
  subtitle,
  stick,
  summary,
  accent,
}: {
  stepLabel: string;
  title: string;
  subtitle: string;
  stick: SteinerStickValues;
  summary: [string, string];
  accent: 'slate' | 'sky' | 'teal';
}) {
  const palette =
    accent === 'teal'
      ? {
          card: 'border-teal-700/35 bg-teal-50/35',
          badge: 'bg-teal-100/80 text-teal-900',
          title: 'text-teal-950',
          stroke: '#117F73',
          textPrimary: '#0F766E',
          divider: 'border-teal-700/15',
        }
      : accent === 'sky'
      ? {
          card: 'border-sky-200 bg-sky-50/30',
          badge: 'bg-sky-100/80 text-sky-900',
          title: 'text-sky-950',
          stroke: '#0284C7',
          textPrimary: '#0369A1',
          divider: 'border-sky-200/80',
        }
      : {
          card: 'border-slate-200 bg-slate-50/50',
          badge: 'bg-slate-200/80 text-slate-800',
          title: 'text-slate-900',
          stroke: '#334155',
          textPrimary: '#0F172A',
          divider: 'border-slate-200/80',
        };

  // Dynamic tilt offsets for authentic visual feedback on the chevron arms
  const upperTiltDx = Math.max(-18, Math.min(18, (stick.u1NaDeg - 22) * 0.85));
  const lowerTiltDx = Math.max(-18, Math.min(18, (stick.l1NbDeg - 25) * 0.85));

  // Classic Steiner Chevron geometry inside 200 x 156 SVG with safe label margins
  const apexX = 126;
  const apexY = 82;
  const topY = 30;
  const upperTipX = 76 - upperTiltDx * 0.55;
  const lowerTipX = 76 - lowerTiltDx * 0.55;
  const botY = 128;

  return (
    <div className={`rounded-xl border p-3.5 ${palette.card}`}>
      <div className="mb-2">
        <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${palette.badge}`}>
          {stepLabel}
        </span>
        <div className={`mt-1 text-xs font-bold ${palette.title}`}>{title}</div>
        <div className="text-[11px] text-slate-500">{subtitle}</div>
      </div>

      <svg
        viewBox="0 0 200 156"
        className="mx-auto block h-36 w-full max-w-[215px] select-none"
        role="img"
        aria-label={`${title} Steiner stick diagram`}
      >
        {/* Top ANB bar */}
        <line
          x1="56"
          y1="19"
          x2="156"
          y2="19"
          stroke={palette.stroke}
          strokeWidth="1.6"
        />
        <text
          x="106"
          y="13"
          textAnchor="middle"
          fill={palette.textPrimary}
          className="font-mono text-[10px] font-bold"
        >
          ANB {stick.anb}°
        </text>

        {/* Upper Chevron Stick (U1-NA) */}
        <line
          x1={upperTipX}
          y1={topY}
          x2={apexX}
          y2={apexY}
          stroke={palette.stroke}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Lower Chevron Stick (L1-NB) */}
        <line
          x1={apexX}
          y1={apexY}
          x2={lowerTipX}
          y2={botY}
          stroke={palette.stroke}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Horizontal midline reference at apex */}
        <line
          x1="54"
          y1={apexY}
          x2="160"
          y2={apexY}
          stroke="#CBD5E1"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle cx={apexX} cy={apexY} r="3" fill={palette.stroke} />

        {/* Upper Arm Labels (Left = U1 & mm forward, Right = Tilt angle) */}
        <text
          x="8"
          y="46"
          textAnchor="start"
          fill="#64748B"
          className="font-sans text-[9px] font-bold"
        >
          UPPER (U1)
        </text>
        <text
          x="8"
          y="58"
          textAnchor="start"
          fill={palette.textPrimary}
          className="font-mono text-[10.5px] font-bold"
        >
          {stick.u1NaMm} mm
        </text>
        <text
          x="137"
          y="69"
          textAnchor="start"
          fill={palette.textPrimary}
          className="font-mono text-[10.5px] font-bold"
        >
          {stick.u1NaDeg}°
        </text>

        {/* Lower Arm Labels (Left = L1 & mm forward, Right = Tilt angle) */}
        <text
          x="8"
          y="104"
          textAnchor="start"
          fill="#64748B"
          className="font-sans text-[9px] font-bold"
        >
          LOWER (L1)
        </text>
        <text
          x="8"
          y="116"
          textAnchor="start"
          fill={palette.textPrimary}
          className="font-mono text-[10.5px] font-bold"
        >
          {stick.l1NbMm} mm
        </text>
        <text
          x="137"
          y="102"
          textAnchor="start"
          fill={palette.textPrimary}
          className="font-mono text-[10.5px] font-bold"
        >
          {stick.l1NbDeg}°
        </text>

        {/* Bottom Pog-NB baseline */}
        <line
          x1="56"
          y1="140"
          x2="156"
          y2="140"
          stroke="#94A3B8"
          strokeWidth="1.2"
        />
        <text
          x="106"
          y="152"
          textAnchor="middle"
          fill="#475569"
          className="font-mono text-[9.5px] font-semibold"
        >
          Chin (Pog–NB): {stick.pogNbMm} mm
        </text>
      </svg>

      {/* Clear Labeled Value Table (so two numbers never feel cryptic) */}
      <div className="mt-2 rounded-lg border border-slate-200/80 bg-white/90 px-2.5 py-2 text-[11px]">
        <div className="grid grid-cols-3 gap-1 border-b border-slate-100 pb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          <span>Tooth</span>
          <span className="text-right">Forward</span>
          <span className="text-right">Tilt</span>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1 items-center">
          <span className="font-semibold text-slate-700">Upper (U1)</span>
          <span className="text-right font-mono font-bold tabular-nums text-slate-900">
            {stick.u1NaMm} mm
          </span>
          <span className="text-right font-mono font-bold tabular-nums text-slate-900">
            {stick.u1NaDeg}°
          </span>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1 items-center">
          <span className="font-semibold text-slate-700">Lower (L1)</span>
          <span className="text-right font-mono font-bold tabular-nums text-slate-900">
            {stick.l1NbMm} mm
          </span>
          <span className="text-right font-mono font-bold tabular-nums text-slate-900">
            {stick.l1NbDeg}°
          </span>
        </div>
      </div>

      {/* Two-Line Plain-English Summary Below Stick */}
      <div className={`mt-2.5 space-y-1 border-t pt-2 text-[11px] leading-snug text-slate-700 ${palette.divider}`}>
        <p>{summary[0]}</p>
        <p className="text-slate-600">{summary[1]}</p>
      </div>
    </div>
  );
}

