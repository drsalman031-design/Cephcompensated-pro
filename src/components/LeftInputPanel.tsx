import React, { useRef } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Link2,
  Link2Off,
  Minus,
  Plus,
} from 'lucide-react';
import { CephParamKey, CephValues, PresetCase } from '../types/ceph';
import { PARAMETER_META, PRESET_CASES, getParamStatus } from '../utils/cephEngine';

interface LeftInputPanelProps {
  values: CephValues;
  autoLinkAnb: boolean;
  onToggleAutoLinkAnb: () => void;
  onUpdateParam: (key: CephParamKey, nextVal: number) => void;
  onApplyPreset: (preset: PresetCase) => void;
  activePresetId: string | null;
}

const SECTIONS: Array<{
  title: string;
  subtitle: string;
  keys: CephParamKey[];
}> = [
  {
    title: '1. Skeletal & Cranial Base Values',
    subtitle: 'Jaw AP, vertical planes, chin (Pog–NB) & Jarabak polygon',
    keys: [
      'sna',
      'snb',
      'anb',
      'wits',
      'fma',
      'snGoGn',
      'postCranialBase',
      'saddleAngle',
      'articularAngle',
      'gonialAngle',
      'mandibularLength',
      'pogNb',
    ],
  },
  {
    title: '2. Dental Values (Incisor Tilt & Linear)',
    subtitle: 'Upper & lower incisor inclination + Steiner linear (mm)',
    keys: ['u1Sn', 'u1Na', 'u1NaMm', 'impa', 'l1Nb', 'l1NbMm'],
  },
  {
    title: '3. Soft Tissue Values (Lips & Profile)',
    subtitle: 'Lip posture, angle & thickness',
    keys: ['nla', 'uLipE', 'lLipE', 'softTissueConvexity', 'uLipThickness'],
  },
];

const SIMPLE_LABELS: Record<CephParamKey, string> = {
  sna: 'SNA (Upper Jaw)',
  snb: 'SNB (Lower Jaw)',
  anb: 'ANB (Jaw Difference)',
  wits: 'Wits Appraisal',
  fma: 'FMA (FH–Mandibular Plane)',
  snGoGn: 'SN–GoGn (Steiner MP)',
  postCranialBase: 'Post Cranial Base Length (S–Ar)',
  saddleAngle: 'Saddle Angle (N–S–Ar)',
  articularAngle: 'Articular Angle (S–Ar–Go)',
  gonialAngle: 'Gonial Angle (Ar–Go–Me)',
  mandibularLength: 'Mandibular Length (Go–Me)',
  pogNb: 'Pog–NB (Chin Prominence · Steiner)',
  u1Sn: 'U1–SN (Upper Incisor)',
  u1Na: 'U1–NA Angle (Upper Incisor)',
  u1NaMm: 'U1–NA Linear (Steiner Stick)',
  impa: 'IMPA (Lower Incisor)',
  l1Nb: 'L1–NB Angle (Lower Incisor)',
  l1NbMm: 'L1–NB Linear (Steiner Stick)',
  nla: 'Nasolabial Angle',
  uLipE: 'Upper Lip to E-Line',
  lLipE: 'Lower Lip to E-Line',
  softTissueConvexity: "Profile Convexity (G'-Sn-Pog')",
  uLipThickness: 'Upper Lip Thickness',
};

