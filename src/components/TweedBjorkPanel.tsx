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

function fmaInference(fma: number): { text: string; tone: 'ok' | 'warn' } {
  if (fma < 20) return { text: 'Hypodivergent (Horizontal growth; strong anchorage)', tone: 'warn' };
  if (fma > 30) return { text: 'Hyperdivergent (Vertical growth; critical anchorage)', tone: 'warn' };
  return { text: 'Normodivergent (Balanced vertical facial pattern)', tone: 'ok' };
}

function impaInference(impa: number): { text: string; tone: 'ok' | 'warn' } {
  if (impa < 85) return { text: 'Lingually inclined (Retroclined over basal bone)', tone: 'warn' };
  if (impa > 95) return { text: 'Labially inclined (Proclined beyond basal bone)', tone: 'warn' };
  return { text: 'Upright over basal bone (Tweed ideal 90° ± 5°)', tone: 'ok' };
}

function fmiaInference(fma: number, impa: number, fmia: number): { text: string; tone: 'ok' | 'warn' } {
  if (fma >= 30) {
    return fmia >= 65
      ? { text: 'Meets Tweed high-angle target (FMIA ≥ 65°)', tone: 'ok' }
      : { text: 'Labial compensation (Upright L1 to FMIA ≥ 65°)', tone: 'warn' };
  }
  if (fma <= 20) {
    return impa <= 94
      ? { text: 'Meets Tweed low-angle target (IMPA ≤ 94°)', tone: 'ok' }
      : { text: 'Excessive L1 proclination for low FMA', tone: 'warn' };
  }
  if (fmia < 65) return { text: 'Protrusive L1 (Upright to Tweed target 65–68°)', tone: 'warn' };
  if (fmia > 72) return { text: 'Lingually upright L1 (FMIA > 68°)', tone: 'warn' };
  return { text: 'Optimal Tweed facial harmony (65–68°)', tone: 'ok' };
}

function saddleInference(val: number): { text: string; tone: 'ok' | 'warn' } {
  if (val > 128) return { text: 'Obtuse cranial base (posterior condyle; Class II tendency)', tone: 'warn' };
  if (val < 118) return { text: 'Acute cranial base (anterior condyle; Class III tendency)', tone: 'warn' };
  return { text: 'Normal cranial base flexure (balanced condyle position)', tone: 'ok' };
}

function articularInference(val: number): { text: string; tone: 'ok' | 'warn' } {
  if (val > 149) return { text: 'Obtuse ramal angle (posterior rotation; vertical growth)', tone: 'warn' };
  if (val < 137) return { text: 'Acute ramal angle (anterior rotation; horizontal growth)', tone: 'warn' };
  return { text: 'Normal condylar–ramal angulation (balanced vector)', tone: 'ok' };
}

function gonialInference(val: number): { text: string; tone: 'ok' | 'warn' } {
  if (val > 137) return { text: 'Obtuse gonial angle (clockwise vertical growth; open-bite risk)', tone: 'warn' };
  if (val < 123) return { text: 'Acute gonial angle (counter-clockwise forward growth; deep-bite risk)', tone: 'warn' };
  return { text: 'Normal mandibular bend (balanced growth direction)', tone: 'ok' };
}

