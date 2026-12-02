import { ArrowRight } from 'lucide-react';
import { SteinerStickAnalysis } from '../types/ceph';

interface SteinerSticksPanelProps {
  steiner: SteinerStickAnalysis;
}

function showNum(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

function withUnit(value: number, unit: string): string {
  return unit === '°' ? `${showNum(value)}°` : `${showNum(value)} ${unit}`;
}

const HOLDAWAY_PLAIN: Record<SteinerStickAnalysis['holdawayStatus'], string> = {
  'Ideal Holdaway Balance (1:1)': 'Chin and lower tooth match',
  'Acceptable Chin–Incisor Balance': 'Chin and lower tooth are close',
  'L1 Protrusive Relative to Chin': 'Lower tooth is ahead of the chin',
  'Prominent Chin / Retrusive L1': 'Chin is ahead of the lower tooth',
};

export function SteinerSticksPanel({ steiner }: SteinerSticksPanelProps) {
  const { current, anbCompromise, planned } = steiner;
  const holdawayOk =
    steiner.holdawayStatus === 'Ideal Holdaway Balance (1:1)' ||
    steiner.holdawayStatus === 'Acceptable Chin–Incisor Balance';

  return (
    <section
      aria-label="Steiner stick"
      className="print-panel-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.05)] sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="inline-block rounded-lg bg-sky-50 px-2.5 py-1 text-sm font-extrabold tracking-tight text-sky-900 ring-1 ring-sky-700/15 sm:text-base">
            Steiner Stick &amp; Planned Incisor Position
          </h2>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-600">
            Each front tooth has two numbers. They are not one value. Millimetres say how far
            forward the tooth sits. Degrees say how much it is tipped. A decimal such as 4.5 mm
            is simply four and a half millimetres.
          </p>
        </div>
        <div
          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
            holdawayOk
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {HOLDAWAY_PLAIN[steiner.holdawayStatus]}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SteinerChevronCard
          title="1. Current"
          data={current}
          subtitle="Present tracing"
        />
        <SteinerChevronCard
          title={`2. ANB Compromise (${showNum(current.anb)}°)`}
          data={anbCompromise}
          subtitle="Steiner acceptable compromise"
        />
        <SteinerChevronCard
          title="3. Planned Incisor Position"
          data={planned}
          subtitle={`U1 ${signedDelta(steiner.deltaU1Mm)} mm · L1 ${signedDelta(steiner.deltaL1Mm)} mm`}
          emphasis
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-3 font-semibold">Reading</th>
              <th className="px-3 py-2 font-semibold">Now</th>
              <th className="px-3 py-2 font-semibold">Usual for this jaw</th>
              <th className="px-3 py-2 font-semibold">Goal</th>
            </tr>
          </thead>
          <tbody className="text-slate-800">
            <StickRow
              label="Upper tooth, how far"
              unit="mm"
              now={current.u1NaMm}
              usual={anbCompromise.u1NaMm}
              goal={planned.u1NaMm}
            />
            <StickRow
              label="Upper tooth, tilt"
              unit="°"
              now={current.u1NaDeg}
              usual={anbCompromise.u1NaDeg}
              goal={planned.u1NaDeg}
            />
            <StickRow
              label="Lower tooth, how far"
              unit="mm"
              now={current.l1NbMm}
              usual={anbCompromise.l1NbMm}
              goal={planned.l1NbMm}
            />
            <StickRow
              label="Lower tooth, tilt"
              unit="°"
              now={current.l1NbDeg}
              usual={anbCompromise.l1NbDeg}
              goal={planned.l1NbDeg}
            />
            <tr className="border-b border-slate-100">
              <th className="py-2.5 pr-3 font-semibold text-slate-700">Chin (Pog–NB)</th>
              <td className="px-3 py-2.5 font-mono tabular-nums">{showNum(current.pogNbMm)} mm</td>
              <td className="px-3 py-2.5 font-mono tabular-nums text-slate-500">same chin</td>
              <td className="px-3 py-2.5 font-mono tabular-nums">{showNum(planned.pogNbMm)} mm</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <PlainCard title="Now" lines={steiner.currentSummary} />
        <PlainCard title={`Usual goal for ANB ${showNum(current.anb)}°`} lines={steiner.anbCompromiseSummary} />
        <PlainCard title="Final goal" lines={steiner.plannedSummary} emphasis />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <MoveCard
          title="Upper tooth"
          action={steiner.u1PlanAction}
          now={`${showNum(current.u1NaMm)} mm · ${showNum(current.u1NaDeg)}°`}
          goal={`${showNum(planned.u1NaMm)} mm · ${showNum(planned.u1NaDeg)}°`}
          note={steiner.u1PlanInference}
        />
        <MoveCard
          title="Lower tooth"
          action={steiner.l1PlanAction}
          now={`${showNum(current.l1NbMm)} mm · ${showNum(current.l1NbDeg)}°`}
          goal={`${showNum(planned.l1NbMm)} mm · ${showNum(planned.l1NbDeg)}°`}
          note={steiner.l1PlanInference}
        />
      </div>

      <p className="rounded-lg border border-teal-700/20 bg-teal-50/50 px-3.5 py-3 text-xs leading-relaxed text-slate-700">
        {steiner.overallFeasibility}
      </p>
    </section>
  );
}

function StickRow({
  label,
  unit,
  now,
  usual,
  goal,
}: {
  label: string;
  unit: string;
  now: number;
  usual: number;
  goal: number;
}) {
  return (
    <tr className="border-b border-slate-100">
      <th className="py-2.5 pr-3 font-semibold text-slate-700">{label}</th>
      <td className="px-3 py-2.5 font-mono tabular-nums">{withUnit(now, unit)}</td>
      <td className="px-3 py-2.5 font-mono tabular-nums">{withUnit(usual, unit)}</td>
      <td className="px-3 py-2.5 font-mono font-semibold tabular-nums text-[#117F73]">
        {withUnit(goal, unit)}
      </td>
    </tr>
  );
}

function PlainCard({
  title,
  lines,
  emphasis = false,
}: {
  title: string;
  lines: [string, string];
  emphasis?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-3 ${
        emphasis ? 'border-teal-700/30 bg-teal-50/40' : 'border-slate-200 bg-slate-50/60'
      }`}
    >
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{title}</div>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-800">{lines[0]}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{lines[1]}</p>
    </div>
  );
}

function signedDelta(n: number): string {
  const r = Math.round(n * 10) / 10;
  if (Math.abs(r) < 0.05) return '0';
  const body = Number.isInteger(Math.abs(r)) ? `${Math.abs(r)}` : Math.abs(r).toFixed(1);
  return r > 0 ? `+${body}` : `-${body}`;
}

function SteinerChevronCard({
  title,
  subtitle,
  data,
  emphasis = false,
}: {
  title: string;
  subtitle: string;
  data: SteinerStickAnalysis['current'];
  emphasis?: boolean;
}) {
  const stroke = emphasis ? '#0F766E' : '#64748B';
  return (
    <div
      className={`rounded-lg border p-3 ${
        emphasis ? 'border-teal-700/35 bg-teal-50/45' : 'border-slate-200 bg-slate-50/55'
      }`}
    >
      <div className="text-[11px] font-bold text-slate-800">{title}</div>
      <div className="text-[10px] font-medium text-slate-500">{subtitle}</div>
      <svg
        viewBox="0 0 180 112"
        className="mt-2 h-28 w-full"
        role="img"
        aria-label={`${title} Steiner chevron`}
      >
        {/* Classic Steiner Chevron (<) + horizontal reference bar */}
        <polyline
          points="132,18 68,52 132,86"
          fill="none"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <line x1="68" y1="52" x2="146" y2="52" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 2" />

        {/* ANB at chevron apex */}
        <text x="58" y="55" textAnchor="end" className="fill-slate-800 font-mono text-[10px] font-bold">
          ANB {showNum(data.anb)}°
        </text>

        {/* Upper Incisor (U1-NA): mm & degrees */}
        <text x="96" y="24" textAnchor="end" className="fill-slate-700 font-mono text-[10px] font-semibold">
          {showNum(data.u1NaMm)} mm
        </text>
        <text x="136" y="24" textAnchor="start" className="fill-teal-800 font-mono text-[10px] font-semibold">
          {showNum(data.u1NaDeg)}°
        </text>
        <text x="108" y="12" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
          U1–NA
        </text>

        {/* Lower Incisor (L1-NB): mm & degrees */}
        <text x="96" y="84" textAnchor="end" className="fill-slate-700 font-mono text-[10px] font-semibold">
          {showNum(data.l1NbMm)} mm
        </text>
        <text x="136" y="84" textAnchor="start" className="fill-teal-800 font-mono text-[10px] font-semibold">
          {showNum(data.l1NbDeg)}°
        </text>
        <text x="108" y="100" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
          L1–NB
        </text>

        {/* Chin (Pog-NB) */}
        <text x="14" y="102" textAnchor="start" className="fill-slate-600 font-mono text-[9px] font-medium">
          Pog–NB {showNum(data.pogNbMm)} mm
        </text>
      </svg>
    </div>
  );
}

function MoveCard({
  title,
  action,
  now,
  goal,
  note,
}: {
  title: string;
  action: string;
  now: string;
  goal: string;
  note: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-900">{title}</span>
        <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-[#117F73] ring-1 ring-teal-700/15">
          {action}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-700">
        <span>{now}</span>
        <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
        <span className="font-semibold text-[#117F73]">{goal}</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-700">{note}</p>
    </div>
  );
}
