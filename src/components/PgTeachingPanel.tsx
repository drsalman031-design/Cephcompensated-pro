import { useState } from 'react';
import { Check, Copy, GraduationCap, MessageSquareQuote } from 'lucide-react';
import { CephValues, DiagnosticResult } from '../types/ceph';

interface PgTeachingPanelProps {
  values: CephValues;
  diagnosis: DiagnosticResult;
}

export function PgTeachingPanel({ values, diagnosis }: PgTeachingPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(diagnosis.casePresentation);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section
      aria-label="PG Viva and Case Presentation"
      className="print-panel-full rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 space-y-5"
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
              Proffit&apos;s Envelope of Discrepancy, exam-ready opening statement, and viva questions tailored to this case.
            </p>
          </div>
        </div>
        <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-800">
          Beta Angle ~{diagnosis.betaAngleEstimate}° · Jarabak {diagnosis.jarabakRatioPct}%
        </span>
      </div>

      {/* Proffit's Envelope + Chairside Presentation */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]">
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Proffit&apos;s Envelope of Discrepancy
          </h3>
          <ProffitEnvelopeSvg anb={values.anb} pathway={diagnosis.pathway} />
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-teal-700/20 bg-teal-50/45 p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-950">
                <MessageSquareQuote className="h-4 w-4 text-[#117F73]" aria-hidden="true" />
                <span>Chairside Case Presentation</span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="no-print inline-flex items-center gap-1 rounded-md border border-teal-700/20 bg-white px-2 py-1 text-[11px] font-semibold text-[#0F766E] hover:bg-teal-50 cursor-pointer"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
              {diagnosis.casePresentation}
            </p>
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
  const cx = 130;
  const cy = 78;
  const dotX = cx + dir * (dev / 9) * 62;
  const dotY = cy - (dev / 9) * 14;

  const zoneColor =
    pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery'
      ? '#BE123C'
      : pathway === 'Growth Modification / Functional Therapy (if growing)'
      ? '#B45309'
      : '#0F766E';

  return (
    <svg
      viewBox="0 0 260 156"
      className="mt-2 h-36 w-full"
      role="img"
      aria-label="Proffit Envelope of Discrepancy"
    >
      {/* Outer Ring: Orthognathic Surgery */}
      <ellipse
        cx={cx}
        cy={cy}
        rx="102"
        ry="62"
        fill="#FFF1F2"
        stroke="#FDA4AF"
        strokeWidth="1.2"
        strokeDasharray="4 2"
      />
      <text x={cx} y="27" textAnchor="middle" className="fill-rose-700 font-mono text-[8.5px] font-semibold">
        Orthognathic Surgery (Outer)
      </text>

      {/* Middle Ring: Growth Modification */}
      <ellipse
        cx={cx}
        cy={cy}
        rx="70"
        ry="42"
        fill="#FFFBEB"
        stroke="#FCD34D"
        strokeWidth="1.2"
      />
      <text x={cx} y="47" textAnchor="middle" className="fill-amber-800 font-mono text-[8.5px] font-semibold">
        Growth Modification (Middle)
      </text>

      {/* Inner Ring: Orthodontic Camouflage */}
      <ellipse
        cx={cx}
        cy={cy}
        rx="38"
        ry="22"
        fill="#F0FDFA"
        stroke="#5EEAD4"
        strokeWidth="1.3"
      />
      <text x={cx} y={cy + 3} textAnchor="middle" className="fill-teal-800 font-mono text-[8px] font-bold">
        Ortho Only
      </text>

      {/* Patient Marker */}
      <circle cx={dotX} cy={dotY} r="5" fill={zoneColor} stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x={dotX}
        y={dotY + 14}
        textAnchor="middle"
        fill={zoneColor}
        className="font-mono text-[8.5px] font-bold"
      >
        Case (ANB {anb}°)
      </text>

      <text x="16" y="148" className="fill-slate-400 font-mono text-[8px]">
        Class III (−)
      </text>
      <text x="244" y="148" textAnchor="end" className="fill-slate-400 font-mono text-[8px]">
        Class II (+)
      </text>
    </svg>
  );
}
