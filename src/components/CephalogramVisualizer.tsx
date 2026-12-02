import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Minus, Moon, Plus, RotateCcw, SlidersHorizontal, Sparkles, Sun, X } from 'lucide-react';
import { AnatomicalStructure, CephParamKey, CephValues } from '../types/ceph';
import { SurgicalVtoPdfData } from '../utils/pdfReport';
import {
  DEFAULT_SURGICAL_VTO,
  SurgicalVtoPlan,
  applySurgicalVtoToValues,
  buildSurgicalVtoInference,
  suggestIdealSurgicalVto,
} from '../utils/surgicalVto';

interface CephalogramVisualizerProps {
  values: CephValues;
  selectedStructure: AnatomicalStructure;
  onSelectStructure: (s: AnatomicalStructure) => void;
  onUpdateParam: (key: CephParamKey, nextVal: number) => void;
  onSurgicalVtoChange?: (data: SurgicalVtoPdfData | null) => void;
}

interface Point {
  x: number;
  y: number;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function pointOnLineAtY(p1: Point, p2: Point, y: number): Point {
  const dy = p2.y - p1.y;
  if (Math.abs(dy) < 0.001) return { x: p1.x, y };
  const t = (y - p1.y) / dy;
  return { x: p1.x + t * (p2.x - p1.x), y };
}

function rotateAround(point: Point, origin: Point, deg: number): Point {
  const t = degToRad(deg);
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;
  const cos = Math.cos(t);
  const sin = Math.sin(t);
  return {
    x: origin.x + dx * cos - dy * sin,
    y: origin.y + dy * cos + dx * sin,
  };
}

function lineIntersection(a1: Point, a2: Point, b1: Point, b2: Point): Point | null {
  const denom = (a1.x - a2.x) * (b1.y - b2.y) - (a1.y - a2.y) * (b1.x - b2.x);
  if (Math.abs(denom) < 0.001) return null;
  const px =
    ((a1.x * a2.y - a1.y * a2.x) * (b1.x - b2.x) -
      (a1.x - a2.x) * (b1.x * b2.y - b1.y * b2.x)) /
    denom;
  const py =
    ((a1.x * a2.y - a1.y * a2.x) * (b1.y - b2.y) -
      (a1.y - a2.y) * (b1.x * b2.y - b1.y * b2.x)) /
    denom;
  return { x: px, y: py };
}

export function CephalogramVisualizer({
  values,
  selectedStructure,
  onSelectStructure,
  onUpdateParam,
  onSurgicalVtoChange,
}: CephalogramVisualizerProps) {
  const [showPlanes, setShowPlanes] = useState(true);
  const [showELine, setShowELine] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [xrayDark, setXrayDark] = useState(false);
  const [maxillaVerticalMm, setMaxillaVerticalMm] = useState(0);
  const [vtoPlan, setVtoPlan] = useState<SurgicalVtoPlan>(DEFAULT_SURGICAL_VTO);
  const jawDrag = useRef<{
    x: number;
    y: number;
    snb: number;
    fma: number;
    moved: boolean;
  } | null>(null);

  const effectiveValues = useMemo(
    () => (vtoPlan.enabled ? applySurgicalVtoToValues(values, vtoPlan) : values),
    [values, vtoPlan]
  );

  const activeMaxVertMm = vtoPlan.enabled ? vtoPlan.leFortVertMm : maxillaVerticalMm;
  const activeGenioMm = vtoPlan.enabled ? vtoPlan.genioApMm : 0;

  const computeGeo = (vals: CephValues, maxVertMm: number, genioMm: number) => {
    // Fixed cranial landmarks (screen coordinates: +x anterior/right, +y inferior/down)
    const S: Point = { x: 140, y: 102 };
    const N: Point = { x: 356, y: 74 }; // ~7.38° upward anteriorly
    const Po: Point = { x: 104, y: 140 };
    const Or: Point = { x: 334, y: 140 }; // FH horizontal at y=140

    // Maxilla driven by SNA (norm 82°) + vertical impaction/downgraft offset
    const snaShift = (vals.sna - 82) * 4.2;
    const maxVertShift = maxVertMm * 2.6;
    const PNS: Point = { x: 216 + snaShift * 0.2, y: 202 + maxVertShift };
    const ANS: Point = { x: 362 + snaShift * 1.05, y: 199 + maxVertShift };
    const A: Point = { x: 346 + snaShift, y: 221 + maxVertShift };
    const Pr: Point = { x: 352 + snaShift * 1.02, y: 240 + maxVertShift };

    // Mandible hinges at the condyle. Rest pose is FMA 25° and SNB 80°, shifted so the incisors meet.
    const snAngleDeg = (Math.atan2(N.y - S.y, N.x - S.x) * 180) / Math.PI; // -7.38
    const arDirRad = degToRad(snAngleDeg + vals.saddleAngle);
    const pcbPx = vals.postCranialBase * 2.05;
    const Ar: Point = {
      x: S.x + Math.cos(arDirRad) * pcbPx,
      y: S.y + Math.sin(arDirRad) * pcbPx,
    };
    const Co: Point = { x: Ar.x + 8, y: Ar.y - 14 };

    const restFmaRad = degToRad(25);
    const restMeSpanX = 192;
    const restBaseMeY = 262 + restMeSpanX * Math.tan(restFmaRad);
    const bodySpanX = 192 + (vals.mandibularLength - 71) * 2.1;
    const gonialShiftX = (vals.gonialAngle - 130) * 0.7;
    const genioShiftPx = genioMm * 2.4;
    let Me: Point = {
      x: 138 + restMeSpanX + 8,
      y: restBaseMeY - 14,
    };
    let Go: Point = {
      x: Me.x - bodySpanX + gonialShiftX,
      y: Me.y - (bodySpanX - gonialShiftX) * Math.tan(restFmaRad),
    };
    let Pog: Point = { x: Me.x + 14 + genioShiftPx, y: Me.y - 24 };
    let Gn: Point = { x: Me.x + 9 + genioShiftPx * 0.8, y: Me.y - 6 };
    let B: Point = { x: Me.x + 4, y: Me.y - 54 };
    let Id: Point = { x: Me.x + 8, y: Me.y - 72 };

    const openDeg = vals.fma - 25;
    const apShift = (vals.snb - 80) * 4.2;
    const tipOffsetX = (fma: number) => Math.cos(degToRad(-180 + fma + vals.impa)) * 20 - 1;
    const sagittalTipX = Id.x + tipOffsetX(25);
    const rotatedId = rotateAround(Id, Co, openDeg);
    const keepSagittal = sagittalTipX - (rotatedId.x + tipOffsetX(vals.fma));
    const swingJaw = (point: Point): Point => {
      const swung = rotateAround(point, Co, openDeg);
      return { x: swung.x + keepSagittal + apShift, y: swung.y };
    };
    Me = swingJaw(Me);
    Go = swingJaw(Go);
    Pog = swingJaw(Pog);
    Gn = swingJaw(Gn);
    B = swingJaw(B);
    Id = swingJaw(Id);

    // Upper Incisor (U1)
    const nToSDeg = snAngleDeg + 180; // 172.62
    const u1DirDeg = nToSDeg - vals.u1Sn; // Apex -> Incisal Edge
    const u1Rad = degToRad(u1DirDeg);

    const u1Neck: Point = { x: Pr.x - 1, y: Pr.y - 4 };
    const u1Apex: Point = {
      x: u1Neck.x - Math.cos(u1Rad) * 24,
      y: u1Neck.y - Math.sin(u1Rad) * 24,
    };
    const u1Tip: Point = {
      x: u1Neck.x + Math.cos(u1Rad) * 21,
      y: u1Neck.y + Math.sin(u1Rad) * 21,
    };
    const u1Perp = { x: -Math.sin(u1Rad), y: Math.cos(u1Rad) };

    // Lower Incisor (L1)
    const l1DirDeg = -180 + vals.fma + vals.impa; // Apex -> Incisal Edge
    const l1Rad = degToRad(l1DirDeg);
    const l1Neck: Point = { x: Id.x - 1, y: Id.y + 3 };
    const l1Tip: Point = {
      x: l1Neck.x + Math.cos(l1Rad) * 20,
      y: l1Neck.y + Math.sin(l1Rad) * 20,
    };
    const l1Apex: Point = {
      x: l1Neck.x - Math.cos(l1Rad) * 24,
      y: l1Neck.y - Math.sin(l1Rad) * 24,
    };
    const l1Perp = { x: -Math.sin(l1Rad), y: Math.cos(l1Rad) };

    const pxPerMmBite = 2.6;
    const overjetMm = Math.round(((u1Tip.x - l1Tip.x) / pxPerMmBite) * 10) / 10;
    const overbiteMm = Math.round(((u1Tip.y - l1Tip.y) / pxPerMmBite) * 10) / 10;
    const biteLabel =
      overbiteMm < -0.5 ? 'Open bite' : overbiteMm < 0.5 ? 'Edge to edge' : overbiteMm > 4 ? 'Deep bite' : 'Normal overlap';
    const upperMolarCusp: Point = { x: u1Tip.x - 84, y: u1Tip.y + 1 };
    const lowerMolarCusp: Point = { x: upperMolarCusp.x + (vals.snb - 80) * 4.2, y: l1Tip.y + 6 };

    const u1SnCross =
      lineIntersection(S, N, u1Tip, u1Apex) ?? {
        x: u1Apex.x - Math.cos(u1Rad) * 130,
        y: u1Apex.y - Math.sin(u1Rad) * 130,
      };
    const l1MpCross =
      lineIntersection(Go, Me, l1Tip, l1Apex) ?? {
        x: l1Apex.x - Math.cos(l1Rad) * 35,
        y: l1Apex.y - Math.sin(l1Rad) * 35,
      };

    // Soft tissue profile
    const GPrime: Point = { x: 372, y: 50 };
    const NPrime: Point = { x: 371, y: 76 };
    const Prn: Point = {
      x: 425 + (vals.softTissueConvexity - 12) * 0.25,
      y: 174,
    };
    const PogPrime: Point = {
      x: Pog.x + 16,
      y: Pog.y + 2,
    };

    const eVecX = PogPrime.x - Prn.x;
    const eVecY = PogPrime.y - Prn.y;
    const eLen = Math.hypot(eVecX, eVecY) || 1;
    const eNormal: Point = { x: eVecY / eLen, y: -eVecX / eLen };

    const pxPerMm = 2.6;
    const Sn: Point = {
      x:
        382 +
        snaShift * 0.65 +
        (vals.uLipThickness - 15) * 0.55 -
        (vals.nla - 102) * 0.15,
      y: 199 + maxVertShift * 0.45,
    };

    const lsBaseY = Math.max(Sn.y + 18, Math.min(u1Tip.y - 2, Sn.y + 28));
    const lsOnE = pointOnLineAtY(Prn, PogPrime, lsBaseY);
    const Ls: Point = {
      x: lsOnE.x + eNormal.x * (vals.uLipE * pxPerMm),
      y: lsOnE.y + eNormal.y * (vals.uLipE * pxPerMm),
    };

    const liBaseY = Math.max(lsBaseY + 18, l1Tip.y + 8);
    const liOnE = pointOnLineAtY(Prn, PogPrime, liBaseY);
    const Li: Point = {
      x: liOnE.x + eNormal.x * (vals.lLipE * pxPerMm),
      y: liOnE.y + eNormal.y * (vals.lLipE * pxPerMm),
    };

    const stomionY = (Ls.y + Li.y) / 2;
    const stomionX = (Ls.x + Li.x) / 2 - 4;
    const BPrime: Point = {
      x: B.x + 15,
      y: (Li.y + PogPrime.y) / 2 + 2,
    };
    const MePrime: Point = {
      x: Me.x + 2,
      y: Me.y + 13,
    };

    const nlaOffset = (102 - vals.nla) * 0.25;
    const columella: Point = {
      x: Sn.x + 14 + nlaOffset,
      y: Sn.y - 8,
    };

    return {
      S, N, Po, Or, PNS, ANS, A, Pr, Ar, Co, Go, Me, Gn, Pog, B, Id,
      u1Tip, u1Apex, u1Neck, u1Perp, u1SnCross,
      l1Tip, l1Apex, l1Neck, l1Perp, l1MpCross,
      GPrime, NPrime, Prn, columella, Sn, Ls,
      stomion: { x: stomionX, y: stomionY },
      Li, BPrime, PogPrime, MePrime,
      overjetMm, overbiteMm, biteLabel, upperMolarCusp, lowerMolarCusp,
    };
  };

  const geo = useMemo(
    () => computeGeo(effectiveValues, activeMaxVertMm, activeGenioMm),
    [effectiveValues, activeMaxVertMm, activeGenioMm]
  );

  const preOpGeo = useMemo(
    () => (vtoPlan.enabled && vtoPlan.showGhost ? computeGeo(values, 0, 0) : null),
    [values, vtoPlan.enabled, vtoPlan.showGhost]
  );

  useEffect(() => {
    if (!onSurgicalVtoChange) return;
    if (!vtoPlan.enabled) {
      onSurgicalVtoChange(null);
      return;
    }
    onSurgicalVtoChange({
      postValues: effectiveValues,
      overjetMm: geo.overjetMm,
      overbiteMm: geo.overbiteMm,
      leFortApMm: vtoPlan.leFortApMm,
      leFortVertMm: vtoPlan.leFortVertMm,
      bssoApMm: vtoPlan.bssoApMm,
      genioApMm: vtoPlan.genioApMm,
      inferencePoints: buildSurgicalVtoInference(
        values,
        effectiveValues,
        vtoPlan,
        geo.overjetMm,
        geo.overbiteMm
      ),
    });
  }, [onSurgicalVtoChange, vtoPlan, values, effectiveValues, geo.overjetMm, geo.overbiteMm]);

  const toggleSelect = (s: AnatomicalStructure) => {
    onSelectStructure(selectedStructure === s ? null : s);
  };

  // Helper paths for anatomical silhouettes
  const cranialOutlinePath = `M 92 210 C 70 155, 82 65, 165 34 C 245 8, 340 24, 360 72 L ${geo.N.x} ${geo.N.y} L ${geo.N.x + 15} ${geo.N.y + 42}`;
  const maxillaPath = `M ${geo.PNS.x} ${geo.PNS.y} L ${geo.ANS.x} ${geo.ANS.y} Q ${geo.A.x + 3} ${geo.A.y - 6}, ${geo.A.x} ${geo.A.y} Q ${geo.A.x + 1} ${geo.Pr.y - 6}, ${geo.Pr.x} ${geo.Pr.y} L ${geo.Pr.x - 16} ${geo.Pr.y + 1} Q ${geo.PNS.x + 48} ${geo.PNS.y + 22}, ${geo.PNS.x} ${geo.PNS.y} Z`;

  // Mandibular outline with symphysis
  const mandiblePath = `M ${geo.Co.x} ${geo.Co.y} Q ${geo.Co.x - 6} ${geo.Co.y + 45}, ${geo.Go.x} ${geo.Go.y} L ${geo.Me.x} ${geo.Me.y} Q ${geo.Gn.x + 4} ${geo.Gn.y + 4}, ${geo.Pog.x} ${geo.Pog.y} Q ${geo.B.x + 3} ${geo.B.y + 14}, ${geo.B.x} ${geo.B.y} L ${geo.Id.x} ${geo.Id.y} L ${geo.Id.x - 13} ${geo.Id.y + 2} Q ${geo.B.x - 12} ${geo.B.y + 22}, ${geo.Me.x - 14} ${geo.Me.y - 16} L ${geo.Go.x + 16} ${geo.Go.y - 18} Q ${geo.Co.x + 18} ${geo.Co.y + 38}, ${geo.Co.x + 12} ${geo.Co.y} Z`;

  // Tooth polygon helper
  const u1Poly = [
    `${geo.u1Apex.x + geo.u1Perp.x * 1.2},${geo.u1Apex.y + geo.u1Perp.y * 1.2}`,
    `${geo.u1Neck.x + geo.u1Perp.x * 4.5},${geo.u1Neck.y + geo.u1Perp.y * 4.5}`,
    `${geo.u1Tip.x + geo.u1Perp.x * 1.2},${geo.u1Tip.y + geo.u1Perp.y * 1.2}`,
    `${geo.u1Tip.x - geo.u1Perp.x * 1.8},${geo.u1Tip.y - geo.u1Perp.y * 1.8}`,
    `${geo.u1Neck.x - geo.u1Perp.x * 4.8},${geo.u1Neck.y - geo.u1Perp.y * 4.8}`,
    `${geo.u1Apex.x - geo.u1Perp.x * 1.2},${geo.u1Apex.y - geo.u1Perp.y * 1.2}`,
  ].join(' ');

  const l1Poly = [
    `${geo.l1Apex.x + geo.l1Perp.x * 1.1},${geo.l1Apex.y + geo.l1Perp.y * 1.1}`,
    `${geo.l1Neck.x + geo.l1Perp.x * 3.8},${geo.l1Neck.y + geo.l1Perp.y * 3.8}`,
    `${geo.l1Tip.x + geo.l1Perp.x * 1.1},${geo.l1Tip.y + geo.l1Perp.y * 1.1}`,
    `${geo.l1Tip.x - geo.l1Perp.x * 1.4},${geo.l1Tip.y - geo.l1Perp.y * 1.4}`,
    `${geo.l1Neck.x - geo.l1Perp.x * 4.0},${geo.l1Neck.y - geo.l1Perp.y * 4.0}`,
    `${geo.l1Apex.x - geo.l1Perp.x * 1.1},${geo.l1Apex.y - geo.l1Perp.y * 1.1}`,
  ].join(' ');

  const softTissuePath = `M ${geo.GPrime.x} ${geo.GPrime.y} Q ${geo.NPrime.x - 4} ${geo.NPrime.y - 6}, ${geo.NPrime.x} ${geo.NPrime.y} Q ${geo.NPrime.x + 18} ${geo.NPrime.y + 42}, ${geo.Prn.x} ${geo.Prn.y} Q ${geo.Prn.x + 4} ${geo.Prn.y + 12}, ${geo.columella.x} ${geo.columella.y} L ${geo.Sn.x} ${geo.Sn.y} Q ${geo.Sn.x + 2} ${geo.Sn.y + 11}, ${geo.Ls.x} ${geo.Ls.y} Q ${geo.Ls.x + 1} ${geo.stomion.y - 3}, ${geo.stomion.x} ${geo.stomion.y} Q ${geo.Li.x + 2} ${geo.stomion.y + 4}, ${geo.Li.x} ${geo.Li.y} Q ${geo.BPrime.x - 2} ${geo.BPrime.y - 6}, ${geo.BPrime.x} ${geo.BPrime.y} Q ${geo.PogPrime.x + 4} ${geo.PogPrime.y - 12}, ${geo.PogPrime.x} ${geo.PogPrime.y} Q ${geo.MePrime.x + 12} ${geo.MePrime.y}, ${geo.MePrime.x - 48} ${geo.MePrime.y + 6}`;

  return (
    <section
      aria-label="Interactive Lateral Cephalogram Tracing"
      className="print-panel-full relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_-2px_rgba(15,23,42,0.05)]"
    >
      {/* Top Visualizer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/80 bg-gradient-to-r from-slate-50/90 to-white px-4 py-3 sm:px-5">
        <div>
          <h2 className="inline-block rounded-lg bg-teal-50 px-2.5 py-1 text-sm font-extrabold tracking-tight text-[#0F766E] ring-1 ring-teal-700/15 sm:text-base">
            Interactive Lateral Cephalogram Tracing
          </h2>
          <p className="no-print mt-1 text-[11px] text-slate-500">
            Drag the chin forward, back, up, or down. The front teeth show the bite.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-1.5">
          <LayerToggle
            active={showPlanes}
            onClick={() => setShowPlanes((p) => !p)}
            label="Planes"
          />
          <LayerToggle
            active={showAxes}
            onClick={() => setShowAxes((p) => !p)}
            label="U1/L1 Axes"
          />
          <LayerToggle
            active={showELine}
            onClick={() => setShowELine((p) => !p)}
            label="E-Line"
          />
          <LayerToggle
            active={showLandmarks}
            onClick={() => setShowLandmarks((p) => !p)}
            label="Landmarks"
          />
          <button
            type="button"
            onClick={() => setXrayDark((d) => !d)}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              xrayDark
                ? 'border-slate-700 bg-slate-900 text-cyan-300 shadow-xs'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {xrayDark ? <Sun className="h-3 w-3" aria-hidden="true" /> : <Moon className="h-3 w-3" aria-hidden="true" />}
            X-Ray Dark
          </button>
          <button
            type="button"
            onClick={() => setVtoPlan((p) => ({ ...p, enabled: !p.enabled }))}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              vtoPlan.enabled
                ? 'border-indigo-700/30 bg-indigo-600 text-white shadow-xs'
                : 'border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100'
            }`}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Surgical VTO
          </button>
        </div>
      </div>

      {/* SVG Tracing Stage */}
      <div className={`relative px-3 py-3 transition-colors ${xrayDark ? 'bg-[#0B1120]' : 'bg-[#FBFDFF]'}`}>
        <svg
          id="ceph-tracing-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 560 470"
          className="mx-auto block h-auto w-full max-h-[410px] select-none"
          role="img"
          aria-label="Dynamic lateral cephalogram tracing diagram"
        >
          <defs>
            <pattern id="cephGrid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke={xrayDark ? '#1E293B' : '#F1F5F9'}
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="560" height="470" fill={xrayDark ? '#0B1120' : '#FBFDFF'} />
          <rect width="560" height="470" fill="url(#cephGrid)" />

          {/* Cranial Vault & Nasal Bone */}
          <path
            d={cranialOutlinePath}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          {/* Orbital Rim */}
          <path
            d={`M ${geo.Or.x - 10} ${geo.Or.y - 26} Q ${geo.Or.x - 16} ${geo.Or.y - 6}, ${geo.Or.x} ${geo.Or.y} Q ${geo.Or.x + 8} ${geo.Or.y + 1}, ${geo.Or.x + 12} ${geo.Or.y - 6}`}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Ear Canal Porion Circle */}
          <circle cx={geo.Po.x} cy={geo.Po.y + 6} r="7" fill="none" stroke="#94A3B8" strokeWidth="1.3" />

          {/* Pre-Op Ghost Overlay (when Surgical VTO is active) */}
          {preOpGeo && (
            <g className="pointer-events-none" opacity="0.45">
              <path
                d={`M ${preOpGeo.PNS.x} ${preOpGeo.PNS.y} L ${preOpGeo.ANS.x} ${preOpGeo.ANS.y} Q ${preOpGeo.A.x + 3} ${preOpGeo.A.y - 6}, ${preOpGeo.A.x} ${preOpGeo.A.y} Q ${preOpGeo.A.x + 1} ${preOpGeo.Pr.y - 6}, ${preOpGeo.Pr.x} ${preOpGeo.Pr.y} L ${preOpGeo.Pr.x - 16} ${preOpGeo.Pr.y + 1} Q ${preOpGeo.PNS.x + 48} ${preOpGeo.PNS.y + 22}, ${preOpGeo.PNS.x} ${preOpGeo.PNS.y} Z`}
                fill="none"
                stroke="#64748B"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <path
                d={`M ${preOpGeo.Co.x} ${preOpGeo.Co.y} Q ${preOpGeo.Co.x - 6} ${preOpGeo.Co.y + 45}, ${preOpGeo.Go.x} ${preOpGeo.Go.y} L ${preOpGeo.Me.x} ${preOpGeo.Me.y} Q ${preOpGeo.Gn.x + 4} ${preOpGeo.Gn.y + 4}, ${preOpGeo.Pog.x} ${preOpGeo.Pog.y} Q ${preOpGeo.B.x + 3} ${preOpGeo.B.y + 14}, ${preOpGeo.B.x} ${preOpGeo.B.y} L ${preOpGeo.Id.x} ${preOpGeo.Id.y} L ${preOpGeo.Id.x - 13} ${preOpGeo.Id.y + 2} Q ${preOpGeo.B.x - 12} ${preOpGeo.B.y + 22}, ${preOpGeo.Me.x - 14} ${preOpGeo.Me.y - 16} L ${preOpGeo.Go.x + 16} ${preOpGeo.Go.y - 18} Q ${preOpGeo.Co.x + 18} ${preOpGeo.Co.y + 38}, ${preOpGeo.Co.x + 12} ${preOpGeo.Co.y} Z`}
                fill="none"
                stroke="#64748B"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <path
                d={`M ${preOpGeo.GPrime.x} ${preOpGeo.GPrime.y} Q ${preOpGeo.NPrime.x - 4} ${preOpGeo.NPrime.y - 6}, ${preOpGeo.NPrime.x} ${preOpGeo.NPrime.y} Q ${preOpGeo.NPrime.x + 18} ${preOpGeo.NPrime.y + 42}, ${preOpGeo.Prn.x} ${preOpGeo.Prn.y} Q ${preOpGeo.Prn.x + 4} ${preOpGeo.Prn.y + 12}, ${preOpGeo.columella.x} ${preOpGeo.columella.y} L ${preOpGeo.Sn.x} ${preOpGeo.Sn.y} Q ${preOpGeo.Sn.x + 2} ${preOpGeo.Sn.y + 11}, ${preOpGeo.Ls.x} ${preOpGeo.Ls.y} Q ${preOpGeo.Ls.x + 1} ${preOpGeo.stomion.y - 3}, ${preOpGeo.stomion.x} ${preOpGeo.stomion.y} Q ${preOpGeo.Li.x + 2} ${preOpGeo.stomion.y + 4}, ${preOpGeo.Li.x} ${preOpGeo.Li.y} Q ${preOpGeo.BPrime.x - 2} ${preOpGeo.BPrime.y - 6}, ${preOpGeo.BPrime.x} ${preOpGeo.BPrime.y} Q ${preOpGeo.PogPrime.x + 4} ${preOpGeo.PogPrime.y - 12}, ${preOpGeo.PogPrime.x} ${preOpGeo.PogPrime.y} Q ${preOpGeo.MePrime.x + 12} ${preOpGeo.MePrime.y}, ${preOpGeo.MePrime.x - 48} ${preOpGeo.MePrime.y + 6}`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </g>
          )}

          {/* Reference Planes */}
          {showPlanes && (
            <g className="pointer-events-none">
              {/* S-N Plane */}
              <line
                x1={geo.S.x - 30}
                y1={geo.S.y + 3.9}
                x2={geo.N.x + 70}
                y2={geo.N.y - 9.1}
                stroke="#475569"
                strokeWidth="1.3"
              />
              <text
                x={geo.S.x - 28}
                y={geo.S.y - 3}
                className="fill-slate-600 font-mono text-[10px] font-semibold"
              >
                S–N
              </text>

              {/* Frankfort Horizontal (FH) */}
              <line
                x1={geo.Po.x - 20}
                y1={geo.Po.y}
                x2={455}
                y2={geo.Or.y}
                stroke="#64748B"
                strokeWidth="1.15"
                strokeDasharray="5 4"
              />
              <text
                x={435}
                y={geo.Or.y - 5}
                className="fill-slate-500 font-mono text-[10px] font-semibold"
              >
                FH
              </text>

              {/* Mandibular Plane (Go-Me) */}
              <line
                x1={geo.Go.x - 22}
                y1={geo.Go.y - 22 * Math.tan(degToRad(values.fma))}
                x2={geo.Me.x + 48}
                y2={geo.Me.y + 48 * Math.tan(degToRad(values.fma))}
                stroke="#0284C7"
                strokeWidth="1.25"
                strokeDasharray="4 3"
              />
              <text
                x={geo.Me.x + 36}
                y={geo.Me.y + 48 * Math.tan(degToRad(values.fma)) - 6}
                className="fill-sky-700 font-mono text-[10px] font-semibold"
              >
                MP
              </text>

              {/* Jarabak Posterior Cranial Base (S–Ar) & Ramus (Ar–Go) */}
              <line
                x1={geo.S.x}
                y1={geo.S.y}
                x2={geo.Ar.x}
                y2={geo.Ar.y}
                stroke="#6366F1"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />
              <line
                x1={geo.Ar.x}
                y1={geo.Ar.y}
                x2={geo.Go.x}
                y2={geo.Go.y}
                stroke="#6366F1"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />

              {/* NA and NB Lines (Subtle) */}
              <line
                x1={geo.N.x}
                y1={geo.N.y}
                x2={geo.A.x}
                y2={geo.A.y}
                stroke={selectedStructure === 'maxilla' ? '#0F766E' : '#CBD5E1'}
                strokeWidth={selectedStructure === 'maxilla' ? '1.6' : '1'}
              />
              <line
                x1={geo.N.x}
                y1={geo.N.y}
                x2={geo.B.x}
                y2={geo.B.y}
                stroke={selectedStructure === 'mandible' ? '#0284C7' : '#CBD5E1'}
                strokeWidth={selectedStructure === 'mandible' ? '1.6' : '1'}
              />

              {/* Live Angle Arc when structure is selected */}
              {selectedStructure === 'maxilla' && (
                <g>
                  <circle cx={geo.N.x} cy={geo.N.y} r="22" fill="none" stroke="#0F766E" strokeWidth="1.5" strokeDasharray="3 2" />
                  <text x={geo.N.x - 28} y={geo.N.y + 24} className="fill-teal-700 font-mono text-[9.5px] font-bold">
                    SNA {effectiveValues.sna}°
                  </text>
                </g>
              )}
              {selectedStructure === 'mandible' && (
                <g>
                  <circle cx={geo.N.x} cy={geo.N.y} r="28" fill="none" stroke="#0284C7" strokeWidth="1.5" strokeDasharray="3 2" />
                  <text x={geo.N.x - 34} y={geo.N.y + 34} className="fill-sky-700 font-mono text-[9.5px] font-bold">
                    SNB {effectiveValues.snb}° · FMA {effectiveValues.fma}°
                  </text>
                </g>
              )}
              {selectedStructure === 'upperIncisor' && (
                <g>
                  <circle cx={geo.u1SnCross.x} cy={geo.u1SnCross.y} r="16" fill="none" stroke="#0F766E" strokeWidth="1.5" strokeDasharray="3 2" />
                  <text x={geo.u1SnCross.x - 10} y={geo.u1SnCross.y + 24} className="fill-teal-700 font-mono text-[9.5px] font-bold">
                    U1–SN {effectiveValues.u1Sn}°
                  </text>
                </g>
              )}
              {selectedStructure === 'lowerIncisor' && (
                <g>
                  <circle cx={geo.l1MpCross.x} cy={geo.l1MpCross.y} r="15" fill="none" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
                  <text x={geo.l1MpCross.x - 26} y={geo.l1MpCross.y - 14} className="fill-amber-700 font-mono text-[9.5px] font-bold">
                    IMPA {effectiveValues.impa}°
                  </text>
                </g>
              )}
            </g>
          )}

          {/* MAXILLA (Interactive Target) */}
          <g
            onClick={() => toggleSelect('maxilla')}
            className="cursor-pointer group"
            role="button"
            tabIndex={0}
            aria-label="Select Maxilla"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') toggleSelect('maxilla');
            }}
          >
            <path
              d={maxillaPath}
              fill={selectedStructure === 'maxilla' ? '#CCFBF1' : '#F1F5F9'}
              fillOpacity={selectedStructure === 'maxilla' ? 0.9 : 0.75}
              stroke={selectedStructure === 'maxilla' ? '#0F766E' : '#475569'}
              strokeWidth={selectedStructure === 'maxilla' ? 2.4 : 1.6}
              className="transition-colors group-hover:stroke-[#0F766E]"
            />
            {/* Generous hit target */}
            <rect
              x={geo.PNS.x - 10}
              y={geo.ANS.y - 16}
              width={geo.ANS.x - geo.PNS.x + 25}
              height={60}
              fill="transparent"
            />
          </g>

