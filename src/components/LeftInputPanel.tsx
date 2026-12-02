import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Link2, Link2Off, Minus, Plus } from 'lucide-react';
import { CephParamKey, CephValues, NormSet, PresetCase } from '../types/ceph';
import { PARAMETER_META, PRESET_CASES, getParamStatus } from '../utils/cephEngine';
import { splitSteinerPair } from '../utils/cephParser';

interface LeftInputPanelProps {
  values: CephValues;
  autoLinkAnb: boolean;
  onToggleAutoLinkAnb: () => void;
  onUpdateParam: (key: CephParamKey, nextVal: number) => void;
  onApplyPreset: (preset: PresetCase) => void;
  activePresetId: string | null;
  patientInfo: { patientId: string; age: string };
  onUpdatePatientInfo: (info: { patientId: string; age: string }) => void;
  normSet: NormSet;
  onChangeNormSet: (norm: NormSet) => void;
}

const JAW_KEYS: CephParamKey[] = ['sna', 'snb', 'anb', 'wits', 'fma', 'snGoGn', 'pogNb'];
const LIP_KEYS: CephParamKey[] = ['nla', 'uLipE', 'lLipE'];
const MORE_KEYS: CephParamKey[] = [
  'u1Sn',
  'impa',
  'postCranialBase',
  'saddleAngle',
  'articularAngle',
  'gonialAngle',
  'mandibularLength',
  'nPerpA',
  'nPerpPog',
  'facialAxis',
  'holdawayH',
  'softTissueConvexity',
  'uLipThickness',
];

const SIMPLE_LABELS: Record<CephParamKey, string> = {
  sna: 'Upper jaw (SNA)',
  snb: 'Lower jaw (SNB)',
  anb: 'Jaw gap (ANB)',
  wits: 'Wits',
  fma: 'Face height (FMA)',
  snGoGn: 'Steiner jaw angle (SN–GoGn)',
  postCranialBase: 'Back of skull base (S–Ar)',
  saddleAngle: 'Saddle angle',
  articularAngle: 'Articular angle',
  gonialAngle: 'Gonial angle',
  mandibularLength: 'Lower jaw length (Go–Me)',
  pogNb: 'Chin (Pog–NB)',
  u1Sn: 'Upper tooth to SN',
  u1Na: 'Upper tooth tilt',
  u1NaMm: 'Upper tooth, how far',
  impa: 'Lower tooth to jaw (IMPA)',
  l1Nb: 'Lower tooth tilt',
  l1NbMm: 'Lower tooth, how far',
  nla: 'Nose–lip angle',
  uLipE: 'Upper lip to E-line',
  lLipE: 'Lower lip to E-line',
  softTissueConvexity: 'Profile convexity',
  uLipThickness: 'Upper lip thickness',
  nPerpA: 'McNamara N⊥–A',
  nPerpPog: 'McNamara N⊥–Pog',
  holdawayH: 'Holdaway H-Angle',
  facialAxis: 'Ricketts Facial Axis',
};

