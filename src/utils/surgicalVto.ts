import { CephValues } from '../types/ceph';

export interface SurgicalVtoPlan {
  enabled: boolean;
  decompensate: boolean;
  showGhost: boolean;
  leFortApMm: number;   // + advancement, - setback
  leFortVertMm: number; // - impaction, + downgraft
  bssoApMm: number;     // + advancement, - setback
  genioApMm: number;    // + advancement, - setback
}

export const DEFAULT_SURGICAL_VTO: SurgicalVtoPlan = {
  enabled: false,
  decompensate: true,
  showGhost: true,
  leFortApMm: 0,
  leFortVertMm: 0,
  bssoApMm: 0,
  genioApMm: 0,
};

const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * Computes predicted post-surgical CephValues using standard orthognathic
 * biomechanics (mandibular autorotation around condyle + Epker/Proffit soft-tissue ratios).
 */
export function applySurgicalVtoToValues(
  base: CephValues,
  plan: SurgicalVtoPlan
): CephValues {
  if (!plan.enabled) return base;

  // 1. Pre-surgical orthodontic decompensation (if enabled)
  const u1Sn = plan.decompensate ? 104 : base.u1Sn;
  const u1Na = plan.decompensate ? 22 : base.u1Na;
  const u1NaMm = plan.decompensate ? 4 : base.u1NaMm;
  const impa = plan.decompensate ? 90 : base.impa;
  const l1Nb = plan.decompensate ? 25 : base.l1Nb;
  const l1NbMm = plan.decompensate ? 4 : base.l1NbMm;

  // 2. Mandibular autorotation from Le Fort I vertical movement
  // Impaction (-mm) -> CCW rotation (-FMA, +SNB); Downgraft (+mm) -> CW rotation (+FMA, -SNB)
  const autorotFmaDeg = plan.leFortVertMm * 0.7; // ~0.7° FMA per 1 mm vertical maxillary change
  const autorotSnbDeg = -autorotFmaDeg * 0.65; // ~0.65° SNB forward per 1° CCW autorotation

  // 3. Sagittal surgical shifts (~0.9° SNA/SNB per 1 mm AP jaw movement)
  const sna = round1(clamp(base.sna + plan.leFortApMm * 0.9, 68, 96));
  const snb = round1(clamp(base.snb + plan.bssoApMm * 0.9 + autorotSnbDeg, 65, 96));
  const anb = round1(sna - snb);
  const fma = round1(clamp(base.fma + autorotFmaDeg, 10, 48));
  const snGoGn = round1(clamp(base.snGoGn + autorotFmaDeg, 15, 52));
  const wits = round1(clamp(base.wits + plan.leFortApMm - plan.bssoApMm + autorotSnbDeg * 0.8, -15, 15));

  // 4. Genioplasty chin effect
  const pogNb = round1(clamp(base.pogNb + plan.genioApMm * 0.9, -4, 14));

  // 5. Epker / Proffit soft-tissue prediction ratios
  // Upper lip follows Le Fort I ~0.6:1; Lower lip follows BSSO ~0.75:1
  const uLipShift = plan.leFortApMm * 0.6 - (plan.decompensate ? (base.u1NaMm - 4) * 0.45 : 0);
  const lLipShift = plan.bssoApMm * 0.75 + autorotSnbDeg * 0.6 - (plan.decompensate ? (base.l1NbMm - 4) * 0.5 : 0);
  const chinSoftShift = plan.bssoApMm * 0.95 + plan.genioApMm * 0.85 + autorotSnbDeg * 0.8;

  const uLipE = round1(clamp(base.uLipE + (uLipShift - chinSoftShift * 0.35), -12, 10));
  const lLipE = round1(clamp(base.lLipE + (lLipShift - chinSoftShift * 0.5), -12, 10));
  const nla = round1(clamp(base.nla - plan.leFortApMm * 1.1 + plan.leFortVertMm * 0.8, 70, 140));
  const softTissueConvexity = round1(
    clamp(base.softTissueConvexity + (anb - base.anb) * 0.85 - plan.genioApMm * 0.55, -10, 32)
  );

  return {
    ...base,
    sna,
    snb,
    anb,
    wits,
    fma,
    snGoGn,
    pogNb,
    u1Sn,
    u1Na,
    u1NaMm,
    impa,
    l1Nb,
    l1NbMm,
    nla,
    uLipE,
    lLipE,
    softTissueConvexity,
  };
}

/**
 * Suggests an idealized surgical VTO prescription to normalize ANB (~2°),
 * FMA (~25°), and Pog-NB (~4 mm).
 */