          {/* MANDIBLE (drag around the condyle: horizontal = sagittal, vertical = open/close) */}
          <g
            className="cursor-grab group touch-none"
            role="button"
            tabIndex={0}
            aria-label="Drag mandible forward, back, up, or down"
            onPointerDown={(event) => {
              (event.currentTarget as Element).setPointerCapture(event.pointerId);
              jawDrag.current = {
                x: event.clientX,
                y: event.clientY,
                snb: values.snb,
                fma: values.fma,
                moved: false,
              };
            }}
            onPointerMove={(event) => {
              const drag = jawDrag.current;
              if (!drag) return;
              const dx = event.clientX - drag.x;
              const dy = event.clientY - drag.y;
              if (Math.hypot(dx, dy) > 4) drag.moved = true;
              if (!drag.moved) return;
              onUpdateParam('snb', Math.round((drag.snb + dx / 7) * 10) / 10);
              onUpdateParam('fma', Math.round((drag.fma + dy / 7) * 10) / 10);
            }}
            onPointerUp={() => {
              const drag = jawDrag.current;
              jawDrag.current = null;
              if (drag && !drag.moved) toggleSelect('mandible');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') toggleSelect('mandible');
            }}
          >
            <path
              d={mandiblePath}
              fill={selectedStructure === 'mandible' ? '#CCFBF1' : '#F1F5F9'}
              fillOpacity={selectedStructure === 'mandible' ? 0.85 : 0.75}
              stroke={selectedStructure === 'mandible' ? '#0F766E' : '#475569'}
              strokeWidth={selectedStructure === 'mandible' ? 2.4 : 1.6}
              className="transition-colors group-hover:stroke-[#0F766E]"
            />
            <rect
              x={Math.min(geo.Go.x, geo.Pog.x) - 8}
              y={Math.min(geo.Go.y, geo.Id.y) - 8}
              width={Math.abs(geo.Pog.x - geo.Go.x) + 28}
              height={geo.Me.y - Math.min(geo.Go.y, geo.Id.y) + 22}
              fill="transparent"
            />
          </g>

