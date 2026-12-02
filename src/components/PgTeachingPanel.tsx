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
            <h2 className="inline-block rounded-lg bg-indigo-50 px-2.5 py-1 text-sm font-extrabold tracking-tight text-indigo-900 ring-1 ring-indigo-700/15 sm:text-base">
              MDS PG Viva &amp; Chairside Case Presentation
            </h2>
            <p className="mt-1 text-[11px] text-slate-500">
              Proffit&apos;s Envelope of Discrepancy, point-wise case summary, and simple exam viva questions.
            </p>
          </div>
        </div>
        <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-800">
          Beta Angle ~{diagnosis.betaAngleEstimate}° · Jarabak {diagnosis.jarabakRatioPct}%
        </span>
      </div>

      {/* Proffit's Envelope (Original + Individualized) */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50/70 to-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Proffit&apos;s Envelope of Discrepancy (6th Ed. + Skeletal Anchorage)
          </h3>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
            ANB {values.anb}° · FMA {values.fma}° · U1 {diagnosis.steinerStick.deltaU1Mm >= 0 ? `+${diagnosis.steinerStick.deltaU1Mm}` : diagnosis.steinerStick.deltaU1Mm} mm · L1 {diagnosis.steinerStick.deltaL1Mm >= 0 ? `+${diagnosis.steinerStick.deltaL1Mm}` : diagnosis.steinerStick.deltaL1Mm} mm
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <OriginalProffitEnvelopeSvg />
          <IndividualizedProffitEnvelopeSvg
            anb={values.anb}
            fma={values.fma}
            deltaU1Mm={diagnosis.steinerStick.deltaU1Mm}
            deltaL1Mm={diagnosis.steinerStick.deltaL1Mm}
            pathway={diagnosis.pathway}
          />
        </div>

        {/* Clean 4-ring legend */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 text-[10px] font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-teal-800">
            <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
            Ortho Only (~7 mm ret / ~3 mm adv)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-sky-800">
            <span className="h-2 w-2 rounded-full bg-[#0284C7]" />
            TADs / Skeletal Anch. (+2–4 mm)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
            <span className="h-2 w-2 rounded-full bg-[#D97706]" />
            Growth Mod (~5 mm)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-rose-800">
            <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
            Surgery (~10–12+ mm)
          </span>
        </div>
      </div>

      {/* Point-Wise Chairside Presentation */}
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

function OriginalProffitEnvelopeSvg() {
  // Asymmetric Proffit 6th Ed. Envelope around the upper/lower incisor center (cx=148, cy=82):
  // More retraction/posterior latitude (left) than labial advancement (right),
  // and more extrusion (down) than intrusion (up), expanded by TADs.
  const cx = 148;
  const cy = 82;
  return (
    <div className="rounded-lg border border-slate-200/80 bg-white p-3">
      <div className="text-[11px] font-bold text-slate-800">
        1. Original Proffit Envelope (6th Ed. Reference)
      </div>
      <div className="text-[10px] text-slate-500">
        Asymmetric anatomical limits (mm) around ideal incisor position
      </div>
      <svg
        viewBox="0 0 280 158"
        className="mt-2 h-36 w-full"
        role="img"
        aria-label="Original Proffit Envelope of Discrepancy 6th Edition"
      >
        {/* Axes */}
        <line x1="16" y1={cy} x2="264" y2={cy} stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={cx} y1="12" x2={cx} y2="146" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />

        {/* 4. Outer: Orthognathic Surgery (asymmetric: large posterior/anterior & vertical) */}
        <path
          d={`M ${cx - 118} ${cy} C ${cx - 118} ${cy - 62}, ${cx + 98} ${cy - 62}, ${cx + 98} ${cy} C ${cx + 98} ${cy + 62}, ${cx - 118} ${cy + 62}, ${cx - 118} ${cy} Z`}
          fill="#FFF1F2"
          fillOpacity="0.6"
          stroke="#FB7185"
          strokeWidth="1.3"
          strokeDasharray="5 3"
        />

        {/* 3. Middle: Growth Modification */}
        <path
          d={`M ${cx - 88} ${cy} C ${cx - 88} ${cy - 44}, ${cx + 72} ${cy - 44}, ${cx + 72} ${cy} C ${cx + 72} ${cy + 46}, ${cx - 88} ${cy + 46}, ${cx - 88} ${cy} Z`}
          fill="#FFFBEB"
          fillOpacity="0.7"
          stroke="#FBBF24"
          strokeWidth="1.3"
        />

        {/* 2. TADs / Skeletal Anchorage (expands retraction & intrusion) */}
        <path
          d={`M ${cx - 64} ${cy} C ${cx - 64} ${cy - 32}, ${cx + 46} ${cy - 28}, ${cx + 46} ${cy} C ${cx + 46} ${cy + 30}, ${cx - 64} ${cy + 32}, ${cx - 64} ${cy} Z`}
          fill="#E0F2FE"
          fillOpacity="0.75"
          stroke="#0284C7"
          strokeWidth="1.3"
          strokeDasharray="3 2"
        />

        {/* 1. Inner: Conventional Ortho Alone (more retraction -7mm than advancement +3mm) */}
        <path
          d={`M ${cx - 42} ${cy} C ${cx - 42} ${cy - 16}, ${cx + 24} ${cy - 16}, ${cx + 24} ${cy} C ${cx + 24} ${cy + 22}, ${cx - 42} ${cy + 22}, ${cx - 42} ${cy} Z`}
          fill="#CCFBF1"
          fillOpacity="0.9"
          stroke="#0F766E"
          strokeWidth="1.5"
        />

        {/* Center Incisor Reference Dot */}
        <circle cx={cx} cy={cy} r="3.5" fill="#0F172A" />

        {/* Axis labels */}
        <text x="14" y={cy - 4} className="fill-slate-500 font-mono text-[8px]">Retract (−)</text>
        <text x="266" y={cy - 4} textAnchor="end" className="fill-slate-500 font-mono text-[8px]">Advance (+)</text>
        <text x={cx + 4} y="16" className="fill-slate-500 font-mono text-[8px]">Intrude (+)</text>
        <text x={cx + 4} y="150" className="fill-slate-500 font-mono text-[8px]">Extrude (−)</text>
      </svg>
    </div>
  );
}

function IndividualizedProffitEnvelopeSvg({
  anb,
  fma,
  deltaU1Mm,
  deltaL1Mm,
  pathway,
}: {
  anb: number;
  fma: number;
  deltaU1Mm: number;
  deltaL1Mm: number;
  pathway: DiagnosticResult['pathway'];
}) {
  // Customized to THIS patient's entered values
  const anbDev = Math.abs(anb - 2);
  const fmaDev = Math.max(0, fma - 31);
  const toothNeed = Math.max(Math.abs(deltaU1Mm), Math.abs(deltaL1Mm) * 1.4);
  const severityScore = Math.min(10, anbDev * 0.95 + fmaDev * 0.35 + toothNeed * 0.25);

  const dir = anb >= 2 ? 1 : -1;
  const cx = 140;
  const cy = 82;

  const normR =
    pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery'
      ? Math.max(88, Math.min(108, 82 + (severityScore - 6) * 6))
      : severityScore <= 2.8
      ? (severityScore / 2.8) * 30
      : severityScore <= 4.8
      ? 34 + ((severityScore - 2.8) / 2.0) * 20
      : 58 + ((severityScore - 4.8) / 2.0) * 22;

  const dotX = cx + dir * normR;
  const dotY = cy - Math.min(26, fmaDev * 2.5 + (normR / 114) * 12);

  const zoneColor =
    pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery'
      ? '#E11D48'
      : pathway === 'Growth Modification / Functional Therapy (if growing)'
      ? '#D97706'
      : severityScore > 2.8
      ? '#0284C7'
      : '#0F766E';

  const envelopeVerdict =
    pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery'
      ? `Outside camouflage & TAD limits (ANB ${anb}°, FMA ${fma}°): falls in Orthognathic Surgery envelope.`
      : pathway === 'Growth Modification / Functional Therapy (if growing)'
      ? `Moderate skeletal discrepancy (ANB ${anb}°): within Growth Modification envelope if growing.`
      : severityScore > 2.8
      ? `Borderline camouflage (U1 ${deltaU1Mm > 0 ? `+${deltaU1Mm}` : deltaU1Mm} mm, L1 ${deltaL1Mm > 0 ? `+${deltaL1Mm}` : deltaL1Mm} mm): Skeletal Anchorage (TADs) expands orthodontic limits.`
      : `Mild discrepancy (ANB ${anb}°): comfortably within Conventional Orthodontics envelope.`;

  return (
    <div className="rounded-lg border border-teal-700/20 bg-white p-3">
      <div className="text-[11px] font-bold text-[#0F766E]">
        2. Individualized Patient Envelope
      </div>
      <div className="text-[10px] text-slate-500">
        Plotted from entered ANB ({anb}°), FMA ({fma}°) &amp; Steiner tooth deltas
      </div>
      <svg
        viewBox="0 0 280 158"
        className="mt-2 h-36 w-full"
        role="img"
        aria-label="Individualized Patient Proffit Envelope of Discrepancy"
      >
        <defs>
          <radialGradient id="envOuter" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFF1F2" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFE4E6" stopOpacity="0.85" />
          </radialGradient>
          <radialGradient id="envMid" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0.85" />
          </radialGradient>
          <radialGradient id="envTad" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.9" />
          </radialGradient>
          <radialGradient id="envInner" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#F0FDFA" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#CCFBF1" stopOpacity="0.95" />
          </radialGradient>
        </defs>

        <line x1="18" y1={cy} x2="262" y2={cy} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={cx} y1="10" x2={cx} y2="144" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />

        <ellipse cx={cx} cy={cy} rx="116" ry="66" fill="url(#envOuter)" stroke="#FDA4AF" strokeWidth="1.4" strokeDasharray="5 3" />
        <ellipse cx={cx} cy={cy} rx="84" ry="48" fill="url(#envMid)" stroke="#FBBF24" strokeWidth="1.3" />
        <ellipse cx={cx} cy={cy} rx="58" ry="34" fill="url(#envTad)" stroke="#38BDF8" strokeWidth="1.4" strokeDasharray="3 2" />
        <ellipse cx={cx} cy={cy} rx="34" ry="20" fill="url(#envInner)" stroke="#2DD4BF" strokeWidth="1.5" />

        <circle cx={dotX} cy={dotY} r="10" fill={zoneColor} fillOpacity="0.2" />
        <circle cx={dotX} cy={dotY} r="5.5" fill={zoneColor} stroke="#FFFFFF" strokeWidth="2" />

        <text x="16" y="150" className="fill-slate-400 font-mono text-[8.5px] font-medium">
          Class III (−)
        </text>
        <text x="264" y="150" textAnchor="end" className="fill-slate-400 font-mono text-[8.5px] font-medium">
          Class II (+)
        </text>
      </svg>

      <p className="mt-1.5 rounded-md border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-[11px] leading-snug text-slate-700">
        {envelopeVerdict}
      </p>
    </div>
  );
}