export function suggestIdealSurgicalVto(base: CephValues): SurgicalVtoPlan {
  // Vertical: if hyperdivergent (FMA > 28), impact maxilla to autorotate
  const leFortVertMm =
    base.fma > 28
      ? round1(clamp(-((base.fma - 25) / 0.7), -5, 0))
      : base.fma < 19
      ? round1(clamp((22 - base.fma) / 0.7, 0, 4))
      : 0;

  const autorotSnbDeg = -(leFortVertMm * 0.7) * 0.65;

  // Maxilla AP: normalize SNA toward 82° if retrognathic/prognathic
  const snaDelta = 82 - base.sna;
  const leFortApMm =
    Math.abs(snaDelta) >= 1.5 ? round1(clamp(snaDelta / 0.9, -6, 8)) : 0;

  const newSna = base.sna + leFortApMm * 0.9;
  const targetSnb = newSna - 2; // target ANB 2°
  const neededSnbDelta = targetSnb - (base.snb + autorotSnbDeg);
  const bssoApMm = round1(clamp(neededSnbDelta / 0.9, -10, 10));

  // Genioplasty: bring Pog-NB toward 4 mm if deficient/excessive
  const pogDelta = 4 - base.pogNb;
  const genioApMm =
    Math.abs(pogDelta) >= 1.5 ? round1(clamp(pogDelta / 0.9, -6, 8)) : 0;

  return {
    enabled: true,
    decompensate: true,
    showGhost: true,
    leFortApMm,
    leFortVertMm,
    bssoApMm,
    genioApMm,
  };
}

/**
 * Generates clear, point-wise Surgical VTO inferences for MDS PG students.
 */
export function buildSurgicalVtoInference(
  base: CephValues,
  post: CephValues,
  plan: SurgicalVtoPlan,
  overjetMm: number,
  overbiteMm: number
): string[] {
  const points: string[] = [];

  // 1. Decompensation
  if (plan.decompensate) {
    points.push(
      `Pre-Surgical Decompensation: Incisors are uprighted/decompensated over basal bone (U1–SN ${base.u1Sn}° → ${post.u1Sn}°, IMPA ${base.impa}° → ${post.impa}°) to eliminate dental camouflage and expose the true skeletal discrepancy before jaw surgery.`
    );
  } else {
    points.push(
      `No Pre-Surgical Decompensation: Incisors remain at their initial inclinations (U1–SN ${post.u1Sn}°, IMPA ${post.impa}°); residual dental compensation may limit full surgical correction.`
    );
  }

  // 2. Le Fort I Maxilla & Autorotation
  if (plan.leFortApMm !== 0 || plan.leFortVertMm !== 0) {
    const apText =
      plan.leFortApMm > 0
        ? `advanced ${plan.leFortApMm} mm`
        : plan.leFortApMm < 0
        ? `set back ${Math.abs(plan.leFortApMm)} mm`
        : 'held sagittally';
    const vertText =
      plan.leFortVertMm < 0
        ? `impacted ${Math.abs(plan.leFortVertMm)} mm (triggering counter-clockwise mandibular autorotation around the condyle: FMA ${base.fma}° → ${post.fma}°)`
        : plan.leFortVertMm > 0
        ? `downgrafted ${plan.leFortVertMm} mm (clockwise mandibular rotation: FMA ${base.fma}° → ${post.fma}°)`
        : 'held vertically';
    points.push(
      `Le Fort I Maxilla: Maxilla is ${apText} and ${vertText}, shifting SNA from ${base.sna}° to ${post.sna}°.`
    );
  } else {
    points.push(
      `Le Fort I Maxilla: Maxilla is already well-positioned (SNA ${post.sna}°, FMA ${post.fma}°), so no maxillary osteotomy is required.`
    );
  }

  // 3. BSSO Mandible
  if (plan.bssoApMm !== 0) {
    const bssoDir =
      plan.bssoApMm > 0
        ? `advanced by ${plan.bssoApMm} mm`
        : `set back by ${Math.abs(plan.bssoApMm)} mm`;
    points.push(
      `BSSO Mandible: Mandible is ${bssoDir}, normalizing SNB (${base.snb}° → ${post.snb}°), ANB (${base.anb}° → ${post.anb}°), and Wits (${base.wits} → ${post.wits} mm) with predicted OJ ${overjetMm} mm / OB ${overbiteMm} mm.`
    );
  } else {
    points.push(
      `BSSO Mandible: No sagittal mandibular split needed (SNB ${post.snb}°, ANB ${post.anb}°, OJ ${overjetMm} mm).`
    );
  }

  // 4. Genioplasty & Soft-Tissue Profile
  const genioText =
    plan.genioApMm > 0
      ? `Advancement genioplasty (+${plan.genioApMm} mm) projects Pogonion (Pog–NB ${base.pogNb} → ${post.pogNb} mm) to restore Holdaway 1:1 chin–lip harmony.`
      : plan.genioApMm < 0
      ? `Reduction genioplasty (${plan.genioApMm} mm) softens excessive chin projection (Pog–NB ${base.pogNb} → ${post.pogNb} mm).`
      : `No genioplasty needed (Pog–NB ${post.pogNb} mm).`;

  points.push(
    `Genioplasty & Soft-Tissue Profile (Epker/Proffit): ${genioText} Predicted NLA ${base.nla}° → ${post.nla}° and E-Line ${post.uLipE}/${post.lLipE} mm.`
  );

  return points;
}