          {/* Incisor Extended Axes */}
          {showAxes && (
            <g className="pointer-events-none">
              {/* U1 Axis to SN */}
              <line
                x1={geo.u1Tip.x}
                y1={geo.u1Tip.y}
                x2={geo.u1SnCross.x}
                y2={geo.u1SnCross.y}
                stroke="#0F766E"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {/* L1 Axis to MP */}
              <line
                x1={geo.l1Tip.x}
                y1={geo.l1Tip.y}
                x2={geo.l1MpCross.x}
                y2={geo.l1MpCross.y}
                stroke="#D97706"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </g>
          )}

          {/* UPPER INCISOR (Interactive Target) */}
          <g
            onClick={() => toggleSelect('upperIncisor')}
            className="cursor-pointer group"
            role="button"
            tabIndex={0}
            aria-label="Select Upper Incisor"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') toggleSelect('upperIncisor');
            }}
          >
            <polygon
              points={u1Poly}
              fill={selectedStructure === 'upperIncisor' ? '#14B8A6' : '#FFFFFF'}
              stroke={selectedStructure === 'upperIncisor' ? '#0F766E' : '#0F766E'}
              strokeWidth={selectedStructure === 'upperIncisor' ? 2.4 : 1.8}
              className="transition-colors"
            />
            <circle cx={geo.u1Tip.x} cy={geo.u1Tip.y} r="14" fill="transparent" />
          </g>

          {/* MOLAR OCCLUSION */}
          <g className="pointer-events-none" aria-hidden="true">
            <MolarCrown
              cusp={geo.upperMolarCusp}
              toward="up"
              fill="#FFFFFF"
              stroke="#0F766E"
            />
            <MolarCrown
              cusp={geo.lowerMolarCusp}
              toward="down"
              fill="#FFFFFF"
              stroke="#D97706"
            />
          </g>

          {/* LOWER INCISOR (Interactive Target) */}
          <g
            onClick={() => toggleSelect('lowerIncisor')}
            className="cursor-pointer group"
            role="button"
            tabIndex={0}
            aria-label="Select Lower Incisor"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') toggleSelect('lowerIncisor');
            }}
          >
            <polygon
              points={l1Poly}
              fill={selectedStructure === 'lowerIncisor' ? '#F59E0B' : '#FFFFFF'}
              stroke={selectedStructure === 'lowerIncisor' ? '#B45309' : '#D97706'}
              strokeWidth={selectedStructure === 'lowerIncisor' ? 2.4 : 1.8}
              className="transition-colors"
            />
            <circle cx={geo.l1Tip.x} cy={geo.l1Tip.y} r="14" fill="transparent" />
          </g>

          {/* SOFT TISSUE DRAPE (Interactive Target) */}
          <g
            onClick={() => toggleSelect('softTissue')}
            className="cursor-pointer group"
            role="button"
            tabIndex={0}
            aria-label="Select Soft Tissue Lips"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') toggleSelect('softTissue');
            }}
          >
            <path
              d={softTissuePath}
              fill="none"
              stroke={selectedStructure === 'softTissue' ? '#0F766E' : '#1E293B'}
              strokeWidth={selectedStructure === 'softTissue' ? 3.2 : 2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-colors group-hover:stroke-[#0F766E]"
            />
            {/* Generous invisible hit path along lips & profile */}
            <path
              d={softTissuePath}
              fill="none"
              stroke="transparent"
              strokeWidth="20"
            />
          </g>

          {/* Ricketts E-Line */}
          {showELine && (
            <g className="pointer-events-none">
              <line
                x1={geo.Prn.x}
                y1={geo.Prn.y}
                x2={geo.PogPrime.x}
                y2={geo.PogPrime.y}
                stroke="#DC2626"
                strokeWidth="1.4"
                strokeDasharray="6 3"
              />
              <text
                x={(geo.Prn.x + geo.PogPrime.x) / 2 + 12}
                y={(geo.Prn.y + geo.PogPrime.y) / 2}
                className="fill-rose-700 font-mono text-[10px] font-semibold"
              >
                E-Line
              </text>
            </g>
          )}

          {/* Landmark Dots & Labels */}
          {showLandmarks && (
            <g className="pointer-events-none">
              <LandmarkDot pt={geo.S} label="S" dx={-11} dy={-4} />
              <LandmarkDot pt={geo.N} label="N" dx={-12} dy={-6} />
              <LandmarkDot pt={geo.Po} label="Po" dx={-16} dy={-4} />
              <LandmarkDot pt={geo.Or} label="Or" dx={-14} dy={-6} />
              <LandmarkDot pt={geo.Ar} label="Ar" dx={-16} dy={3} color="#4F46E5" />
              <LandmarkDot pt={geo.PNS} label="PNS" dx={-22} dy={-4} />
              <LandmarkDot pt={geo.ANS} label="ANS" dx={6} dy={-4} />
              <LandmarkDot pt={geo.A} label="A" dx={-13} dy={3} />
              <LandmarkDot pt={geo.B} label="B" dx={-13} dy={3} />
              <LandmarkDot pt={geo.Pog} label="Pog" dx={-24} dy={4} />
              <LandmarkDot pt={geo.Go} label="Go" dx={-18} dy={4} />
              <LandmarkDot pt={geo.Me} label="Me" dx={-12} dy={14} />
              <LandmarkDot pt={geo.GPrime} label="G'" dx={7} dy={4} color="#0F766E" />
              <LandmarkDot pt={geo.Prn} label="Prn" dx={7} dy={3} color="#0F766E" />
              <LandmarkDot pt={geo.Sn} label="Sn" dx={7} dy={-2} color="#0F766E" />
              <LandmarkDot pt={geo.Ls} label="Ls" dx={8} dy={2} color="#0F766E" />
              <LandmarkDot pt={geo.Li} label="Li" dx={8} dy={4} color="#0F766E" />
              <LandmarkDot pt={geo.PogPrime} label="Pog'" dx={7} dy={4} color="#0F766E" />
            </g>
          )}

          {/* Compact Live Telemetry Corner Legend inside SVG */}
          <g transform="translate(14, 16)" className="pointer-events-none">
            <rect
              x="0"
              y="0"
              width="215"
              height="98"
              rx="6"
              fill="#FFFFFF"
              fillOpacity="0.92"
              stroke="#E2E8F0"
            />
            <text x="10" y="18" className="fill-slate-800 font-mono text-[10px] font-semibold">
              SNA {effectiveValues.sna}° · SNB {effectiveValues.snb}° · ANB {effectiveValues.anb}°
            </text>
            <text x="10" y="33" className="fill-slate-800 font-mono text-[10px] font-semibold">
              FMA {effectiveValues.fma}° · SN–GoGn {effectiveValues.snGoGn}°
            </text>
            <text x="10" y="48" className="fill-indigo-700 font-mono text-[10px] font-semibold">
              Björk {Math.round((effectiveValues.saddleAngle + effectiveValues.articularAngle + effectiveValues.gonialAngle) * 10) / 10}° · Go–Me {effectiveValues.mandibularLength}mm
            </text>
            <text x="10" y="63" className="fill-teal-800 font-mono text-[10px] font-semibold">
              U1–SN {effectiveValues.u1Sn}° · IMPA {effectiveValues.impa}°
            </text>
            <text x="10" y="76" className="fill-rose-700 font-mono text-[10px] font-semibold">
              NLA {effectiveValues.nla}° · E {effectiveValues.uLipE}/{effectiveValues.lLipE}mm
            </text>
            <text x="10" y="91" className="fill-teal-800 font-mono text-[10px] font-bold">
              OJ {formatMm(geo.overjetMm)} mm · OB {formatMm(geo.overbiteMm)} mm
            </text>
          </g>
        </svg>

        {/* Inline Floating Quick-Adjust Bar when an anatomical structure is tapped */}
        {selectedStructure && (
          <div className="no-print mx-2 mb-1 mt-1 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-700/30 bg-teal-50/95 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-teal-950">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span>
                {selectedStructure === 'maxilla' && 'Maxilla (Point A / SNA)'}
                {selectedStructure === 'mandible' && 'Mandible (SNB & FMA)'}
                {selectedStructure === 'upperIncisor' && 'Upper Incisor (U1)'}
                {selectedStructure === 'lowerIncisor' && 'Lower Incisor (L1)'}
                {selectedStructure === 'softTissue' && 'Soft Tissue Lips (NLA & E-Line)'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedStructure === 'maxilla' && (
                <>
                  <QuickAdjustButton
                    label={`SNA (${values.sna}°)`}
                    onMinus={() => onUpdateParam('sna', values.sna - 1)}
                    onPlus={() => onUpdateParam('sna', values.sna + 1)}
                    minusText="Set Back"
                    plusText="Advance"
                  />
                  <QuickAdjustButton
                    label={`Up / down (${maxillaVerticalMm > 0 ? `+${maxillaVerticalMm}` : maxillaVerticalMm} mm)`}
                    onMinus={() => setMaxillaVerticalMm((v) => Math.max(-6, Math.round((v - 0.5) * 10) / 10))}
                    onPlus={() => setMaxillaVerticalMm((v) => Math.min(6, Math.round((v + 0.5) * 10) / 10))}
                    minusText="Up"
                    plusText="Down"
                  />
                  <QuickAdjustButton
                    label={`Wits (${values.wits} mm)`}
                    onMinus={() => onUpdateParam('wits', values.wits - 1)}
                    onPlus={() => onUpdateParam('wits', values.wits + 1)}
                    minusText="-1"
                    plusText="+1"
                  />
                </>
              )}

              {selectedStructure === 'mandible' && (
                <>
                  <QuickAdjustButton
                    label={`Forward / back (SNB ${values.snb}°)`}
                    onMinus={() => onUpdateParam('snb', values.snb - 1)}
                    onPlus={() => onUpdateParam('snb', values.snb + 1)}
                    minusText="Back"
                    plusText="Forward"
                  />
                  <QuickAdjustButton
                    label={`Up / down (FMA ${values.fma}°)`}
                    onMinus={() => onUpdateParam('fma', values.fma - 1)}
                    onPlus={() => onUpdateParam('fma', values.fma + 1)}
                    minusText="Up"
                    plusText="Down"
                  />
                </>
              )}

              {selectedStructure === 'upperIncisor' && (
                <>
                  <QuickAdjustButton
                    label={`U1–SN (${values.u1Sn}°)`}
                    onMinus={() => onUpdateParam('u1Sn', values.u1Sn - 2)}
                    onPlus={() => onUpdateParam('u1Sn', values.u1Sn + 2)}
                    minusText="Retrocline"
                    plusText="Procline"
                  />
                  <QuickAdjustButton
                    label={`U1–NA (${values.u1Na}°)`}
                    onMinus={() => onUpdateParam('u1Na', values.u1Na - 2)}
                    onPlus={() => onUpdateParam('u1Na', values.u1Na + 2)}
                    minusText="-2°"
                    plusText="+2°"
                  />
                </>
              )}

              {selectedStructure === 'lowerIncisor' && (
                <>
                  <QuickAdjustButton
                    label={`IMPA (${values.impa}°)`}
                    onMinus={() => onUpdateParam('impa', values.impa - 2)}
                    onPlus={() => onUpdateParam('impa', values.impa + 2)}
                    minusText="Retrocline"
                    plusText="Procline"
                  />
                  <QuickAdjustButton
                    label={`L1–NB (${values.l1Nb}°)`}
                    onMinus={() => onUpdateParam('l1Nb', values.l1Nb - 2)}
                    onPlus={() => onUpdateParam('l1Nb', values.l1Nb + 2)}
                    minusText="-2°"
                    plusText="+2°"
                  />
                </>
              )}

              {selectedStructure === 'softTissue' && (
                <>
                  <QuickAdjustButton
                    label={`NLA (${values.nla}°)`}
                    onMinus={() => onUpdateParam('nla', values.nla - 2)}
                    onPlus={() => onUpdateParam('nla', values.nla + 2)}
                    minusText="Acute"
                    plusText="Obtuse"
                  />
                  <QuickAdjustButton
                    label={`UL–E (${values.uLipE} mm)`}
                    onMinus={() => onUpdateParam('uLipE', values.uLipE - 1)}
                    onPlus={() => onUpdateParam('uLipE', values.uLipE + 1)}
                    minusText="Retract"
                    plusText="Protrude"
                  />
                  <QuickAdjustButton
                    label={`LL–E (${values.lLipE} mm)`}
                    onMinus={() => onUpdateParam('lLipE', values.lLipE - 1)}
                    onPlus={() => onUpdateParam('lLipE', values.lLipE + 1)}
                    minusText="Retract"
                    plusText="Protrude"
                  />
                </>
              )}

              <button
                type="button"
                onClick={() => onSelectStructure(null)}
                aria-label="Close structure quick adjust"
                className="ml-1 rounded p-1 text-teal-800 hover:bg-teal-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {vtoPlan.enabled && (
          <div className="no-print mx-2 mb-2 mt-2 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200/70 pb-2">
              <div>
                <span className="font-bold text-indigo-950">Surgical VTO Planner</span>
                <span className="ml-2 text-[11px] text-indigo-800/80">
                  Decompensation + Le Fort I + BSSO + Genioplasty (Epker/Proffit ratios)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setVtoPlan((p) => ({ ...p, decompensate: !p.decompensate }))}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    vtoPlan.decompensate
                      ? 'border-indigo-700/30 bg-indigo-600 text-white'
                      : 'border-indigo-200 bg-white text-indigo-800'
                  }`}
                >
                  {vtoPlan.decompensate ? 'Decompensated (U1 22° / IMPA 90°)' : 'Decompensate Incisors'}
                </button>
                <button
                  type="button"
                  onClick={() => setVtoPlan((p) => ({ ...p, showGhost: !p.showGhost }))}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    vtoPlan.showGhost
                      ? 'border-slate-300 bg-slate-800 text-white'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {vtoPlan.showGhost ? 'Pre-Op Ghost On' : 'Pre-Op Ghost Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setVtoPlan(suggestIdealSurgicalVto(values))}
                  className="inline-flex items-center gap-1 rounded-md border border-teal-700/30 bg-[#117F73] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0E6A60] cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Auto-Solve VTO
                </button>
                <button
                  type="button"
                  onClick={() => setVtoPlan({ ...DEFAULT_SURGICAL_VTO, enabled: true })}
                  aria-label="Reset Surgical VTO"
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              <QuickAdjustButton
                label={`Le Fort I AP (${vtoPlan.leFortApMm > 0 ? `+${vtoPlan.leFortApMm}` : vtoPlan.leFortApMm} mm)`}
                onMinus={() => setVtoPlan((p) => ({ ...p, leFortApMm: Math.max(-8, Math.round((p.leFortApMm - 0.5) * 10) / 10) }))}
                onPlus={() => setVtoPlan((p) => ({ ...p, leFortApMm: Math.min(10, Math.round((p.leFortApMm + 0.5) * 10) / 10) }))}
                minusText="Back"
                plusText="Adv"
              />
              <QuickAdjustButton
                label={`Le Fort I Vert (${vtoPlan.leFortVertMm > 0 ? `+${vtoPlan.leFortVertMm}` : vtoPlan.leFortVertMm} mm)`}
                onMinus={() => setVtoPlan((p) => ({ ...p, leFortVertMm: Math.max(-6, Math.round((p.leFortVertMm - 0.5) * 10) / 10) }))}
                onPlus={() => setVtoPlan((p) => ({ ...p, leFortVertMm: Math.min(6, Math.round((p.leFortVertMm + 0.5) * 10) / 10) }))}
                minusText="Impact"
                plusText="Down"
              />
              <QuickAdjustButton
                label={`BSSO Mand (${vtoPlan.bssoApMm > 0 ? `+${vtoPlan.bssoApMm}` : vtoPlan.bssoApMm} mm)`}
                onMinus={() => setVtoPlan((p) => ({ ...p, bssoApMm: Math.max(-12, Math.round((p.bssoApMm - 0.5) * 10) / 10) }))}
                onPlus={() => setVtoPlan((p) => ({ ...p, bssoApMm: Math.min(12, Math.round((p.bssoApMm + 0.5) * 10) / 10) }))}
                minusText="Back"
                plusText="Adv"
              />
              <QuickAdjustButton
                label={`Genioplasty (${vtoPlan.genioApMm > 0 ? `+${vtoPlan.genioApMm}` : vtoPlan.genioApMm} mm)`}
                onMinus={() => setVtoPlan((p) => ({ ...p, genioApMm: Math.max(-8, Math.round((p.genioApMm - 0.5) * 10) / 10) }))}
                onPlus={() => setVtoPlan((p) => ({ ...p, genioApMm: Math.min(10, Math.round((p.genioApMm + 0.5) * 10) / 10) }))}
                minusText="Back"
                plusText="Adv"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-indigo-200/70 bg-white px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-slate-800">
              <span>
                <span className="font-bold text-indigo-900">Predicted Post-Op:</span>{' '}
                ANB {effectiveValues.anb}° · Wits {effectiveValues.wits} mm · FMA {effectiveValues.fma}° · Pog–NB {effectiveValues.pogNb} mm
              </span>
              <span className="text-teal-800 font-semibold">
                E-Line {effectiveValues.uLipE}/{effectiveValues.lLipE} mm · NLA {effectiveValues.nla}°
              </span>
            </div>

            <div className="mt-2.5 rounded-md border border-indigo-200/70 bg-white/90 p-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-indigo-900">
                Surgical VTO Inference (PG Point-Wise Breakdown)
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                {buildSurgicalVtoInference(
                  values,
                  effectiveValues,
                  vtoPlan,
                  geo.overjetMm,
                  geo.overbiteMm
                ).map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="no-print mx-2 mb-3 mt-2 flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Lower jaw</div>
            <p className="font-mono text-xs font-semibold tabular-nums text-slate-900">
              Overjet {formatMm(geo.overjetMm)} mm · Overbite {formatMm(geo.overbiteMm)} mm · {geo.biteLabel}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <QuickAdjustButton
              label="Sagittal"
              onMinus={() => onUpdateParam('snb', values.snb - 1)}
              onPlus={() => onUpdateParam('snb', values.snb + 1)}
              minusText="Back"
              plusText="Forward"
            />
            <QuickAdjustButton
              label="Vertical"
              onMinus={() => onUpdateParam('fma', values.fma - 1)}
              onPlus={() => onUpdateParam('fma', values.fma + 1)}
              minusText="Up"
              plusText="Down"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function formatMm(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

function MolarCrown({
  cusp,
  toward,
  fill,
  stroke,
}: {
  cusp: Point;
  toward: 'up' | 'down';
  fill: string;
  stroke: string;
}) {
  const height = 15;
  const y = toward === 'up' ? cusp.y - height : cusp.y;
  const groove = toward === 'up' ? cusp.y - 3 : cusp.y + 3;
  return (
    <g>
      <rect
        x={cusp.x - 8}
        y={y}
        width="16"
        height={height}
        rx="3"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
      />
      <path
        d={`M ${cusp.x - 4} ${cusp.y} L ${cusp.x} ${groove} L ${cusp.x + 4} ${cusp.y}`}
        fill="none"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </g>
  );
}

function LayerToggle({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
        active
          ? 'border-teal-700/30 bg-teal-50 text-teal-900'
          : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800'
      }`}
    >
      {active ? (
        <Eye className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
      ) : (
        <EyeOff className="h-3 w-3 text-slate-400" aria-hidden="true" />
      )}
      {label}
    </button>
  );
}