export function TweedBjorkPanel({ values, diagnosis }: TweedBjorkPanelProps) {
  const bjork = diagnosis.compensationInference;
  const growthLabel =
    bjork.bjorkDirection === 'Counter-Clockwise (Horizontal)'
      ? 'Counter-Clockwise (Horizontal)'
      : bjork.bjorkDirection === 'Clockwise (Vertical)'
      ? 'Clockwise (Vertical)'
      : 'Neutral Growth Vector';
  const growthTone =
    bjork.bjorkDirection === 'Neutral'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-amber-200 bg-amber-50 text-amber-800';

  const fmaInf = fmaInference(values.fma);
  const impaInf = impaInference(values.impa);
  const fmiaInf = fmiaInference(values.fma, values.impa, diagnosis.fmia);
  const saddleInf = saddleInference(values.saddleAngle);
  const articularInf = articularInference(values.articularAngle);
  const gonialInf = gonialInference(values.gonialAngle);

  return (
    <section
      aria-label="Tweed triangle and Bjork growth"
      className="print-panel-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.05)] sm:p-6 space-y-5"
    >
      <div>
        <h2 className="inline-block rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-extrabold tracking-tight text-amber-900 ring-1 ring-amber-700/15 sm:text-base">
          Tweed Triangle &amp; Björk Growth Polygon
        </h2>
        <p className="mt-1.5 text-xs text-slate-600">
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
                <th className="py-1.5 font-semibold">Tweed Inference</th>
              </tr>
            </thead>
            <tbody>
              <AngleRow label="FMA" now={values.fma} target="25°" reading={fmaInf.text} ok={fmaInf.tone === 'ok'} />
              <AngleRow label="IMPA" now={values.impa} target="90°" reading={impaInf.text} ok={impaInf.tone === 'ok'} />
              <AngleRow label="FMIA" now={diagnosis.fmia} target="65–68°" reading={fmiaInf.text} ok={fmiaInf.tone === 'ok'} />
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
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-sm font-semibold tabular-nums text-slate-900">
              Sum {showNum(bjork.bjorkSum)}°
              <span className="ml-2 text-[11px] font-medium text-slate-500">usual 396° ± 6°</span>
            </p>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
              Jarabak {showNum(diagnosis.jarabakRatioPct)}% · {diagnosis.facialType} ({values.facialAxis}°)
            </span>
          </div>
          <table className="mt-3 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="py-1.5 font-semibold">Angle</th>
                <th className="py-1.5 font-semibold">Now</th>
                <th className="py-1.5 font-semibold">Usual</th>
                <th className="py-1.5 font-semibold">Orthodontic Inference</th>
              </tr>
            </thead>
            <tbody>
              <AngleRow
                label="Saddle"
                now={values.saddleAngle}
                target="123° ± 5°"
                reading={saddleInf.text}
                ok={saddleInf.tone === 'ok'}
              />
              <AngleRow
                label="Articular"
                now={values.articularAngle}
                target="143° ± 6°"
                reading={articularInf.text}
                ok={articularInf.tone === 'ok'}
              />
              <AngleRow
                label="Gonial"
                now={values.gonialAngle}
                target="130° ± 7°"
                reading={gonialInf.text}
                ok={gonialInf.tone === 'ok'}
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
  ok,
}: {
  label: string;
  now: number;
  target: string;
  reading: string;
  ok?: boolean;
}) {
  const isOk = ok !== undefined ? ok : reading === 'On target';
  const tone = isOk ? 'text-emerald-700' : 'text-amber-800';
  return (
    <tr className="border-b border-slate-100">
      <th className="py-1.5 pr-2 font-semibold text-slate-700">{label}</th>
      <td className="py-1.5 pr-2 font-mono tabular-nums">{showNum(now)}°</td>
      <td className="py-1.5 pr-2 text-slate-500 whitespace-nowrap">{target}</td>
      <td className={`py-1.5 text-[11px] font-semibold leading-snug ${tone}`}>{reading}</td>
    </tr>
  );
}