export function LeftInputPanel({
  values,
  autoLinkAnb,
  onToggleAutoLinkAnb,
  onUpdateParam,
  onApplyPreset,
  activePresetId,
}: LeftInputPanelProps) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, key: CephParamKey) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const idx = PARAMETER_META.findIndex((m) => m.key === key);
      const nextMeta = PARAMETER_META[idx + 1];
      if (nextMeta && inputRefs.current[nextMeta.key]) {
        inputRefs.current[nextMeta.key]?.focus();
        inputRefs.current[nextMeta.key]?.select();
      }
    }
  };

  return (
    <section
      aria-label="Enter Cephalometric Values"
      className="no-print flex flex-col gap-5 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5"
    >
      {/* Header + Segmented Presets */}
      <div className="space-y-2.5 border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Cephalometric Input
          </h2>
          <span className="text-[11px] font-medium text-slate-500">
            23 skeletal, dental &amp; soft tissue values
          </span>
        </div>

        {/* Segmented Clinical Presets */}
        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-500">
            Clinical Archetype Presets
          </span>
          <div className="grid grid-cols-1 gap-1 rounded-lg bg-slate-100/90 p-1 sm:grid-cols-3">
            {PRESET_CASES.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className={`rounded-md px-2.5 py-1.5 text-center text-[11px] font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0F766E] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  {preset.shortName}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3 Simple Directly-Visible Value Sections */}
      <div className="space-y-5">
        {SECTIONS.map((section, sectionIndex) => (
          <div key={section.title} className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5">
              <div>
                <h3 className="text-xs font-bold text-slate-900">{section.title}</h3>
                <p className="text-[11px] text-slate-500">{section.subtitle}</p>
              </div>

              {sectionIndex === 0 && (
                <button
                  type="button"
                  onClick={onToggleAutoLinkAnb}
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    autoLinkAnb
                      ? 'border-teal-700/25 bg-teal-50 text-teal-800 hover:bg-teal-100/70'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {autoLinkAnb ? (
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Link2Off className="h-3 w-3" aria-hidden="true" />
                  )}
                  ANB = SNA−SNB: {autoLinkAnb ? 'Auto' : 'Manual'}
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-100">
              {section.keys.map((key) => {
                const meta = PARAMETER_META.find((m) => m.key === key)!;
                const val = values[key];
                const status = getParamStatus(key, val);
                const isAnbLocked = key === 'anb' && autoLinkAnb;

                return (
                  <div
                    key={key}
                    className="flex flex-col gap-1.5 px-3.5 py-2.5 transition-colors hover:bg-slate-50/70"
                  >
                    {/* Top Line: Full Parameter Name + Full Clinical Inference */}
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <span className="text-xs font-semibold text-slate-900 leading-snug">
                        {SIMPLE_LABELS[key]}
                      </span>
                      <StatusIndicator status={status} />
                    </div>

                    {/* Bottom Line: Norm + Stepper Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-slate-500">
                        Norm {meta.normText}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isAnbLocked}
                          aria-label={`Decrease ${meta.label}`}
                          onClick={() => onUpdateParam(key, val - meta.step)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>

                        <input
                          ref={(el) => {
                            inputRefs.current[key] = el;
                          }}
                          type="number"
                          step={meta.step}
                          min={meta.min}
                          max={meta.max}
                          value={val}
                          readOnly={isAnbLocked}
                          onKeyDown={(e) => handleKeyDown(e, key)}
                          onChange={(e) => {
                            const parsed = Number.parseFloat(e.target.value);
                            if (!Number.isNaN(parsed)) {
                              onUpdateParam(key, parsed);
                            }
                          }}
                          aria-label={meta.label}
                          className={`h-7 w-16 rounded-md border px-1.5 text-center font-mono text-xs font-semibold tabular-nums transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 focus:outline-none ${
                            isAnbLocked
                              ? 'border-teal-200 bg-teal-50/70 text-teal-900'
                              : 'border-slate-300 bg-white text-slate-900'
                          }`}
                        />

                        <button
                          type="button"
                          disabled={isAnbLocked}
                          aria-label={`Increase ${meta.label}`}
                          onClick={() => onUpdateParam(key, val + meta.step)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>

                        <span className="w-6 font-mono text-[11px] text-slate-500">
                          {meta.unit}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatusIndicator({ status }: { status: ReturnType<typeof getParamStatus> }) {
  if (status.level === 'normal') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 leading-tight">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        {status.label}
      </span>
    );
  }

  const colorClass =
    status.level === 'severe'
      ? 'text-rose-700'
      : status.level === 'moderate'
      ? 'text-amber-700'
      : 'text-sky-700';

  const Icon = status.direction === 'high' ? ArrowUp : ArrowDown;

  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold leading-tight ${colorClass}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {status.label}
    </span>
  );
}