function LandmarkDot({
  pt,
  label,
  dx,
  dy,
  color = '#1E293B',
}: {
  pt: Point;
  label: string;
  dx: number;
  dy: number;
  color?: string;
}) {
  return (
    <g>
      <circle cx={pt.x} cy={pt.y} r="2.7" fill={color} stroke="#FFFFFF" strokeWidth="1" />
      <text
        x={pt.x + dx}
        y={pt.y + dy}
        fill={color}
        className="font-mono text-[9.5px] font-semibold"
      >
        {label}
      </text>
    </g>
  );
}

function QuickAdjustButton({
  label,
  onMinus,
  onPlus,
  minusText,
  plusText,
}: {
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusText: string;
  plusText: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1 rounded-md border border-teal-700/20 bg-white px-2 py-1">
      <span className="mr-1 min-w-[8.25rem] font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap text-slate-800">
        {label}
      </span>
      <button
        type="button"
        onClick={onMinus}
        className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-200 cursor-pointer"
      >
        <Minus className="h-2.5 w-2.5" />
        {minusText}
      </button>
      <button
        type="button"
        onClick={onPlus}
        className="inline-flex items-center gap-0.5 rounded bg-teal-600 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-teal-700 cursor-pointer"
      >
        <Plus className="h-2.5 w-2.5" />
        {plusText}
      </button>
    </div>
  );
}