function TweedSketch({ fma, impa, fmia }: { fma: number; impa: number; fmia: number }) {
  // Original Tweed's Diagnostic Facial Triangle (right-facing lateral profile):
  //   1. Frankfort Horizontal (FH): Porion (left) -> Orbitale (right)
  //   2. Mandibular Plane (MP): Gonion (posterior-left) -> Menton (anterior-right)
  //   3. Long axis of Lower Incisor (L1): root apex (inferior-left) -> incisal edge (superior-right)
  // The three lines form a closed triangle A (FH∩MP), B (FH∩L1), C (MP∩L1) with FMA + FMIA + IMPA = 180°.
  const fmaClamped = Math.min(45, Math.max(10, fma));
  const impaClamped = Math.min(125, Math.max(65, impa));
  const fmiaClamped = Math.max(20, 180 - fmaClamped - impaClamped);

  const fmaRad = (fmaClamped * Math.PI) / 180;
  const impaRad = (impaClamped * Math.PI) / 180;
  const fmiaRad = (fmiaClamped * Math.PI) / 180;

  const yFH = 34;
  const Ax = 36;
  const baseAB = 158;
  const Bx = Ax + baseAB;

  // Law of Sines in triangle ABC: AC / sin(FMIA) = AB / sin(IMPA)
  const lenAC = (baseAB * Math.sin(fmiaRad)) / Math.sin(impaRad);
  const Cx = Ax + lenAC * Math.cos(fmaRad);
  const Cy = yFH + lenAC * Math.sin(fmaRad);

  // Unit vector along L1 from C (MP) up-right to B (FH)
  const lenCB = Math.hypot(Bx - Cx, yFH - Cy) || 1;
  const ux = (Bx - Cx) / lenCB;
  const uy = (yFH - Cy) / lenCB;

  // Line extensions past the triangle vertices (classic cephalometric tracing)
  const mpStart = { x: Ax - 14 * Math.cos(fmaRad), y: yFH - 14 * Math.sin(fmaRad) };
  const mpEnd = { x: Cx + 34 * Math.cos(fmaRad), y: Cy + 34 * Math.sin(fmaRad) };
  const l1Bottom = { x: Cx - 18 * ux, y: Cy - 18 * uy };
  const l1Top = { x: Bx + 20 * ux, y: yFH + 20 * uy };

  // Angle arcs (SVG sweep-flag: 1 = clockwise in screen coords, 0 = counter-clockwise)
  const rA = 32;
  const arcAStart = { x: Ax + rA, y: yFH };
  const arcAEnd = { x: Ax + rA * Math.cos(fmaRad), y: yFH + rA * Math.sin(fmaRad) };
  const arcA = `M ${arcAStart.x} ${arcAStart.y} A ${rA} ${rA} 0 0 1 ${arcAEnd.x} ${arcAEnd.y}`;

  const rB = 22;
  const arcBStart = { x: Bx - rB, y: yFH };
  const arcBEnd = { x: Bx - rB * ux, y: yFH - rB * uy };
  const arcB = `M ${arcBStart.x} ${arcBStart.y} A ${rB} ${rB} 0 0 0 ${arcBEnd.x} ${arcBEnd.y}`;

  const rC = 20;
  const arcCStart = { x: Cx - rC * Math.cos(fmaRad), y: Cy - rC * Math.sin(fmaRad) };
  const arcCEnd = { x: Cx + rC * ux, y: Cy + rC * uy };
  const arcC = `M ${arcCStart.x} ${arcCStart.y} A ${rC} ${rC} 0 0 1 ${arcCEnd.x} ${arcCEnd.y}`;

  // Label positions placed in non-overlapping regions:
  //   FMA  -> inside/right of arc A
  //   FMIA -> just above FH to the left of vertex B (completely clear of interior)
  //   IMPA -> to the left of arc C near the bottom vertex
  const fmaLabel = { x: Ax + rA + 8, y: yFH + 13 };
  const fmiaLabel = { x: Bx - 14, y: yFH - 7 };
  const impaLabel = { x: Cx - rC - 4, y: Cy - 6 };

  return (
    <svg viewBox="0 0 280 156" className="mt-2 h-44 w-full" role="img" aria-label="Tweed triangle sketch">
      {/* Closed Tweed Triangle fill */}
      <polygon
        points={`${Ax},${yFH} ${Bx},${yFH} ${Cx},${Cy}`}
        fill="#0F766E"
        fillOpacity="0.06"
      />

      {/* Angle arcs */}
      <path d={arcA} fill="none" stroke="#0284C7" strokeWidth="1.4" />
      <path d={arcB} fill="none" stroke="#0F766E" strokeWidth="1.4" />
      <path d={arcC} fill="none" stroke="#D97706" strokeWidth="1.4" />

      {/* 1. Frankfort Horizontal (FH) Plane: Po -> Or */}
      <line x1="14" y1={yFH} x2="256" y2={yFH} stroke="#64748B" strokeWidth="1.6" />
      <text x="14" y={yFH - 6} className="fill-slate-400 font-mono text-[9px]">Po</text>
      <text x="228" y={yFH - 6} className="fill-slate-600 font-mono text-[10px] font-semibold">FH (Or)</text>

      {/* 2. Mandibular Plane (MP): Go -> Me */}
      <line x1={mpStart.x} y1={mpStart.y} x2={mpEnd.x} y2={mpEnd.y} stroke="#0284C7" strokeWidth="1.8" />
      <text x={mpEnd.x + 4} y={mpEnd.y + 4} className="fill-sky-700 font-mono text-[10px] font-semibold">MP</text>

      {/* 3. Long Axis of Lower Incisor (L1) */}
      <line x1={l1Bottom.x} y1={l1Bottom.y} x2={l1Top.x} y2={l1Top.y} stroke="#D97706" strokeWidth="2.2" />
      <text x={l1Top.x + 5} y={l1Top.y + 4} className="fill-amber-800 font-mono text-[10px] font-semibold">L1</text>

      {/* Triangle vertices */}
      <circle cx={Ax} cy={yFH} r="2.6" className="fill-slate-600" />
      <circle cx={Bx} cy={yFH} r="2.6" className="fill-teal-700" />
      <circle cx={Cx} cy={Cy} r="2.6" className="fill-amber-700" />

      {/* Angle labels */}
      <text x={fmaLabel.x} y={fmaLabel.y} textAnchor="start" className="fill-sky-700 font-mono text-[10px] font-semibold">
        FMA {showNum(fma)}°
      </text>
      <text x={fmiaLabel.x} y={fmiaLabel.y} textAnchor="end" className="fill-teal-800 font-mono text-[10px] font-semibold">
        FMIA {showNum(fmia)}°
      </text>
      <text x={impaLabel.x} y={impaLabel.y} textAnchor="end" className="fill-amber-800 font-mono text-[10px] font-semibold">
        IMPA {showNum(impa)}°
      </text>
    </svg>
  );
}