export function LeftInputPanel({
  values,
  autoLinkAnb,
  onToggleAutoLinkAnb,
  onUpdateParam,
  onApplyPreset,
  activePresetId,
  patientInfo,
  onUpdatePatientInfo,
  normSet,
  onChangeNormSet,
}: LeftInputPanelProps) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const focusNext = (key: string) => {
    const order = [
      ...JAW_KEYS,
      'u1NaMm',
      'u1Na',
      'l1NbMm',
      'l1Nb',
      ...LIP_KEYS,
      ...MORE_KEYS,
    ];
    const idx = order.indexOf(key);
    const next = order[idx + 1];
    if (next) {
      inputRefs.current[next]?.focus();
      inputRefs.current[next]?.select();
    }
  };

  return (
    <section
      aria-label="Enter cephalometric values"
      className="no-print flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.05)] sm:p-5"
    >
      <div className="space-y-3 border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="inline-block rounded-lg bg-teal-50 px-2.5 py-1 text-base font-extrabold tracking-tight text-[#0F766E] ring-1 ring-teal-700/15">
              Enter values
            </h2>
            <p className="mt-1 text-[11px] text-slate-500">
              Type the main numbers or pick a sample case. Decimals such as 4.5 are welcome.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => onChangeNormSet('caucasian')}
              className={`rounded-md px-2 py-1 cursor-pointer ${
                normSet === 'caucasian'
                  ? 'bg-white text-[#0F766E] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Caucasian
            </button>
            <button
              type="button"
              onClick={() => onChangeNormSet('indian')}
              className={`rounded-md px-2 py-1 cursor-pointer ${
                normSet === 'indian'
                  ? 'bg-white text-[#0F766E] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Indian / Asian
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label htmlFor="patient-id" className="block text-[11px] font-semibold text-slate-700">
              Patient ID
            </label>
            <input
              id="patient-id"
              type="text"
              value={patientInfo.patientId}
              onChange={(e) => onUpdatePatientInfo({ ...patientInfo, patientId: e.target.value })}
              placeholder="e.g. OPD-2026-042"
              className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15"
            />
          </div>
          <div>
            <label htmlFor="patient-age" className="block text-[11px] font-semibold text-slate-700">
              Age
            </label>
            <input
              id="patient-age"
              type="text"
              value={patientInfo.age}
              onChange={(e) => onUpdatePatientInfo({ ...patientInfo, age: e.target.value })}
              placeholder="e.g. 18 yrs"
              className="mt-1 h-8 w-full rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-1 rounded-lg bg-slate-100/90 p-1 sm:grid-cols-2 lg:grid-cols-3">
          {PRESET_CASES.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`rounded-md px-2.5 py-1.5 text-center text-[11px] font-medium cursor-pointer ${
                  isActive
                    ? 'bg-white font-semibold text-[#0F766E] shadow-xs ring-1 ring-teal-700/15'
                    : 'text-slate-600 hover:bg-white/50 hover:text-slate-900'
                }`}
              >
                {preset.shortName}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Jump:
          </span>
          {[
            { id: 'input-jaw', label: 'Jaw' },
            { id: 'input-teeth', label: 'Teeth' },
            { id: 'input-lips', label: 'Lips' },
            { id: 'input-extra', label: 'Extra' },
          ].map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() =>
                document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
              }
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-[#0F766E] cursor-pointer"
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      <FieldGroup
        id="input-jaw"
        title="Jaw"
        extra={
          <button
            type="button"
            onClick={onToggleAutoLinkAnb}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
              autoLinkAnb
                ? 'border-teal-700/25 bg-teal-50 text-teal-800'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {autoLinkAnb ? <Link2 className="h-3 w-3" /> : <Link2Off className="h-3 w-3" />}
            ANB {autoLinkAnb ? 'follows SNA − SNB' : 'typed by hand'}
          </button>
        }
      >
        {JAW_KEYS.map((key) => (
          <SingleRow
            key={key}
            paramKey={key}
            value={values[key]}
            locked={key === 'anb' && autoLinkAnb}
            inputRef={(el) => {
              inputRefs.current[key] = el;
            }}
            onCommit={(next) => onUpdateParam(key, next)}
            onEnter={() => focusNext(key)}
          />
        ))}
      </FieldGroup>

      <FieldGroup
        id="input-teeth"
        title="Front teeth"
        hint="Two boxes per tooth. Left is millimetres (how far). Right is degrees (tilt). Type 4.5/22 in either box to fill both."
      >
        <PairRow
          title="Upper tooth to NA"
          mmKey="u1NaMm"
          degKey="u1Na"
          values={values}
          inputRefs={inputRefs}
          onUpdateParam={onUpdateParam}
          onEnter={focusNext}
        />
        <PairRow
          title="Lower tooth to NB"
          mmKey="l1NbMm"
          degKey="l1Nb"
          values={values}
          inputRefs={inputRefs}
          onUpdateParam={onUpdateParam}
          onEnter={focusNext}
        />
      </FieldGroup>

      <FieldGroup id="input-lips" title="Lips">
        {LIP_KEYS.map((key) => (
          <SingleRow
            key={key}
            paramKey={key}
            value={values[key]}
            inputRef={(el) => {
              inputRefs.current[key] = el;
            }}
            onCommit={(next) => onUpdateParam(key, next)}
            onEnter={() => focusNext(key)}
          />
        ))}
      </FieldGroup>

      <FieldGroup
        id="input-extra"
        title="Extra measurements"
        hint="IMPA, U1–SN, Jarabak, McNamara, Ricketts, Holdaway H"
      >
        {MORE_KEYS.map((key) => (
          <SingleRow
            key={key}
            paramKey={key}
            value={values[key]}
            inputRef={(el) => {
              inputRefs.current[key] = el;
            }}
            onCommit={(next) => onUpdateParam(key, next)}
            onEnter={() => focusNext(key)}
          />
        ))}
      </FieldGroup>
    </section>
  );
}

function FieldGroup({
  id,
  title,
  hint,
  extra,
  children,
}: {
  id?: string;
  title: string;
  hint?: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="overflow-hidden rounded-xl border border-slate-200/90 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-gradient-to-r from-slate-50 to-slate-100/60 px-3.5 py-2.5">
        <div>
          <h3 className="text-xs font-bold text-slate-900">{title}</h3>
          {hint && <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{hint}</p>}
        </div>
        {extra}
      </div>
      <div className="divide-y divide-slate-100">{children}</div>
    </div>
  );
}

function SingleRow({
  paramKey,
  value,
  locked = false,
  inputRef,
  onCommit,
  onEnter,
}: {
  paramKey: CephParamKey;
  value: number;
  locked?: boolean;
  inputRef: (el: HTMLInputElement | null) => void;
  onCommit: (next: number) => void;
  onEnter: () => void;
}) {
  const meta = PARAMETER_META.find((item) => item.key === paramKey)!;
  const status = getParamStatus(paramKey, value);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
      <div className="min-w-[140px]">
        <div className="text-xs font-semibold text-slate-900">{SIMPLE_LABELS[paramKey]}</div>
        <div className="font-mono text-[10px] text-slate-500">Usual {meta.normText}</div>
      </div>
      <div className="flex items-center gap-2">
        <StatusPill status={status} />
        <Stepper
          value={value}
          step={meta.step}
          unit={meta.unit}
          locked={locked}
          ariaLabel={SIMPLE_LABELS[paramKey]}
          inputRef={inputRef}
          onCommit={onCommit}
          onEnter={onEnter}
        />
      </div>
    </div>
  );
}

function PairRow({
  title,
  mmKey,
  degKey,
  values,
  inputRefs,
  onUpdateParam,
  onEnter,
}: {
  title: string;
  mmKey: 'u1NaMm' | 'l1NbMm';
  degKey: 'u1Na' | 'l1Nb';
  values: CephValues;
  inputRefs: React.MutableRefObject<Record<string, HTMLInputElement | null>>;
  onUpdateParam: (key: CephParamKey, nextVal: number) => void;
  onEnter: (key: string) => void;
}) {
  const applyPair = (pair: { mm: number; deg: number }) => {
    onUpdateParam(mmKey, pair.mm);
    onUpdateParam(degKey, pair.deg);
  };
  return (
    <div className="px-3.5 py-2.5">
      <div className="text-xs font-semibold text-slate-900">{title}</div>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <LabeledStepper
          caption="How far"
          unit="mm"
          value={values[mmKey]}
          step={0.1}
          ariaLabel={`${title} millimetres`}
          inputRef={(el) => {
            inputRefs.current[mmKey] = el;
          }}
          onCommit={(next) => onUpdateParam(mmKey, next)}
          onPair={applyPair}
          onEnter={() => onEnter(mmKey)}
        />
        <LabeledStepper
          caption="Tilt"
          unit="°"
          value={values[degKey]}
          step={0.5}
          ariaLabel={`${title} degrees`}
          inputRef={(el) => {
            inputRefs.current[degKey] = el;
          }}
          onCommit={(next) => onUpdateParam(degKey, next)}
          onPair={applyPair}
          onEnter={() => onEnter(degKey)}
        />
      </div>
    </div>
  );
}

function LabeledStepper(props: StepperProps & { caption: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50/70 px-2 py-1.5">
      <span className="text-[11px] font-medium text-slate-600">{props.caption}</span>
      <Stepper {...props} />
    </div>
  );
}

interface StepperProps {
  value: number;
  step: number;
  unit: string;
  locked?: boolean;
  ariaLabel: string;
  inputRef: (el: HTMLInputElement | null) => void;
  onCommit: (next: number) => void;
  onPair?: (pair: { mm: number; deg: number }) => void;
  onEnter: () => void;
}

function Stepper({
  value,
  step,
  unit,
  locked = false,
  ariaLabel,
  inputRef,
  onCommit,
  onPair,
  onEnter,
}: StepperProps) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={locked}
        aria-label={`Decrease ${ariaLabel}`}
        onClick={() => onCommit(roundTenth(value - step))}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
      >
        <Minus className="h-3 w-3" />
      </button>
      <DecimalInput
        value={value}
        locked={locked}
        ariaLabel={ariaLabel}
        inputRef={inputRef}
        onCommit={onCommit}
        onPair={onPair}
        onEnter={onEnter}
      />
      <button
        type="button"
        disabled={locked}
        aria-label={`Increase ${ariaLabel}`}
        onClick={() => onCommit(roundTenth(value + step))}
        className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
      >
        <Plus className="h-3 w-3" />
      </button>
      <span className="w-5 font-mono text-[11px] text-slate-500">{unit}</span>
    </div>
  );
}

