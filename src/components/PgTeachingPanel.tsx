import { GraduationCap, MessageSquareQuote } from 'lucide-react';
import { CephValues, DiagnosticResult } from '../types/ceph';

interface PgTeachingPanelProps {
  values: CephValues;
  diagnosis: DiagnosticResult;
}

export function PgTeachingPanel({ values, diagnosis }: PgTeachingPanelProps) {
  const presentationPoints = diagnosis.casePresentation
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const pointLabels = ['Skeletal & Vertical', 'Dentoalveolar & Compensation', 'Soft Tissue & Pathway'];

  return (
    <section
      aria-label="PG Viva and Case Presentation"
      className="print-panel-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.05)] sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-700/15">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              MDS PG Viva &amp; Chairside Case Presentation
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Proffit&apos;s Envelope of Discrepancy, point-wise case summary, and simple exam viva questions.
            </p>
          </div>
        </div>
        <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-800">
          Beta Angle ~{diagnosis.betaAngleEstimate}° · Jarabak {diagnosis.jarabakRatioPct}%
        </span>
      </div>

      {/* Proffit's Envelope + Point-Wise Chairside Presentation */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)]">
        <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50/70 to-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
              Proffit&apos;s Envelope of Discrepancy
            </h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
              ANB {values.anb}°
            </span>
          </div>
          <ProffitEnvelopeSvg anb={values.anb} pathway={diagnosis.pathway} />
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-teal-700/20 bg-teal-50/45 p-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal-950">
              <MessageSquareQuote className="h-4 w-4 text-[#117F73]" aria-hidden="true" />
              <span>Chairside Case Presentation</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
              {presentationPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#117F73]" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-slate-900">
                      {pointLabels[idx] ?? `Point ${idx + 1}`}:{' '}
                    </span>
                    {pt}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 border-t border-teal-700/10 pt-2 font-mono text-[11px] text-teal-900/80">
            Pathway: <span className="font-semibold">{diagnosis.pathway}</span>
          </div>
        </div>
      </div>

      {/* High-Yield Viva Q&As */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
          High-Yield PG Viva Voce Q&amp;A
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {diagnosis.vivaQAs.map((qa, idx) => (
            <div
              key={qa.id}
              className="rounded-lg border border-slate-200/90 bg-slate-50/50 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">
                  Q{idx + 1}. {qa.question}
                </span>
                <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-800">
                  {qa.topic}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{qa.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProffitEnvelopeSvg({
  anb,
  pathway,
}: {
  anb: number;
  pathway: DiagnosticResult['pathway'];
}) {
  // Map ANB deviation from ideal (2°) onto concentric envelope radii
  const dev = Math.min(9, Math.abs(anb - 2));
  const dir = anb >= 2 ? 1 : -1;
  const cx = 140;
  const cy = 78;
  const dotX = cx + dir * (dev / 9) * 76;
  const dotY = cy - (dev / 9) * 10;

  const zoneColor =
    pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery'
      ? '#E11D48'
      : pathway === 'Growth Modification / Functional Therapy (if growing)'
      ? '#D97706'
      : '#0F766E';

  return (
    <div className="mt-2 space-y-2">
      <svg
        viewBox="0 0 280 154"
        className="h-36 w-full"
        role="img"
        aria-label="Proffit Envelope of Discrepancy"
      >
        <defs>
          <radialGradient id="envOuter" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFF1F2" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFE4E6" stopOpacity="0.85" />
          </radialGradient>
          <radialGradient id="envMid" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0.9" />
          </radialGradient>
          <radialGradient id="envInner" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#F0FDFA" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#CCFBF1" stopOpacity="0.95" />
          </radialGradient>
        </defs>

        {/* Subtle axes */}
        <line x1="22" y1={cy} x2="258" y2={cy} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={cx} y1="12" x2={cx} y2="144" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />

        {/* Outer Ring: Orthognathic Surgery */}
        <ellipse
          cx={cx}
          cy={cy}
          rx="114"
          ry="64"
          fill="url(#envOuter)"
          stroke="#FDA4AF"
          strokeWidth="1.4"
          strokeDasharray="5 3"
        />

        {/* Middle Ring: Growth Modification */}
        <ellipse
          cx={cx}
          cy={cy}
          rx="78"
          ry="44"
          fill="url(#envMid)"
          stroke="#FBBF24"
          strokeWidth="1.4"
        />

        {/* Inner Ring: Orthodontic Camouflage */}
        <ellipse
          cx={cx}
          cy={cy}
          rx="42"
          ry="24"
          fill="url(#envInner)"
          stroke="#2DD4BF"
          strokeWidth="1.6"
        />

        {/* Soft halo + Patient Marker */}
        <circle cx={dotX} cy={dotY} r="10" fill={zoneColor} fillOpacity="0.18" />
        <circle cx={dotX} cy={dotY} r="5.5" fill={zoneColor} stroke="#FFFFFF" strokeWidth="2" />

        {/* Axis labels */}
        <text x="20" y="148" className="fill-slate-400 font-mono text-[8.5px] font-medium">
          Class III (−)
        </text>
        <text x="260" y="148" textAnchor="end" className="fill-slate-400 font-mono text-[8.5px] font-medium">
          Class II (+)
        </text>
      </svg>

      {/* Clean non-overlapping legend pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-semibold">
        <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-teal-800">
          <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
          Ortho Only
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
          <span className="h-2 w-2 rounded-full bg-[#D97706]" />
          Growth Mod
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-rose-800">
          <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
          Surgery
        </span>
      </div>
    </div>
  );
}
