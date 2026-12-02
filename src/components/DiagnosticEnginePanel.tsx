import {
  AlertOctagon,
  AlertTriangle,
  ArrowRightLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  ListChecks,
  MinusCircle,
  ShieldAlert,
} from 'lucide-react';
import { CephValues, DiagnosticResult, PointWiseItem } from '../types/ceph';
import { PARAMETER_META } from '../utils/cephEngine';

interface DiagnosticEnginePanelProps {
  values: CephValues;
  diagnosis: DiagnosticResult;
}

export function DiagnosticEnginePanel({
  values,
  diagnosis,
}: DiagnosticEnginePanelProps) {
  const statusStyle = getCompensationBadgeStyle(diagnosis.compensationTone);
  const { compensationInference } = diagnosis;

  return (
    <section
      aria-label="Clinical Diagnostic and Compensation Engine"
      className="print-panel-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.05)] sm:p-6 space-y-6"
    >
      {/* 1. Primary Diagnostic Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200/80 bg-gradient-to-r from-slate-50/90 via-white to-teal-50/45 p-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-slate-500">
            Clinical Diagnosis
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl text-balance">
            {diagnosis.primaryBannerTitle}
          </h2>
          <p className="text-xs text-slate-600">
            {diagnosis.skeletalDriver} · {diagnosis.facialType} (Facial Axis {values.facialAxis}°) · Corrected ANB {diagnosis.correctedAnb}° · H-Angle {values.holdawayH}°
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${statusStyle.box}`}
        >
          {statusStyle.icon}
          <span>{diagnosis.compensationStatus}</span>
        </div>
      </div>

      {/* 2. Triple Compensation Index Meters (Numeric summary only — zero repeated prose) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <GaugeCard
          title="Skeletal Compensation Index"
          value={diagnosis.skeletalCompensationIndex}
          accentColor="#6366F1"
          subMeta={`ANB ${values.anb}° · FMA ${values.fma}° · Björk ${compensationInference.bjorkSum}°`}
        />
        <GaugeCard
          title="Dental Compensation Index"
          value={diagnosis.dentalCompensationIndex}
          accentColor="#117F73"
          subMeta={`U1–SN ${values.u1Sn}° · IMPA ${values.impa}°`}
        />
        <GaugeCard
          title="Soft Tissue Masking Index"
          value={diagnosis.softTissueMaskingIndex}
          accentColor="#0284C7"
          subMeta={`NLA ${values.nla}° · UL Thickness ${values.uLipThickness} mm`}
        />
      </div>

      {/* 3. Detailed Point-Wise Compensation Inference */}
      <div className="space-y-5 border-t border-slate-100 pt-5">
        <div>
          <h3 className="inline-block rounded-lg bg-teal-50 px-2.5 py-1 text-sm font-extrabold tracking-tight text-[#0F766E] ring-1 ring-teal-700/15">
            What is compensating?
          </h3>
          <p className="mt-1 text-[11px] text-slate-500">
            Full point-wise breakdown of skeletal, dental, and soft tissue compensation.
          </p>
        </div>

        {/* Point 1: Skeletal-to-Skeletal */}
        <PointWiseSection
          title="1. Skeletal-to-Skeletal Compensation"
          meta={`Björk Sum ${compensationInference.bjorkSum}° (${compensationInference.bjorkDirection})`}
          items={compensationInference.skeletalToSkeletal}
        />

        {/* Point 2: Skeletal-to-Dental */}
        <PointWiseSection
          title="2. Skeletal-to-Dental Compensation"
          meta="Jaw Base → Upper & Lower Incisor Tilt"
          items={compensationInference.skeletalToDental}
        />

        {/* Point 3: Soft Tissue */}
        <PointWiseSection
          title="3. Soft Tissue Compensation"
          meta="Lip Drape, NLA & Facial Profile"
          items={compensationInference.softTissue}
        />

        {/* Point 4: Clinical Pathway */}
        <div className="rounded-xl border border-teal-700/20 bg-teal-50/55 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-teal-950">
            <Compass className="h-4 w-4 shrink-0 text-[#117F73]" aria-hidden="true" />
            <span>4. Recommended Clinical Pathway: {diagnosis.pathway}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
            {diagnosis.pathwayRationale}
          </p>
          <div className="mt-3 rounded-lg border border-teal-700/15 bg-white/80 p-3">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#0F766E]">
              Best Suggested Treatment Plan (Case-Specific)
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
              {diagnosis.treatmentPlan.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
          </div>
          <div className="mt-2.5 flex items-start gap-1.5 border-t border-teal-700/10 pt-2 text-[11px] text-teal-900/80">
            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#117F73]" aria-hidden="true" />
            <span>
              <span className="font-semibold">Ref:</span> {diagnosis.pathwayReference}
            </span>
          </div>
        </div>

        {/* Point 5: Combined Point-Wise Summary Inference */}
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <ListChecks className="h-4 w-4 shrink-0 text-[#117F73]" aria-hidden="true" />
              <span>5. In short</span>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Integrated Clinical Takeaway
            </span>
          </div>

          <ol className="mt-3 space-y-2.5">
            {diagnosis.combinedSummary.map((point, index) => (
              <li
                key={point.id}
                className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-white px-3.5 py-2.5"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-50 text-[11px] font-bold text-[#117F73] ring-1 ring-teal-700/15">
                  {index + 1}
                </span>
                <p className="text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">{point.label}: </span>
                  {point.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Print-only Full Parameter Summary Table */}
      <div className="hidden print:block border-t border-slate-200 pt-3">
        <h3 className="mb-2 text-sm font-semibold text-slate-900">
          Recorded Cephalometric Measurements
        </h3>
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          {PARAMETER_META.map((m) => (
            <div
              key={m.key}
              className="flex items-center justify-between rounded border border-slate-200 px-2 py-1"
            >
              <span className="font-medium text-slate-700">{m.shortLabel}</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {values[m.key]} {m.unit}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function splitToPoints(detail: string): string[] {
  return detail
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function PointWiseSection({
  title,
  meta,
  items,
}: {
  title: string;
  meta: string;
  items: PointWiseItem[];
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col items-center justify-center rounded-lg border border-teal-700/20 bg-teal-50/70 px-3 py-2 text-center">
        <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#0F766E] sm:text-sm">
          {title}
        </h4>
        <span className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-slate-600">
          {meta}
        </span>
      </div>

      <ol className="space-y-2">
        {items.map((item, idx) => {
          const badge = getPointEffectBadge(item.effect);
          const points = splitToPoints(item.detail);
          return (
            <li
              key={item.id}
              className="rounded-lg border border-slate-200/90 bg-slate-50/50 p-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  {idx + 1}. {item.angleLabel}
                </span>
                <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${badge.cls}`}>
                  {badge.icon}
                  {item.effect}
                </span>
              </div>
              <div className="mt-1 text-[11px] font-medium text-slate-500">
                Driven by <span className="text-slate-800">{item.driverJaw}</span>
              </div>
              <ul className="mt-2 space-y-1 pl-4 text-xs leading-relaxed text-slate-700 list-disc">
                {points.map((pt, pIdx) => (
                  <li key={pIdx}>{pt}</li>
                ))}
              </ul>
              <div className="mt-2 flex items-start gap-1.5 border-t border-slate-200/70 pt-1.5 text-[11px] text-slate-500">
                <BookOpen className="mt-0.5 h-3 w-3 shrink-0 text-[#117F73]" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-slate-600">Ref:</span> {item.reference}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function getPointEffectBadge(effect: PointWiseItem['effect']) {
  if (effect === 'Compensating' || effect === 'Masking') {
    return {
      cls: 'text-[#117F73]',
      icon: <ArrowRightLeft className="h-3 w-3 shrink-0" aria-hidden="true" />,
    };
  }
  if (effect === 'Compounding' || effect === 'Exaggerating' || effect === 'Exposing') {
    return {
      cls: 'text-amber-700',
      icon: <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />,
    };
  }
  if (effect === 'Balanced') {
    return {
      cls: 'text-emerald-700',
      icon: <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />,
    };
  }
  return {
    cls: 'text-slate-600',
    icon: <MinusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />,
  };
}

function GaugeCard({
  title,
  value,
  accentColor,
  subMeta,
}: {
  title: string;
  value: number;
  accentColor: string;
  subMeta: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = 40;
  const halfCirc = Math.PI * r;
  const dashOffset = halfCirc * (1 - clamped / 100);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/65 p-4">
      <div className="min-w-0">
        <div className="text-xs font-bold text-slate-900">{title}</div>
        <div className="mt-1 text-[11px] leading-snug text-slate-600">{subMeta}</div>
      </div>

      <div className="relative h-14 w-24 shrink-0">
        <svg viewBox="0 0 100 58" className="h-full w-full overflow-visible">
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            stroke={accentColor}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={halfCirc}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
          <text
            x="50"
            y="48"
            textAnchor="middle"
            className="fill-slate-900 font-mono text-[15px] font-bold tabular-nums"
          >
            {clamped}%
          </text>
        </svg>
      </div>
    </div>
  );
}

function getCompensationBadgeStyle(tone: DiagnosticResult['compensationTone']) {
  switch (tone) {
    case 'normal':
      return {
        box: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />,
      };
    case 'mild':
      return {
        box: 'border-teal-200 bg-teal-50 text-teal-900',
        icon: <ShieldAlert className="h-3.5 w-3.5 text-[#117F73]" aria-hidden="true" />,
      };
    case 'moderate':
      return {
        box: 'border-amber-200 bg-amber-50 text-amber-900',
        icon: <AlertTriangle className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />,
      };
    case 'severe':
      return {
        box: 'border-rose-200 bg-rose-50 text-rose-900',
        icon: <AlertOctagon className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />,
      };
  }
}
