import { CephValues, DiagnosticResult } from '../types/ceph';

interface TweedBjorkPanelProps {
  values: CephValues;
  diagnosis: DiagnosticResult;
}

function showNum(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

function reading(value: number, target: number, band: number, low: string, high: string): string {
  if (value < target - band) return low;
  if (value > target + band) return high;
  return 'On target';
}

export function TweedBjorkPanel({ values, diagnosis }: TweedBjorkPanelProps) {
  const bjork = diagnosis.compensationInference;
  const growthLabel =
    bjork.bjorkDirection === 'Counter-Clockwise (Horizontal)'
      ? 'Horizontal growth'
      : bjork.bjorkDirection === 'Clockwise (Vertical)'
      ? 'Vertical growth'
      : 'Neutral growth';
  const growthTone =
    bjork.bjorkDirection === 'Neutral'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-amber-200 bg-amber-50 text-amber-800';

  const fmaRead = reading(values.fma, 25, 4, 'Low face', 'Steep face');
  const impaRead = reading(values.impa, 90, 5, 'Tipped back', 'Tipped forward');
  const fmiaRead =
    diagnosis.fmia < 65 ? 'Tooth forward' : diagnosis.fmia > 68 ? 'Tooth upright' : 'On target';

  return (
    <section
      aria-label="Tweed triangle and Bjork growth"
      className="print-panel-full rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6 space-y-5"
    >
      <div>
        <h2 className="text-sm font-bold text-slate-900 sm:text-base">Tweed and Björk</h2>
        <p className="mt-1 text-xs text-slate-600">
          Tweed checks the lower front tooth. Björk says whether the chin is growing forward or downward.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">1. Tweed triangle</h3>
            <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-[#117F73] ring-1 ring-teal-700/15">
              FMIA {showNum(diagnosis.fmia)}°
            </span>
          </div>
          <TweedSketch fma={values.fma} impa={values.impa} fmia={diagnosis.fmia} />
          <table className="mt-3 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="py-1.5 font-semibold">Angle</th>
                <th className="py-1.5 font-semibold">Now</th>
                <th className="py-1.5 font-semibold">Tweed</th>
                <th className="py-1.5 font-semibold">Reading</th>
              </tr>
            </thead>
            <tbody>
              <AngleRow label="FMA" now={values.fma} target="25°" reading={fmaRead} />
              <AngleRow label="IMPA" now={values.impa} target="90°" reading={impaRead} />
              <AngleRow label="FMIA" now={diagnosis.fmia} target="65–68°" reading={fmiaRead} />
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-relaxed text-slate-700">{diagnosis.tweedAssessment}</p>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            Triangle sum {showNum(diagnosis.tweedSum)}°
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">2. Björk growth</h3>
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${growthTone}`}>
              {growthLabel}
            </span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold tabular-nums text-slate-900">
            Sum {showNum(bjork.bjorkSum)}°
            <span className="ml-2 text-[11px] font-medium text-slate-500">usual 396° ± 6°</span>
          </p>
          <table className="mt-3 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="py-1.5 font-semibold">Angle</th>
                <th className="py-1.5 font-semibold">Now</th>
                <th className="py-1.5 font-semibold">Usual</th>
                <th className="py-1.5 font-semibold">Reading</th>
              </tr>
            </thead>
            <tbody>
              <AngleRow
                label="Saddle"
                now={values.saddleAngle}
                target="123° ± 5°"
                reading={reading(values.saddleAngle, 123, 5, 'Closed', 'Open')}
              />
              <AngleRow
                label="Articular"
                now={values.articularAngle}
                target="143° ± 6°"
                reading={reading(values.articularAngle, 143, 6, 'Closed', 'Open')}
              />
              <AngleRow
                label="Gonial"
                now={values.gonialAngle}
                target="130° ± 7°"
                reading={reading(values.gonialAngle, 130, 7, 'Closed', 'Open')}
              />
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-relaxed text-slate-700">{bjork.bjorkVerdict}</p>
        </article>
      </div>
    </section>
  );
}

function AngleRow({
  label,
  now,
  target,
  reading,
}: {
  label: string;
  now: number;
  target: string;
  reading: string;
}) {
  const tone =
    reading === 'On target'
      ? 'text-emerald-700'
      : 'text-amber-800';
  return (
    <tr className="border-b border-slate-100">
      <th className="py-1.5 font-semibold text-slate-700">{label}</th>
      <td className="py-1.5 font-mono tabular-nums">{showNum(now)}°</td>
      <td className="py-1.5 text-slate-500">{target}</td>
      <td className={`py-1.5 font-semibold ${tone}`}>{reading}</td>
    </tr>
  );
}

function TweedSketch({ fma, impa, fmia }: { fma: number; impa: number; fmia: number }) {
  const origin = { x: 36, y: 78 };
  const fmaRad = (Math.min(45, Math.max(8, fma)) * Math.PI) / 180;
  const mpEnd = {
    x: origin.x + Math.cos(fmaRad) * 150,
    y: origin.y + Math.sin(fmaRad) * 150,
  };
  const toothRad = fmaRad - (Math.min(120, Math.max(70, impa)) * Math.PI) / 180;
  const toothEnd = {
    x: origin.x + Math.cos(toothRad) * 78,
    y: origin.y + Math.sin(toothRad) * 78,
  };
  return (
    <svg viewBox="0 0 220 110" className="mt-2 h-24 w-full" role="img" aria-label="Tweed triangle sketch">
      <line x1="16" y1="28" x2="204" y2="28" stroke="#64748B" strokeWidth="1.4" />
      <text x="168" y="22" className="fill-slate-500 font-mono text-[9px]">FH</text>
      <line x1={origin.x} y1={origin.y} x2={mpEnd.x} y2={mpEnd.y} stroke="#0284C7" strokeWidth="1.6" />
      <text x={mpEnd.x - 28} y={mpEnd.y - 4} className="fill-sky-700 font-mono text-[9px]">
        FMA {showNum(fma)}°
      </text>
      <line x1={origin.x} y1={origin.y} x2={toothEnd.x} y2={toothEnd.y} stroke="#D97706" strokeWidth="2" />
      <text x={toothEnd.x + 4} y={toothEnd.y + 4} className="fill-amber-800 font-mono text-[9px]">
        IMPA {showNum(impa)}°
      </text>
      <text x="16" y="22" className="fill-slate-700 font-mono text-[9px] font-semibold">
        FMIA {showNum(fmia)}°
      </text>
    </svg>
  );
}