function DecimalInput({
  value,
  locked,
  ariaLabel,
  inputRef,
  onCommit,
  onPair,
  onEnter,
}: {
  value: number;
  locked: boolean;
  ariaLabel: string;
  inputRef: (el: HTMLInputElement | null) => void;
  onCommit: (next: number) => void;
  onPair?: (pair: { mm: number; deg: number }) => void;
  onEnter: () => void;
}) {
  const [text, setText] = useState(showNum(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(showNum(value));
  }, [value, focused]);

  const commitText = (raw: string) => {
    const pair = onPair ? splitSteinerPair(raw) : null;
    if (pair && onPair) {
      onPair(pair);
      return;
    }
    const parsed = Number.parseFloat(raw.trim().replace(',', '.'));
    if (Number.isFinite(parsed)) onCommit(parsed);
    else setText(showNum(value));
  };

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="decimal"
      disabled={locked}
      aria-label={ariaLabel}
      value={text}
      onFocus={(event) => {
        setFocused(true);
        event.target.select();
      }}
      onBlur={() => {
        setFocused(false);
        commitText(text);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          commitText(text);
          onEnter();
        }
      }}
      onChange={(event) => {
        const next = event.target.value;
        setText(next);
        const pair = onPair ? splitSteinerPair(next) : null;
        if (pair && onPair) {
          onPair(pair);
          return;
        }
        if (/^[+-]?\d+(?:[.,]\d+)?$/.test(next.trim())) {
          const parsed = Number.parseFloat(next.trim().replace(',', '.'));
          if (Number.isFinite(parsed)) onCommit(parsed);
        }
      }}
      className={`h-7 w-[4.5rem] rounded-md border px-1.5 text-center font-mono text-xs font-semibold tabular-nums focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 ${
        locked ? 'border-teal-200 bg-teal-50 text-teal-900' : 'border-slate-300 bg-white text-slate-900'
      }`}
    />
  );
}

function StatusPill({ status }: { status: ReturnType<typeof getParamStatus> }) {
  if (status.level === 'normal') {
    return (
      <span className="inline-flex max-w-[9.5rem] items-center gap-1 text-right text-[11px] font-semibold leading-tight text-emerald-700">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        {status.label}
      </span>
    );
  }
  const color =
    status.level === 'severe'
      ? 'text-rose-700'
      : status.level === 'moderate'
      ? 'text-amber-700'
      : 'text-sky-700';
  const word = status.label.replace(/^(Mild|Moderate|Severe)\s+/, '');
  return (
    <span className={`max-w-[9rem] text-right text-[11px] font-semibold leading-tight ${color}`}>
      {word}
    </span>
  );
}

function showNum(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

function roundTenth(value: number): number {
  return Math.round(value * 10) / 10;
}
