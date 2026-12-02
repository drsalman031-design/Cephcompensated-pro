import {
  AlertItem,
  AnalysisOptions,
  CephParamKey,
  CephValues,
  CombinedSummaryPoint,
  CompensationInference,
  DiagnosticResult,
  ParamStatus,
  ParameterMeta,
  PointWiseItem,
  PresetCase,
  SteinerStickAnalysis,
  SteinerStickValues,
  VivaQA,
} from '../types/ceph';

export const CLASS_I_NORM: CephValues = {
  sna: 82,
  snb: 80,
  anb: 2,
  wits: 0,
  fma: 25,
  snGoGn: 32,
  postCranialBase: 32,
  saddleAngle: 123,
  articularAngle: 143,
  gonialAngle: 130,
  mandibularLength: 71,
  pogNb: 4,
  u1Sn: 104,
  u1Na: 22,
  u1NaMm: 4,
  impa: 92,
  l1Nb: 25,
  l1NbMm: 4,
  nla: 102,
  uLipE: -2,
  lLipE: -1,
  softTissueConvexity: 12,
  uLipThickness: 15,
  nPerpA: 0,
  nPerpPog: -2,
  holdawayH: 10,
  facialAxis: 90,
};

export const PRESET_CASES: PresetCase[] = [
  {
    id: 'class-1-norm',
    name: 'Balanced Class I Norm',
    shortName: 'Balanced Class I Norm',
    clinicalTag: 'Orthognathic · Normodivergent',
    values: { ...CLASS_I_NORM },
  },
  {
    id: 'comp-class-2',
    name: 'Compensated Skeletal Class II (Div 2 style)',
    shortName: 'Compensated Class II',
    clinicalTag: 'Acute Gonial · Retroclined U1 · Proclined L1',
    values: {
      sna: 84,
      snb: 77,
      anb: 7,
      wits: 5,
      fma: 20,
      snGoGn: 27,
      postCranialBase: 35,
      saddleAngle: 129,
      articularAngle: 147,
      gonialAngle: 118,
      mandibularLength: 68,
      pogNb: 3,
      u1Sn: 93,
      u1Na: 11,
      u1NaMm: 1,
      impa: 101,
      l1Nb: 31,
      l1NbMm: 6,
      nla: 108,
      uLipE: -2,
      lLipE: -1,
      softTissueConvexity: 17,
      uLipThickness: 17,
      nPerpA: 1.5,
      nPerpPog: -7,
      holdawayH: 15,
      facialAxis: 92,
    },
  },
  {
    id: 'comp-class-3',
    name: 'Compensated Skeletal Class III',
    shortName: 'Compensated Class III',
    clinicalTag: 'Obtuse Gonial · Proclined U1 · Retroclined L1',
    values: {
      sna: 78,
      snb: 84,
      anb: -6,
      wits: -7,
      fma: 26,
      snGoGn: 34,
      postCranialBase: 30,
      saddleAngle: 117,
      articularAngle: 137,
      gonialAngle: 138,
      mandibularLength: 77,
      pogNb: 4.5,
      u1Sn: 115,
      u1Na: 33,
      u1NaMm: 7,
      impa: 81,
      l1Nb: 16,
      l1NbMm: 1.5,
      nla: 92,
      uLipE: -3,
      lLipE: 1,
      softTissueConvexity: 3,
      uLipThickness: 16,
      nPerpA: -3.5,
      nPerpPog: 5.5,
      holdawayH: 5,
      facialAxis: 91,
    },
  },
  {
    id: 'bimax-protrusion',
    name: 'Class I Bimaxillary Protrusion',
    shortName: 'Bimaxillary Protrusion',
    clinicalTag: 'Class I Base · Proclined U1 & L1 · Acute NLA',
    values: {
      sna: 83,
      snb: 80.5,
      anb: 2.5,
      wits: 0.5,
      fma: 26,
      snGoGn: 33,
      postCranialBase: 32,
      saddleAngle: 122,
      articularAngle: 143,
      gonialAngle: 131,
      mandibularLength: 72,
      pogNb: 2.5,
      u1Sn: 116,
      u1Na: 34,
      u1NaMm: 8.5,
      impa: 103,
      l1Nb: 34,
      l1NbMm: 8,
      nla: 86,
      uLipE: 2.5,
      lLipE: 3.5,
      softTissueConvexity: 15,
      uLipThickness: 14,
      nPerpA: 1,
      nPerpPog: -2.5,
      holdawayH: 17,
      facialAxis: 89,
    },
  },
  {
    id: 'high-angle-class-2',
    name: 'High-Angle Skeletal Class II',
    shortName: 'High-Angle Class II',
    clinicalTag: 'Hyperdivergent · Obtuse Gonial · Steep FMA',
    values: {
      sna: 82,
      snb: 75,
      anb: 7,
      wits: 5.5,
      fma: 36,
      snGoGn: 42,
      postCranialBase: 28,
      saddleAngle: 127,
      articularAngle: 149,
      gonialAngle: 139,
      mandibularLength: 66,
      pogNb: 1.5,
      u1Sn: 108,
      u1Na: 26,
      u1NaMm: 6,
      impa: 99,
      l1Nb: 31,
      l1NbMm: 6.5,
      nla: 104,
      uLipE: 1,
      lLipE: 2,
      softTissueConvexity: 20,
      uLipThickness: 13,
      nPerpA: 0,
      nPerpPog: -10,
      holdawayH: 18,
      facialAxis: 82,
    },
  },
];

export const PARAMETER_META: ParameterMeta[] = [
  {
    key: 'sna',
    label: 'SNA Angle',
    shortLabel: 'SNA',
    unit: '°',
    normText: '82° ± 2°',
    normMean: 82,
    normSd: 2,
    min: 68,
    max: 96,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Retrognathic Maxilla',
    normalText: 'Orthognathic Maxilla',
    highText: 'Prognathic Maxilla',
  },
  {
    key: 'snb',
    label: 'SNB Angle',
    shortLabel: 'SNB',
    unit: '°',
    normText: '80° ± 2°',
    normMean: 80,
    normSd: 2,
    min: 66,
    max: 96,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Retrognathic Mandible',
    normalText: 'Orthognathic Mandible',
    highText: 'Prognathic Mandible',
  },
  {
    key: 'anb',
    label: 'ANB Angle',
    shortLabel: 'ANB',
    unit: '°',
    normText: '2° ± 2°',
    normMean: 2,
    normSd: 2,
    min: -12,
    max: 16,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Skeletal Class III',
    normalText: 'Skeletal Class I',
    highText: 'Skeletal Class II',
  },
  {
    key: 'wits',
    label: 'Wits Appraisal (AO–BO)',
    shortLabel: 'Wits',
    unit: 'mm',
    normText: '0 ± 2 mm',
    normMean: 0,
    normSd: 2,
    min: -15,
    max: 15,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Class III Jaw Base',
    normalText: 'Class I Jaw Base',
    highText: 'Class II Jaw Base',
  },
  {
    key: 'fma',
    label: 'FMA (Tweed)',
    shortLabel: 'FMA',
    unit: '°',
    normText: '25° ± 4°',
    normMean: 25,
    normSd: 4,
    min: 10,
    max: 48,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Hypodivergent',
    normalText: 'Normodivergent',
    highText: 'Hyperdivergent',
  },
  {
    key: 'snGoGn',
    label: 'SN–GoGn (Steiner MP)',
    shortLabel: 'SN–GoGn',
    unit: '°',
    normText: '32° ± 4°',
    normMean: 32,
    normSd: 4,
    min: 16,
    max: 56,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Hypodivergent / Low MP',
    normalText: 'Normodivergent MP',
    highText: 'Hyperdivergent / Steep MP',
  },
  {
    key: 'postCranialBase',
    label: 'Posterior Cranial Base (S–Ar)',
    shortLabel: 'S–Ar',
    unit: 'mm',
    normText: '32 ± 3 mm',
    normMean: 32,
    normSd: 3,
    min: 20,
    max: 45,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Short Post Cranial Base',
    normalText: 'Normal Post Cranial Base',
    highText: 'Long Post Cranial Base',
  },
  {
    key: 'saddleAngle',
    label: 'Saddle Angle (N–S–Ar)',
    shortLabel: 'Saddle ∠',
    unit: '°',
    normText: '123° ± 5°',
    normMean: 123,
    normSd: 5,
    min: 105,
    max: 145,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Acute Saddle (Forward Fossa)',
    normalText: 'Normal Saddle Angle',
    highText: 'Obtuse Saddle (Backward Fossa)',
  },
  {
    key: 'articularAngle',
    label: 'Articular Angle (S–Ar–Go)',
    shortLabel: 'Articular ∠',
    unit: '°',
    normText: '143° ± 6°',
    normMean: 143,
    normSd: 6,
    min: 122,
    max: 165,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Acute Articular (Forward Ramus)',
    normalText: 'Normal Articular Angle',
    highText: 'Obtuse Articular (Backward Ramus)',
  },
  {
    key: 'gonialAngle',
    label: 'Gonial Angle (Ar–Go–Me)',
    shortLabel: 'Gonial ∠',
    unit: '°',
    normText: '130° ± 7°',
    normMean: 130,
    normSd: 7,
    min: 105,
    max: 155,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Acute Gonial (Horizontal)',
    normalText: 'Normal Gonial Angle',
    highText: 'Obtuse Gonial (Vertical)',
  },
  {
    key: 'mandibularLength',
    label: 'Mandibular Body Length (Go–Me)',
    shortLabel: 'Go–Me',
    unit: 'mm',
    normText: '71 ± 4 mm',
    normMean: 71,
    normSd: 4,
    min: 55,
    max: 92,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Short Mandibular Body',
    normalText: 'Normal Mandibular Body',
    highText: 'Long Mandibular Body',
  },
  {
    key: 'pogNb',
    label: 'Pog to NB Distance (Chin Prominence)',
    shortLabel: 'Pog–NB',
    unit: 'mm',
    normText: '4 ± 2 mm',
    normMean: 4,
    normSd: 2,
    min: -4,
    max: 14,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Deficient Chin Prominence',
    normalText: 'Balanced Chin Prominence',
    highText: 'Prominent Bony Chin',
  },
  {
    key: 'u1Sn',
    label: 'U1 to SN Plane',
    shortLabel: 'U1–SN',
    unit: '°',
    normText: '104° ± 4°',
    normMean: 104,
    normSd: 4,
    min: 78,
    max: 132,
    step: 1,
    group: 'Dental',
    lowText: 'Retroclined Upper Incisor',
    normalText: 'Normo-inclined U1',
    highText: 'Proclined Upper Incisor',
  },
  {
    key: 'u1Na',
    label: 'U1 to NA Angle',
    shortLabel: 'U1–NA',
    unit: '°',
    normText: '22° ± 4°',
    normMean: 22,
    normSd: 4,
    min: 0,
    max: 48,
    step: 1,
    group: 'Dental',
    lowText: 'Retroclined Upper Incisor',
    normalText: 'Normo-inclined U1',
    highText: 'Proclined Upper Incisor',
  },
  {
    key: 'u1NaMm',
    label: 'U1 to NA Linear',
    shortLabel: 'U1–NA (mm)',
    unit: 'mm',
    normText: '4 ± 2 mm',
    normMean: 4,
    normSd: 2,
    min: -6,
    max: 16,
    step: 0.5,
    group: 'Dental',
    lowText: 'Retruded Upper Incisor',
    normalText: 'Normal U1–NA Linear',
    highText: 'Protruded Upper Incisor',
  },
  {
    key: 'impa',
    label: 'IMPA (L1 to MP)',
    shortLabel: 'IMPA',
    unit: '°',
    normText: '92° ± 5°',
    normMean: 92,
    normSd: 5,
    min: 68,
    max: 120,
    step: 1,
    group: 'Dental',
    lowText: 'Retroclined Lower Incisor',
    normalText: 'Normo-inclined L1',
    highText: 'Proclined Lower Incisor',
  },
  {
    key: 'l1Nb',
    label: 'L1 to NB Angle',
    shortLabel: 'L1–NB',
    unit: '°',
    normText: '25° ± 4°',
    normMean: 25,
    normSd: 4,
    min: 5,
    max: 50,
    step: 1,
    group: 'Dental',
    lowText: 'Retroclined Lower Incisor',
    normalText: 'Normo-inclined L1',
    highText: 'Proclined Lower Incisor',
  },
  {
    key: 'l1NbMm',
    label: 'L1 to NB Linear',
    shortLabel: 'L1–NB (mm)',
    unit: 'mm',
    normText: '4 ± 2 mm',
    normMean: 4,
    normSd: 2,
    min: -4,
    max: 16,
    step: 0.5,
    group: 'Dental',
    lowText: 'Retruded Lower Incisor',
    normalText: 'Normal L1–NB Linear',
    highText: 'Protruded Lower Incisor',
  },
  {
    key: 'nla',
    label: 'Nasolabial Angle',
    shortLabel: 'NLA',
    unit: '°',
    normText: '102° ± 8°',
    normMean: 102,
    normSd: 8,
    min: 70,
    max: 135,
    step: 1,
    group: 'Soft Tissue',
    lowText: 'Acute Nasolabial Angle',
    normalText: 'Normal Nasolabial Angle',
    highText: 'Obtuse Nasolabial Angle',
  },
  {
    key: 'uLipE',
    label: 'Upper Lip to E-Line',
    shortLabel: 'UL–E',
    unit: 'mm',
    normText: '-2 ± 2 mm',
    normMean: -2,
    normSd: 2,
    min: -10,
    max: 10,
    step: 0.5,
    group: 'Soft Tissue',
    lowText: 'Retrusive Upper Lip',
    normalText: 'Balanced Upper Lip',
    highText: 'Protrusive Upper Lip',
  },
  {
    key: 'lLipE',
    label: 'Lower Lip to E-Line',
    shortLabel: 'LL–E',
    unit: 'mm',
    normText: '-1 ± 2 mm',
    normMean: -1,
    normSd: 2,
    min: -10,
    max: 10,
    step: 0.5,
    group: 'Soft Tissue',
    lowText: 'Retrusive Lower Lip',
    normalText: 'Balanced Lower Lip',
    highText: 'Protrusive Lower Lip',
  },
  {
    key: 'softTissueConvexity',
    label: "Soft Tissue Convexity (G'-Sn-Pog')",
    shortLabel: "G'-Sn-Pog'",
    unit: '°',
    normText: '12° ± 4°',
    normMean: 12,
    normSd: 4,
    min: -8,
    max: 35,
    step: 1,
    group: 'Soft Tissue',
    lowText: 'Concave Soft Tissue Profile',
    normalText: 'Balanced Soft Tissue Profile',
    highText: 'Convex Soft Tissue Profile',
  },
  {
    key: 'uLipThickness',
    label: 'Upper Lip Thickness (Holdaway)',
    shortLabel: 'UL Thick',
    unit: 'mm',
    normText: '15 ± 2 mm',
    normMean: 15,
    normSd: 2,
    min: 7,
    max: 24,
    step: 0.5,
    group: 'Soft Tissue',
    lowText: 'Thin Upper Lip',
    normalText: 'Average Upper Lip',
    highText: 'Thick Upper Lip',
  },
  {
    key: 'nPerpA',
    label: 'McNamara N⊥ to Point A',
    shortLabel: 'N⊥–A',
    unit: 'mm',
    normText: '0 ± 2 mm',
    normMean: 0,
    normSd: 2,
    min: -10,
    max: 10,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Maxillary Deficiency (McNamara)',
    normalText: 'Normal Maxilla (McNamara)',
    highText: 'Maxillary Protrusion (McNamara)',
  },
  {
    key: 'nPerpPog',
    label: 'McNamara N⊥ to Pogonion',
    shortLabel: 'N⊥–Pog',
    unit: 'mm',
    normText: '-2 ± 2 mm',
    normMean: -2,
    normSd: 2,
    min: -18,
    max: 12,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Mandibular Retrusion (McNamara)',
    normalText: 'Normal Chin (McNamara)',
    highText: 'Mandibular Protrusion (McNamara)',
  },
  {
    key: 'holdawayH',
    label: 'Holdaway H-Angle',
    shortLabel: 'H-Angle',
    unit: '°',
    normText: '10° ± 3°',
    normMean: 10,
    normSd: 3,
    min: 0,
    max: 26,
    step: 0.5,
    group: 'Soft Tissue',
    lowText: 'Flat / Concave Soft Tissue',
    normalText: 'Balanced Holdaway Harmony',
    highText: 'Convex / Protrusive Lip Profile',
  },
  {
    key: 'facialAxis',
    label: 'Ricketts Facial Axis (Ba–N to Pt–Gn)',
    shortLabel: 'Facial Axis',
    unit: '°',
    normText: '90° ± 3°',
    normMean: 90,
    normSd: 3,
    min: 75,
    max: 105,
    step: 0.5,
    group: 'Skeletal',
    lowText: 'Dolichofacial (Vertical Growth)',
    normalText: 'Mesofacial (Balanced)',
    highText: 'Brachyfacial (Horizontal Growth)',
  },
];

export const PARAM_META_MAP: Record<CephParamKey, ParameterMeta> = PARAMETER_META.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<CephParamKey, ParameterMeta>
);

export function clampParam(key: CephParamKey, value: number): number {
  const meta = PARAM_META_MAP[key];
  if (!Number.isFinite(value)) return meta.normMean;
  return Math.min(meta.max, Math.max(meta.min, Math.round(value * 10) / 10));
}

export function getParamStatus(key: CephParamKey, value: number): ParamStatus {
  const meta = PARAM_META_MAP[key];
  const diff = value - meta.normMean;
  const ratio = Math.abs(diff) / meta.normSd;

  if (ratio <= 1.0) {
    return { level: 'normal', direction: 'normal', label: meta.normalText };
  }
  const direction = diff > 0 ? 'high' : 'low';
  const inferenceText = diff > 0 ? meta.highText : meta.lowText;
  if (ratio <= 1.75) {
    return { level: 'mild', direction, label: `Mild ${inferenceText}` };
  }
  if (ratio <= 2.5) {
    return { level: 'moderate', direction, label: `Moderate ${inferenceText}` };
  }
  return { level: 'severe', direction, label: `Severe ${inferenceText}` };
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function analyzeCephalometrics(
  v: CephValues,
  options: AnalysisOptions = {}
): DiagnosticResult {
  const ageYears = options.ageYears ?? null;
  const normSet = options.normSet ?? 'caucasian';
  const isGrowing = ageYears !== null && ageYears <= 14;
  const isAdult = ageYears !== null && ageYears >= 18;

  // Jarabak PFH/AFH ratio (%) and Baik-Ververidou Beta Angle estimate (°)
  const jarabakRatioPct = round1(
    clamp(63.5 - (v.snGoGn - 32) * 0.65 + (v.postCranialBase - 32) * 0.45, 50, 78)
  );
  const betaAngleEstimate = round1(
    clamp(31 - (v.anb - 2) * 1.15 - v.wits * 0.4, 15, 48)
  );
  // Freeman's Corrected ANB: adjusts for abnormal SNA (> or < 82°)
  const correctedAnb = round1(v.anb - (v.sna - 82) * 0.5);
  const facialType: DiagnosticResult['facialType'] =
    v.facialAxis > 93 ? 'Brachyfacial' : v.facialAxis < 87 ? 'Dolichofacial' : 'Mesofacial';

  // 1. Sagittal Skeletal Classification (combining ANB + Wits)
  const anbOffset = v.anb - 2; // 0 is ideal
  const witsOffset = v.wits; // 0 is ideal
  const compositeSagittal = anbOffset * 0.65 + witsOffset * 0.35;

  let skeletalClass: DiagnosticResult['skeletalClass'] = 'Class I';
  let skeletalSeverity: DiagnosticResult['skeletalSeverity'] = 'Balanced';

  if (v.anb > 4 || (v.anb >= 3.5 && v.wits > 2) || compositeSagittal > 2.2) {
    skeletalClass = 'Class II';
    if (v.anb > 7.5 || v.wits > 6) skeletalSeverity = 'Severe';
    else if (v.anb > 5.5 || v.wits > 4) skeletalSeverity = 'Moderate';
    else skeletalSeverity = 'Mild';
  } else if (v.anb < 0 || (v.anb <= 0.5 && v.wits < -2) || compositeSagittal < -2.0) {
    skeletalClass = 'Class III';
    if (v.anb < -4.5 || v.wits < -6) skeletalSeverity = 'Severe';
    else if (v.anb < -2.0 || v.wits < -3.5) skeletalSeverity = 'Moderate';
    else skeletalSeverity = 'Mild';
  } else {
    skeletalClass = 'Class I';
    skeletalSeverity = Math.abs(v.anb - 2) <= 1.5 && Math.abs(v.wits) <= 1.5 ? 'Balanced' : 'Borderline';
  }

  // 2. Vertical Pattern
  let verticalPattern: DiagnosticResult['verticalPattern'] = 'Normodivergent';
  let verticalSeverity: DiagnosticResult['verticalSeverity'] = 'normal';
  if (v.fma < 21) {
    verticalPattern = 'Hypodivergent';
    verticalSeverity = v.fma < 16 ? 'severe' : v.fma < 18 ? 'moderate' : 'mild';
  } else if (v.fma > 29) {
    verticalPattern = 'Hyperdivergent';
    verticalSeverity = v.fma > 36 ? 'severe' : v.fma > 33 ? 'moderate' : 'mild';
  }

  // 3. Skeletal Driver (Maxilla vs Mandible)
  let skeletalDriver = 'Orthognathic Maxilla & Mandible';
  const maxStatus = v.sna > 84 ? 'Prognathic Maxilla' : v.sna < 80 ? 'Retrognathic Maxilla' : 'Orthognathic Maxilla';
  const mandStatus = v.snb > 82 ? 'Prognathic Mandible' : v.snb < 78 ? 'Retrognathic Mandible' : 'Orthognathic Mandible';
  if (v.sna > 84 || v.sna < 80 || v.snb > 82 || v.snb < 78) {
    skeletalDriver = `${maxStatus} + ${mandStatus}`;
  }

  // 4. Derived Metrics
  // Interincisal angle using geometric relation: 353 - FMA - IMPA - U1_SN
  const interincisalAngle = Math.round((353 - v.fma - v.impa - v.u1Sn) * 10) / 10;
  let interincisalStatus: ParamStatus = { level: 'normal', direction: 'normal', label: 'Normal (131° ± 6°)' };
  if (interincisalAngle < 120) {
    interincisalStatus = {
      level: interincisalAngle < 112 ? 'severe' : 'moderate',
      direction: 'low',
      label: 'Acute (Bimax Proclination)',
    };
  } else if (interincisalAngle < 125) {
    interincisalStatus = { level: 'mild', direction: 'low', label: 'Mildly Acute' };
  } else if (interincisalAngle > 142) {
    interincisalStatus = {
      level: interincisalAngle > 150 ? 'severe' : 'moderate',
      direction: 'high',
      label: 'Obtuse (Deep Bite Risk)',
    };
  } else if (interincisalAngle > 137) {
    interincisalStatus = { level: 'mild', direction: 'high', label: 'Mildly Obtuse' };
  }

  // Tweed's Triangle
  const fmia = Math.round((180 - v.fma - v.impa) * 10) / 10;
  const tweedSum = Math.round((v.fma + fmia + v.impa) * 10) / 10;
  let tweedAssessment = `Lower tooth is on Tweed's target. FMIA is ${fmia}° (usual 65–68°).`;
  if (fmia < 58) {
    tweedAssessment = `Lower tooth is tipped forward. FMIA is ${fmia}°. Tweed's target is 65–68°.`;
  } else if (fmia < 65) {
    tweedAssessment = `Lower tooth is a little forward. FMIA is ${fmia}°. Tweed's target is 65–68°.`;
  } else if (fmia > 72) {
    tweedAssessment = `Lower tooth is upright. FMIA is ${fmia}°. Tweed's target is 65–68°.`;
  } else if (fmia > 68) {
    tweedAssessment = `Lower tooth is a little upright. FMIA is ${fmia}°. Tweed's target is 65–68°.`;
  }

  // Wits-ANB Consistency Check
  const expectedWitsFromAnb = (v.anb - 2) * 1.05;
  const witsDelta = Math.abs(v.wits - expectedWitsFromAnb);
  const oppositeSigns = (v.anb > 4 && v.wits < -1) || (v.anb < 0 && v.wits > 1);
  const witsAnbConsistent = !oppositeSigns && witsDelta <= 3.5;
  let witsAnbMessage = 'Consistent — ANB and Wits agree on sagittal jaw base relationship.';
  if (!witsAnbConsistent) {
    if (v.anb > 4 && v.wits <= 1) {
      witsAnbMessage =
        'Divergent (High ANB vs Normal/Low Wits): Check for steep SN plane, forward/superior Nasion, or flat occlusal plane masking skeletal Class II.';
    } else if (v.anb < 1 && v.wits >= 1) {
      witsAnbMessage =
        'Divergent (Low ANB vs Positive Wits): Check for steep occlusal plane or posterior Nasion displacement altering ANB geometry.';
    } else {
      witsAnbMessage =
        'Moderate ANB–Wits discrepancy: Occlusal plane cant or cranial base length/inclination (S–N) is influencing ANB reading.';
    }
  }

  // 5. Skeletal & Dental Compensation Indices (0-100%)
  const bjorkSumVal = v.saddleAngle + v.articularAngle + v.gonialAngle;
  const anbDev = Math.abs(v.anb - 2);
  const witsDev = Math.abs(v.wits);
  const fmaDev = Math.abs(v.fma - 25);
  const bjorkDev = Math.abs(bjorkSumVal - 396);
  const skeletalCompensationIndex = Math.min(
    98,
    Math.max(8, Math.round(8 + anbDev * 6 + witsDev * 4.5 + fmaDev * 2.2 + bjorkDev * 1.6))
  );

  const u1BaseSn = normSet === 'indian' ? 107 : 104;
  const u1BaseNa = normSet === 'indian' ? 24 : 22;
  const l1BaseImpa = normSet === 'indian' ? 95 : 92;
  const l1BaseNb = normSet === 'indian' ? 27 : 25;
  const u1CompositeDev = ((v.u1Sn - u1BaseSn) + (v.u1Na - u1BaseNa)) / 2; // + means proclined, - means retroclined
  const l1CompositeDev = ((v.impa - l1BaseImpa) + (v.l1Nb - l1BaseNb)) / 2; // + means proclined, - means retroclined

  const u1CompensationDir =
    u1CompositeDev > 3.5
      ? `U1 Proclined (+${u1CompositeDev.toFixed(1)}°)`
      : u1CompositeDev < -3.5
      ? `U1 Retroclined (${u1CompositeDev.toFixed(1)}°)`
      : 'U1 Normo-inclined';

  const l1CompensationDir =
    l1CompositeDev > 3.5
      ? `L1 Proclined (+${l1CompositeDev.toFixed(1)}°)`
      : l1CompositeDev < -3.5
      ? `L1 Retroclined (${l1CompositeDev.toFixed(1)}°)`
      : 'L1 Normo-inclined';

  let dentalCompensationIndex = 12;
  let dentalCompensationNote = 'Incisors are well-balanced over basal bone.';
  let compensationStatus: DiagnosticResult['compensationStatus'] = 'Balanced';
  let compensationTone: DiagnosticResult['compensationTone'] = 'normal';

  if (skeletalClass === 'Class II') {
    // Expected compensation: U1 retroclined (-), L1 proclined (+)
    const u1Mask = clamp((-u1CompositeDev / 12) * 55, -25, 55);
    const l1Mask = clamp((l1CompositeDev / 10) * 55, -25, 55);
    const rawScore = 30 + u1Mask + l1Mask;
    dentalCompensationIndex = Math.round(clamp(rawScore, 0, 100));

    if (dentalCompensationIndex >= 62) {
      compensationStatus = 'Compensated (Camouflaged)';
      compensationTone = 'mild';
      dentalCompensationNote =
        'Maxillary incisor retroclination and/or mandibular incisor proclination are actively masking the Class II jaw discrepancy.';
    } else if (dentalCompensationIndex >= 35) {
      compensationStatus = 'Partially Compensated';
      compensationTone = 'moderate';
      dentalCompensationNote =
        'Partial dentoalveolar compensation present; residual sagittal overjet/skeletal discrepancy remains.';
    } else {
      compensationStatus = 'Uncompensated (Exaggerated)';
      compensationTone = 'severe';
      dentalCompensationNote =
        'Upper incisor proclination and/or upright lower incisors exaggerate the skeletal Class II discrepancy.';
    }
  } else if (skeletalClass === 'Class III') {
    // Expected compensation: U1 proclined (+), L1 retroclined (-)
    const u1Mask = clamp((u1CompositeDev / 12) * 55, -25, 55);
    const l1Mask = clamp((-l1CompositeDev / 10) * 55, -25, 55);
    const rawScore = 30 + u1Mask + l1Mask;
    dentalCompensationIndex = Math.round(clamp(rawScore, 0, 100));

    if (dentalCompensationIndex >= 62) {
      compensationStatus = 'Compensated (Camouflaged)';
      compensationTone = 'mild';
      dentalCompensationNote =
        'Proclined upper incisors and retroclined lower incisors camouflage the underlying skeletal Class III base.';
    } else if (dentalCompensationIndex >= 35) {
      compensationStatus = 'Partially Compensated';
      compensationTone = 'moderate';
      dentalCompensationNote =
        'Moderate dental compensation present, though skeletal Class III imbalance remains clinically evident.';
    } else {
      compensationStatus = 'Uncompensated (Exaggerated)';
      compensationTone = 'severe';
      dentalCompensationNote =
        'Incisor inclinations fail to compensate (or worsen) the negative overjet tendency of the Class III base.';
    }
  } else {
    // Class I skeletal
    const bimaxProtrusion = u1CompositeDev > 5 && l1CompositeDev > 5;
    const bimaxRetro = u1CompositeDev < -5 && l1CompositeDev < -5;
    if (bimaxProtrusion) {
      dentalCompensationIndex = Math.round(clamp(15 + (u1CompositeDev + l1CompositeDev) * 1.5, 25, 70));
      compensationStatus = 'Uncompensated (Exaggerated)';
      compensationTone = 'moderate';
      dentalCompensationNote =
        'Skeletal Class I base with dentoalveolar bimaxillary proclination causing dental protrusion.';
    } else if (bimaxRetro) {
      dentalCompensationIndex = Math.round(clamp(15 + Math.abs(u1CompositeDev + l1CompositeDev) * 1.5, 25, 65));
      compensationStatus = 'Partially Compensated';
      compensationTone = 'mild';
      dentalCompensationNote =
        'Skeletal Class I base with upright/retroclined incisors.';
    } else {
      const minorDev = Math.abs(u1CompositeDev) + Math.abs(l1CompositeDev);
      dentalCompensationIndex = Math.round(clamp(10 + minorDev * 1.4, 5, 32));
      compensationStatus = 'Balanced';
      compensationTone = 'normal';
      dentalCompensationNote =
        'Normal Class I skeletal relationship with harmonious dentoalveolar axial inclinations.';
    }
  }

  // 6. Soft Tissue Masking Index (0-100%)
  const thicknessBonus = clamp((v.uLipThickness - 12) * 5.5, -18, 28); // thicker lip masks more
  const lipBalanceScore = clamp(38 - (Math.abs(v.uLipE + 2) * 5.5 + Math.abs(v.lLipE + 1) * 5.5), 0, 38);
  const nlaBalanceScore = clamp(24 - Math.abs(v.nla - 102) * 0.9, 0, 24);
  const convexityMaskBonus =
    skeletalClass === 'Class II'
      ? clamp((20 - v.softTissueConvexity) * 1.8, -12, 18)
      : skeletalClass === 'Class III'
      ? clamp((v.softTissueConvexity - 2) * 1.8, -12, 18)
      : clamp(16 - Math.abs(v.softTissueConvexity - 12) * 1.5, 0, 16);

  const softTissueMaskingIndex = Math.round(
    clamp(18 + thicknessBonus + lipBalanceScore + nlaBalanceScore + convexityMaskBonus, 5, 98)
  );

  let softTissueMaskingNote = '';
  if (softTissueMaskingIndex >= 68) {
    softTissueMaskingNote =
      'Strong soft tissue drape camouflage: lip thickness and balanced E-line posture soften the underlying skeletal/dental pattern.';
  } else if (softTissueMaskingIndex >= 42) {
    softTissueMaskingNote =
      'Moderate soft tissue masking: soft tissues partially buffer dentoskeletal deviation without full camouflage.';
  } else {
    softTissueMaskingNote =
      'Low soft tissue masking: thin or strained lips directly transmit underlying skeletal and incisor protrusion/retrusion.';
  }

  // 7. Biomechanical & Envelope of Discrepancy Alerts + Clinical Pathway
  const alerts: AlertItem[] = [];

  if (v.impa > 102 && v.fma > 29) {
    alerts.push({
      id: 'symphysis-high-risk',
      severity: 'high',
      title: 'High Risk: Labial Cortical Plate Dehiscence',
      detail: `IMPA is ${v.impa}° in a hyperdivergent mandible (FMA ${v.fma}°), where the mandibular symphysis is narrow. Further lower incisor proclination risks fenestration and gingival recession.`,
      reference: 'Handelman / Proffit Envelope',
    });
  } else if (v.impa > 102) {
    alerts.push({
      id: 'impa-proclined',
      severity: 'caution',
      title: 'Lower Incisor Proclination Limit Approached',
      detail: `IMPA (${v.impa}°) exceeds 102° (${v.impa - 92 > 0 ? '+' : ''}${(v.impa - 92).toFixed(0)}° above norm). Avoid further Class II elastics or non-extraction crowding relief without IPR.`,
      reference: 'Tweed Diagnostic Triangle',
    });
  } else if (v.impa < 82) {
    alerts.push({
      id: 'impa-lingual-risk',
      severity: 'high',
      title: 'Lingual Cortical Plate & Recession Risk',
      detail: `IMPA is severely retroclined (${v.impa}°), commonly seen in camouflaged Class III cases. Further lingual tipping risks lingual cortical perforation; CBCT symphysis check advised.`,
      reference: 'Envelope of Discrepancy',
    });
  }

  if (v.nla > 110) {
    alerts.push({
      id: 'nla-obtuse',
      severity: 'high',
      title: 'Soft Tissue Warning: Obtuse Nasolabial Angle',
      detail: `NLA is ${v.nla}° (> 110°). Avoid upper premolar extractions or aggressive U1 retraction, which will flatten the upper lip and create an aged, dished-in profile.`,
      reference: 'Holdaway / Sarver Soft Tissue Paradigm',
    });
  } else if (v.nla < 88 && (v.uLipE > 1 || v.u1Sn > 112)) {
    alerts.push({
      id: 'nla-acute-favorable',
      severity: 'favorable',
      title: 'Favorable Soft Tissue Response to Retraction',
      detail: `Acute NLA (${v.nla}°) with protrusive upper lip (${v.uLipE} mm to E-line) allows upper incisor retraction/premolar extraction to improve lip competence and NLA.`,
      reference: 'Ricketts E-Plane & Holdaway',
    });
  }

  if (v.uLipThickness < 12) {
    alerts.push({
      id: 'thin-upper-lip',
      severity: 'caution',
      title: 'Thin Upper Lip Drape (Holdaway)',
      detail: `Upper lip thickness is ${v.uLipThickness} mm (< 12 mm). Expect near 1:1 lip follow-back during incisor retraction; preserve anterior torque carefully.`,
      reference: 'Holdaway Soft Tissue Analysis',
    });
  } else if (v.uLipThickness >= 17) {
    alerts.push({
      id: 'thick-upper-lip',
      severity: 'favorable',
      title: 'Thick Upper Lip Buffers Incisor Position',
      detail: `Thick upper lip (${v.uLipThickness} mm) dampens lip response (~1:3 ratio) and helps camouflage underlying dentoalveolar discrepancy.`,
      reference: 'Holdaway Analysis',
    });
  }

  if (v.fma > 32) {
    alerts.push({
      id: 'hyperdivergent-mechanics',
      severity: 'high',
      title: 'Vertical Control Alert (Hyperdivergent)',
      detail: `FMA is ${v.fma}° (> 32°). Extrusive mechanics (Class II elastics, cervical headgear) will cause clockwise mandibular rotation, worsening Point B retrusion and open-bite tendency.`,
      reference: 'Vertical Biomechanics',
    });
  }

  if (!witsAnbConsistent) {
    alerts.push({
      id: 'wits-anb-divergence',
      severity: 'caution',
      title: 'ANB–Wits Discrepancy Detected',
      detail: witsAnbMessage,
      reference: 'Jacobson Wits Appraisal (1975)',
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: 'balanced-envelope',
      severity: 'favorable',
      title: 'Within Physiological Envelope of Discrepancy',
      detail: 'Dentoalveolar inclinations and soft tissue drape sit within safe biological and cortical bone boundaries.',
      reference: 'Proffit Envelope of Discrepancy',
    });
  }

  // Clinical Pathway Recommendation
  let pathway: DiagnosticResult['pathway'] = 'Balanced Maintenance / Non-Extraction Alignment';
  let pathwayRationale = '';
  let pathwayReference =
    "Proffit WR, Fields HW, Larson BE, Sarver DM. Contemporary Orthodontics (6th ed., Ch. 6–8)";

  const severeSkeletal =
    v.anb >= 8 ||
    v.anb <= -4.5 ||
    v.wits >= 6.5 ||
    v.wits <= -6.5 ||
    (v.fma >= 36 && Math.abs(v.anb - 2) >= 4);

  const moderateSkeletal =
    (skeletalClass === 'Class II' && v.anb >= 4.5 && v.anb < 8) ||
    (skeletalClass === 'Class III' && v.anb <= -1 && v.anb > -4.5);

  if (skeletalClass === 'Class I') {
    if (v.u1Sn > 112 && v.impa > 98) {
      pathway = 'Orthodontic Camouflage';
      pathwayRationale =
        'Class I skeletal base with bimaxillary dentoalveolar protrusion: extraction of 4 first premolars with maximum posterior anchorage aligns the incisors over basal bone, closes an acute interincisal angle, and normalizes lip projection to E-line.';
      pathwayReference =
        'Proffit WR, Contemporary Orthodontics (6th ed., Envelope of Discrepancy); Tweed CH, Clinical Orthodontics (1966)';
    } else if (v.fma > 35) {
      pathway = 'Pre-Surgical Decompensation + Orthognathic Surgery';
      pathwayRationale =
        'Severe vertical hyperdivergency (FMA > 35°) indicates posterior vertical maxillary excess or clockwise mandibular rotation; orthodontic extrusion risks worsening anterior open bite, so maxillary impaction (Le Fort I) should be evaluated.';
      pathwayReference =
        'Proffit WR & Bell WH, Surgical Correction of Dentofacial Deformities; Epker BN & Fish LC';
    } else {
      pathway = 'Balanced Maintenance / Non-Extraction Alignment';
      pathwayRationale =
        'Proportionate Class I jaw bases and physiologically balanced incisor inclinations support conservative non-extraction alignment or minimal interproximal enamel reduction without altering profile balance.';
      pathwayReference =
        'Proffit WR, Contemporary Orthodontics (6th ed.); Steiner CC, Angle Orthod (1959)';
    }
  } else if (severeSkeletal) {
    pathway = 'Pre-Surgical Decompensation + Orthognathic Surgery';
    pathwayRationale = `Discrepancy magnitude (ANB ${v.anb}°, Wits ${v.wits} mm, FMA ${v.fma}°) exceeds Proffit's orthodontic camouflage envelope (~2–3 mm L1 advancement, ~6–7 mm U1 retraction). Orthodontic decompensation of incisors back onto basal bone followed by orthognathic jaw surgery restores both occlusion and facial esthetics.`;
    pathwayReference =
      "Proffit WR & Ackerman JL, Envelope of Discrepancy (Contemporary Orthodontics, 6th ed.); Graber LW et al., Orthodontics: Current Principles & Techniques (6th ed.)";
  } else if (moderateSkeletal) {
    if (
      !isAdult &&
      ((skeletalClass === 'Class II' && v.snb < 78 && v.fma < 31 && dentalCompensationIndex < 55) ||
        (isGrowing && (skeletalClass === 'Class II' || skeletalClass === 'Class III')))
    ) {
      pathway = 'Growth Modification / Functional Therapy (if growing)';
      pathwayRationale =
        skeletalClass === 'Class II'
          ? `Patient age${ageYears !== null ? ` (${ageYears} yrs)` : ''} and moderate Class II mandibular retrognathism with favorable FMA (${v.fma}°) respond well to functional appliances (Twin Block / Herbst) during the pubertal growth peak (CVMI CS2–CS3).`
          : `Growing patient${ageYears !== null ? ` (${ageYears} yrs)` : ''} with moderate Class III discrepancy: protraction facemask + RME can advance the maxilla and redirect mandibular growth.`;
      pathwayReference =
        'McNamara JA & Brudon WL, Orthodontics and Dentofacial Orthopedics; Clark WJ, Twin Block Functional Therapy; Baccetti T et al. (CVMI)';
    } else {
      pathway = 'Orthodontic Camouflage';
      pathwayRationale = `Moderate ${skeletalClass} discrepancy${isAdult ? ` in a non-growing adult (${ageYears} yrs)` : ''} sits within Proffit's camouflage envelope because existing dentoalveolar compensation can be harnessed or refined safely, provided symphyseal cortical limits (IMPA ${v.impa}°, FMIA ${fmia}°) and lip support (NLA ${v.nla}°) are respected.`;
      pathwayReference =
        'Steiner CC, Acceptable Compromises (Am J Orthod 1953 / Angle Orthod 1959); Proffit WR, Contemporary Orthodontics (6th ed.); Handelman CS, Angle Orthod (1996)';
    }
  } else {
    pathway = 'Orthodontic Camouflage';
    pathwayRationale = `Mild ${skeletalClass} skeletal disharmony is readily masked through controlled dentoalveolar torque, selective elastic mechanics, and anchorage preservation without violating periodontal bone boundaries.`;
    pathwayReference =
      'Proffit WR, Contemporary Orthodontics (6th ed.); Alexander RG, The Alexander Discipline';
  }

  const primaryBannerTitle =
    skeletalClass === 'Class I'
      ? `Skeletal Class I (${skeletalSeverity}) · ${verticalPattern}`
      : `Skeletal ${skeletalClass} (${skeletalSeverity}) · ${verticalPattern}`;

  // Case-specific Best Suggested Treatment Plan (PG-ready)
  const treatmentPlan: string[] = [];
  if (pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery') {
    treatmentPlan.push(
      `Surgical Decompensation: ${
        skeletalClass === 'Class II'
          ? 'Procline/upright retroclined incisors if needed and level the arches to eliminate dental compensation before mandibular advancement (BSSO) or bimaxillary surgery.'
          : 'Decompensate proclined U1 and retroclined L1 (usually via upper premolar extractions or arch coordination) to maximize surgical setback/advancement.'
      }`
    );
    treatmentPlan.push(
      `Vertical & Transverse Control: ${
        verticalPattern === 'Hyperdivergent'
          ? 'Consider Le Fort I maxillary impaction to allow autorotation of the mandible and reduce anterior facial height.'
          : verticalPattern === 'Hypodivergent'
          ? 'Maintain lower anterior facial height; level Curve of Spee postsurgically to open the bite.'
          : 'Coordinate arch widths pre-surgically so occlusion settles into Class I post-operatively.'
      }`
    );
  } else if (pathway === 'Growth Modification / Functional Therapy (if growing)') {
    treatmentPlan.push(
      skeletalClass === 'Class II'
        ? `Growth Modification (if growing): Use a functional appliance (Twin Block / Herbst) to posture the retrognathic mandible (SNB ${v.snb}°) forward, or headgear if maxillary excess contributes.`
        : `Growth Modification (if growing): Use a facemask (protraction headgear) + RME to advance the maxilla and redirect mandibular growth.`
    );
    treatmentPlan.push(
      `If Non-Growing: Re-evaluate for orthodontic camouflage (if within Proffit's envelope) vs pre-surgical decompensation + orthognathic surgery.`
    );
  } else if (pathway === 'Orthodontic Camouflage') {
    if (skeletalClass === 'Class II') {
      treatmentPlan.push(
        v.u1Na > 26 || v.u1NaMm > 5.5
          ? `Space & Anchorage: Consider upper 1st premolar extractions (or molar distalization with TADs if mild) with maximum posterior anchorage to retract U1 (currently ${v.u1NaMm} mm / ${v.u1Na}°) and reduce overjet.`
          : `Incisor Torque & Class II Mechanics: Use Class II elastics or molar distalization while applying labial root torque on U1 (currently ${v.u1Na}°) so incisors do not over-upright.`
      );
      treatmentPlan.push(
        v.impa > 97
          ? `Lower Arch Limit: L1 is already proclined (IMPA ${v.impa}°, FMIA ${fmia}°). Avoid further L1 flaring—use IPR or lower premolar extraction/anchorage to protect the labial symphyseal cortex.`
          : `Lower Arch Control: Maintain L1 upright over basal bone (IMPA ${v.impa}°, target FMIA 65–68°); avoid excessive Class II elastic force that dumps L1 forward.`
      );
    } else if (skeletalClass === 'Class III') {
      treatmentPlan.push(
        `Sagittal Camouflage: Use Class III elastics or lower arch distalization (TADs) to retract/upright L1 (currently IMPA ${v.impa}°) and procline U1 slightly if U1–NA (${v.u1Na}°) allows.`
      );
      treatmentPlan.push(
        `Bone & Bite Check: Monitor lingual symphyseal bone during L1 retraction and control vertical eruption so the mandible does not rotate downward excessively.`
      );
    }
  } else {
    treatmentPlan.push(
      v.u1NaMm > 6 || v.l1NbMm > 6
        ? `Bimaxillary Protrusion Control: Consider 4 first-premolar extractions with maximum/moderate posterior anchorage to retract both U1 (${v.u1NaMm} mm) and L1 (${v.l1NbMm} mm) over basal bone.`
        : `Non-Extraction Alignment: Level and align both arches while maintaining U1–NA (${v.u1Na}°) and IMPA (${v.impa}°) within normal limits.`
    );
  }

  treatmentPlan.push(
    verticalPattern === 'Hyperdivergent'
      ? `Vertical Mechanics (FMA ${v.fma}°): Avoid extrusive mechanics (no cervical headgear or heavy intermaxillary elastics); use high-pull/TADs intrusion if needed to prevent clockwise mandibular rotation.`
      : verticalPattern === 'Hypodivergent'
      ? `Vertical Mechanics (FMA ${v.fma}°): Bite-opening mechanics (reverse-curve archwires, anterior bite plane, or posterior extrusion) are favorable to correct deep bite and improve facial height.`
      : `Vertical Mechanics (FMA ${v.fma}°): Maintain current vertical dimension with balanced archwire leveling.`
  );

  treatmentPlan.push(
    v.nla > 110
      ? `Soft Tissue Esthetics (NLA ${v.nla}°): Nasolabial angle is already obtuse—avoid excessive U1 retraction to prevent flattening the upper lip profile.`
      : v.nla < 94
      ? `Soft Tissue Esthetics (NLA ${v.nla}°): Nasolabial angle is acute—controlled U1 retraction will help normalize upper lip drape and E-line posture.`
      : `Soft Tissue & Retention (NLA ${v.nla}°): Lip posture is balanced; finish with ideal intercuspation and bonded + vacuum-formed retention.`
  );

  // 8. Chairside Case Presentation Opening Statement (3 crisp sentences)
  const casePresentation = buildCasePresentation(v, {
    skeletalClass,
    skeletalSeverity,
    verticalPattern,
    skeletalDriver,
    compensationStatus,
    dentalCompensationIndex,
    softTissueMaskingIndex,
    interincisalAngle,
    pathway,
  });

  // 9. 3 High-Yield MDS Viva Q&As
  const vivaQAs = buildVivaQAs(v, {
    skeletalClass,
    verticalPattern,
    compensationStatus,
    dentalCompensationIndex,
    softTissueMaskingIndex,
    interincisalAngle,
    fmia,
    witsAnbConsistent,
    pathway,
  });

  const compensationInference = buildCompensationInference(v, {
    skeletalClass,
    skeletalSeverity,
    verticalPattern,
    u1CompositeDev,
    l1CompositeDev,
    dentalCompensationIndex,
    softTissueMaskingIndex,
    compensationStatus,
    fmia,
    witsAnbConsistent,
  });

  const steinerStick = computeSteinerStickAnalysis(v, {
    skeletalClass,
    fmia,
    pathway,
  });

  const combinedSummary = buildCombinedSummary(v, {
    skeletalClass,
    skeletalSeverity,
    verticalPattern,
    skeletalDriver,
    compensationStatus,
    dentalCompensationIndex,
    softTissueMaskingIndex,
    interincisalAngle,
    fmia,
    witsAnbConsistent,
    pathway,
    compensationInference,
    steinerStick,
  });

  return {
    skeletalClass,
    skeletalSeverity,
    verticalPattern,
    verticalSeverity,
    skeletalDriver,
    primaryBannerTitle,
    compensationStatus,
    compensationTone,
    skeletalCompensationIndex,
    dentalCompensationIndex,
    dentalCompensationNote,
    u1CompensationDir,
    l1CompensationDir,
    softTissueMaskingIndex,
    softTissueMaskingNote,
    compensationInference,
    steinerStick,
    interincisalAngle,
    interincisalStatus,
    fmia,
    tweedSum,
    tweedAssessment,
    jarabakRatioPct,
    betaAngleEstimate,
    correctedAnb,
    facialType,
    witsAnbConsistent,
    witsAnbMessage,
    pathway,
    pathwayRationale,
    pathwayReference,
    treatmentPlan,
    alerts,
    casePresentation,
    vivaQAs,
    combinedSummary,
  };
}

function buildCompensationInference(
  v: CephValues,
  ctx: {
    skeletalClass: 'Class I' | 'Class II' | 'Class III';
    skeletalSeverity: string;
    verticalPattern: string;
    u1CompositeDev: number;
    l1CompositeDev: number;
    dentalCompensationIndex: number;
    softTissueMaskingIndex: number;
    compensationStatus: string;
    fmia: number;
    witsAnbConsistent: boolean;
  }
): CompensationInference {
  const bjorkSum = Math.round((v.saddleAngle + v.articularAngle + v.gonialAngle) * 10) / 10;
  const bjorkDirection: CompensationInference['bjorkDirection'] =
    bjorkSum < 390
      ? 'Counter-Clockwise (Horizontal)'
      : bjorkSum > 402
      ? 'Clockwise (Vertical)'
      : 'Neutral';
  const bjorkDrivers = [
    v.saddleAngle > 128 ? 'Saddle is open' : v.saddleAngle < 118 ? 'Saddle is closed' : '',
    v.articularAngle > 149 ? 'Articular is open' : v.articularAngle < 137 ? 'Articular is closed' : '',
    v.gonialAngle > 137 ? 'Gonial is open' : v.gonialAngle < 123 ? 'Gonial is closed' : '',
  ].filter(Boolean);
  const bjorkLead =
    bjorkDirection === 'Counter-Clockwise (Horizontal)'
      ? 'The chin tends to swing up and forward. Growth is more horizontal.'
      : bjorkDirection === 'Clockwise (Vertical)'
      ? 'The chin tends to swing down and back. Growth is more vertical.'
      : 'Growth rotation is neutral. The chin is not swinging strongly up or down.';
  const bjorkVerdict = bjorkDrivers.length
    ? `${bjorkLead} ${bjorkDrivers.join('. ')}.`
    : bjorkLead;

  const maxStatus =
    v.sna > 84
      ? `Prognathic Maxilla (SNA ${v.sna}°)`
      : v.sna < 80
      ? `Retrognathic Maxilla (SNA ${v.sna}°)`
      : `Orthognathic Maxilla (SNA ${v.sna}°)`;
  const mandStatus =
    v.snb > 82
      ? `Prognathic Mandible (SNB ${v.snb}°)`
      : v.snb < 78
      ? `Retrognathic Mandible (SNB ${v.snb}°)`
      : `Orthognathic Mandible (SNB ${v.snb}°)`;

  const jawFaultLabel =
    v.sna > 84 && v.snb < 78
      ? 'Prognathic Maxilla + Retrognathic Mandible'
      : v.sna < 80 && v.snb > 82
      ? 'Retrognathic Maxilla + Prognathic Mandible'
      : v.snb < 78
      ? `Retrognathic Mandible (SNB ${v.snb}°)`
      : v.snb > 82
      ? `Prognathic Mandible (SNB ${v.snb}°)`
      : v.sna > 84
      ? `Prognathic Maxilla (SNA ${v.sna}°)`
      : v.sna < 80
      ? `Retrognathic Maxilla (SNA ${v.sna}°)`
      : 'Orthognathic Maxilla & Mandible';

  const skeletalToSkeletal: PointWiseItem[] = [];

  // 1A. Sagittal Maxilla vs Mandible (ANB & Wits & McNamara)
  const freemanAnb = round1(v.anb - (v.sna - 82) * 0.5);
  const freemanNote =
    Math.abs(v.sna - 82) >= 2.5
      ? ` Freeman's Corrected ANB is ${freemanAnb}° (adjusting for SNA ${v.sna}°).`
      : '';
  const mcnamaraNote = ` McNamara N⊥–A (${v.nPerpA} mm) and N⊥–Pog (${v.nPerpPog} mm) assess jaw AP position independent of S–N.`;
  const witsNote = !ctx.witsAnbConsistent
    ? ` However, ANB (${v.anb}°) and Wits (${v.wits} mm) diverge: per Jacobson's Wits principle, anterior cranial base inclination (S–N tilt), Nasion AP position, or occlusal plane cant is geometrically distorting ANB relative to the true AO–BO jaw base relationship.${freemanNote}${mcnamaraNote}`
    : ` Both ANB (${v.anb}°) and Jacobson's Wits (${v.wits > 0 ? `+${v.wits}` : v.wits} mm) corroborate this sagittal jaw base relationship independent of S–N plane inclination.${freemanNote}${mcnamaraNote}`;

  if (ctx.skeletalClass === 'Class II') {
    skeletalToSkeletal.push({
      id: 's2s-jaw-ap',
      angleLabel: `ANB (${v.anb}°) & Wits (${v.wits > 0 ? `+${v.wits}` : v.wits} mm) — Sagittal Jaw Base`,
      driverJaw: jawFaultLabel,
      effect: 'Compounding',
      detail: `${maxStatus} positioned ahead of ${mandStatus} creates a ${ctx.skeletalSeverity.toLowerCase()} Class II apical base discrepancy.${witsNote}`,
      reference: 'Riedel RA (1952); Steiner CC (Am J Orthod 1953); Jacobson A, Wits Appraisal (Am J Orthod 1975)',
    });
  } else if (ctx.skeletalClass === 'Class III') {
    skeletalToSkeletal.push({
      id: 's2s-jaw-ap',
      angleLabel: `ANB (${v.anb}°) & Wits (${v.wits} mm) — Sagittal Jaw Base`,
      driverJaw: jawFaultLabel,
      effect: 'Compounding',
      detail: `${mandStatus} positioned anteriorly relative to ${maxStatus} establishes a ${ctx.skeletalSeverity.toLowerCase()} Class III skeletal jaw discrepancy.${witsNote}`,
      reference: 'Riedel RA (1952); Steiner CC (Am J Orthod 1953); Jacobson A, Wits Appraisal (Am J Orthod 1975)',
    });
  } else {
    skeletalToSkeletal.push({
      id: 's2s-jaw-ap',
      angleLabel: `ANB (${v.anb}°) & Wits (${v.wits} mm) — Sagittal Jaw Base`,
      driverJaw: jawFaultLabel,
      effect: ctx.witsAnbConsistent ? 'Balanced' : 'Compensating',
      detail: `${maxStatus} and ${mandStatus} remain sagittally harmonious to maintain a Class I apical base.${witsNote}`,
      reference: 'Steiner CC (Am J Orthod 1953); Jacobson A, Wits Appraisal (Am J Orthod 1975)',
    });
  }

  // 1B. Saddle Angle (N-S-Ar) <-> Articular Angle (S-Ar-Go)
  const saddleDev = v.saddleAngle - 123;
  const artDev = v.articularAngle - 143;
  if (saddleDev > 4 && artDev < -4) {
    skeletalToSkeletal.push({
      id: 's2s-saddle-art',
      angleLabel: `Articular Angle (${v.articularAngle}°) compensating Saddle Angle (${v.saddleAngle}°)`,
      driverJaw: 'Posterior Glenoid Fossa Seating (Mandibular Position)',
      effect: 'Compensating',
      detail: `An obtuse Saddle angle (${v.saddleAngle}°, norm 123° ± 5°) reflects posterior cranial base flexure that seats the glenoid fossa backward, predisposing the mandible to retrusion. In response, the Articular angle closes acutely (${v.articularAngle}°, norm 143° ± 6°) to swing the ascending ramus anteriorly and counteract the drop in SNB.`,
      reference: 'Björk A (1947, 1969); Jarabak JR & Fizzell JA (1972); Rakosi T, Cephalometric Radiography (1982)',
    });
  } else if (saddleDev < -4 && artDev > 4) {
    skeletalToSkeletal.push({
      id: 's2s-saddle-art',
      angleLabel: `Articular Angle (${v.articularAngle}°) compensating Saddle Angle (${v.saddleAngle}°)`,
      driverJaw: 'Anterior Glenoid Fossa Seating (Mandibular Position)',
      effect: 'Compensating',
      detail: `An acute Saddle angle (${v.saddleAngle}°, norm 123° ± 5°) shifts the glenoid fossa anteriorly, placing the condyle forward into a Class III skeletal tendency. To compensate, the Articular angle opens obtusely (${v.articularAngle}°, norm 143° ± 6°), angling the mandibular ramus posteriorly to restrain chin projection.`,
      reference: 'Björk A (1947, 1969); Jarabak JR & Fizzell JA (1972); Rakosi T, Cephalometric Radiography (1982)',
    });
  } else if (saddleDev > 4 && artDev > 4) {
    skeletalToSkeletal.push({
      id: 's2s-saddle-art',
      angleLabel: `Saddle (${v.saddleAngle}°) + Articular (${v.articularAngle}°) Compounding`,
      driverJaw: 'Cranial Base & Mandibular Ramus (Class II Driver)',
      effect: 'Compounding',
      detail: `Both Saddle (${v.saddleAngle}°) and Articular (${v.articularAngle}°) angles are obtuse—a posteriorly displaced glenoid fossa combines with backward ramal inclination so neither compensates for the other, cumulatively driving mandibular retrognathism.`,
      reference: 'Björk A (1947); Jarabak JR & Fizzell JA (1972); Enlow DH, Essentials of Facial Growth',
    });
  } else if (saddleDev < -4 && artDev < -4) {
    skeletalToSkeletal.push({
      id: 's2s-saddle-art',
      angleLabel: `Saddle (${v.saddleAngle}°) + Articular (${v.articularAngle}°) Compounding`,
      driverJaw: 'Cranial Base & Mandibular Ramus (Class III Driver)',
      effect: 'Compounding',
      detail: `Both Saddle (${v.saddleAngle}°) and Articular (${v.articularAngle}°) angles are acute—an anteriorly positioned glenoid fossa adds directly to a forwardly inclined ramus, stacking skeletal tendencies toward mandibular prognathism.`,
      reference: 'Björk A (1947); Jarabak JR & Fizzell JA (1972); Enlow DH, Essentials of Facial Growth',
    });
  } else {
    const saddleNote =
      saddleDev > 4
        ? `Saddle angle is obtuse (${v.saddleAngle}°, norm 123° ± 5°), which seats the glenoid fossa posteriorly and predisposes to a Class II mandible`
        : saddleDev < -4
        ? `Saddle angle is acute (${v.saddleAngle}°, norm 123° ± 5°), which seats the glenoid fossa anteriorly and predisposes to a Class III mandible`
        : `Saddle angle is normal (${v.saddleAngle}°, norm 123° ± 5°), placing the glenoid fossa in a balanced anteroposterior position`;
    const artNote =
      artDev > 4
        ? `Articular angle is also obtuse (${v.articularAngle}°, norm 143° ± 6°), angling the ramus backward`
        : artDev < -4
        ? `Articular angle is also acute (${v.articularAngle}°, norm 143° ± 6°), angling the ramus forward`
        : `Articular angle stays normal (${v.articularAngle}°, norm 143° ± 6°), keeping the ramus neutrally angled`;
    skeletalToSkeletal.push({
      id: 's2s-saddle-art',
      angleLabel: `Saddle (${v.saddleAngle}°) & Articular (${v.articularAngle}°) Relationship`,
      driverJaw: 'Cranial Base & Condylar-Ramal Axis',
      effect: 'Balanced',
      detail: `${saddleNote}. ${artNote}. Because neither angle bends in the opposite direction to cancel the other out, there is no cranial-base-to-ramus compensation here.`,
      reference: 'Björk A (1947); Jarabak JR & Fizzell JA (1972); Rakosi T (1982)',
    });
  }

  // 1C. Gonial Angle (Ar-Go-Me) <-> Mandibular Body Length (Go-Me)
  const gonialDev = v.gonialAngle - 130;
  const mandLenDev = v.mandibularLength - 71;
  if (mandLenDev > 3 && gonialDev > 5) {
    skeletalToSkeletal.push({
      id: 's2s-gonial-len',
      angleLabel: `Gonial Angle (${v.gonialAngle}°) compensating Long Mandible (${v.mandibularLength} mm)`,
      driverJaw: 'Excess Mandibular Body Length (Go–Me)',
      effect: 'Compensating',
      detail: `An elongated mandibular body (Go–Me ${v.mandibularLength} mm, norm 71 ± 4 mm) pushes the chin horizontally forward. By opening obtusely (${v.gonialAngle}°, norm 130° ± 7°), the Gonial angle redirects mandibular growth downward (clockwise Björk rotation), converting horizontal Class III excess into vertical height and softening chin prominence.`,
      reference: 'Björk A, Prediction of Mandibular Growth Rotation (Am J Orthod 1969); Schudy FF (Angle Orthod 1964)',
    });
  } else if (mandLenDev < -3 && gonialDev < -5) {
    skeletalToSkeletal.push({
      id: 's2s-gonial-len',
      angleLabel: `Gonial Angle (${v.gonialAngle}°) compensating Short Mandible (${v.mandibularLength} mm)`,
      driverJaw: 'Deficient Mandibular Body Length (Go–Me)',
      effect: 'Compensating',
      detail: `Because the mandibular body is short (Go–Me ${v.mandibularLength} mm, norm 71 ± 4 mm), the Gonial angle closes acutely (${v.gonialAngle}°, norm 130° ± 7°) via counter-clockwise anterior mandibular rotation—swinging Pogonion upward and forward to maximize chin projection and mask the Class II deficit.`,
      reference: 'Björk A, Prediction of Mandibular Growth Rotation (Am J Orthod 1969); Rakosi T (1982)',
    });
  } else if (mandLenDev < -3 && gonialDev > 5) {
    skeletalToSkeletal.push({
      id: 's2s-gonial-len',
      angleLabel: `Gonial Angle (${v.gonialAngle}°) + Short Mandibular Body (${v.mandibularLength} mm)`,
      driverJaw: 'Short & Steep Mandible (Class II Hyperdivergent)',
      effect: 'Compounding',
      detail: `A short mandibular body (${v.mandibularLength} mm) paired with an obtuse Gonial angle (${v.gonialAngle}°) produces backward/clockwise mandibular rotation (Björk), dropping the chin down and back to compound skeletal Class II retrognathism and increase anterior facial height.`,
      reference: 'Björk A (Am J Orthod 1969); Schudy FF, Vertical Growth vs Anteroposterior Growth (1964)',
    });
  } else if (mandLenDev > 3 && gonialDev < -5) {
    skeletalToSkeletal.push({
      id: 's2s-gonial-len',
      angleLabel: `Gonial Angle (${v.gonialAngle}°) + Long Mandibular Body (${v.mandibularLength} mm)`,
      driverJaw: 'Long & Horizontal Mandible (Class III Hypodivergent)',
      effect: 'Compounding',
      detail: `An elongated mandibular body (${v.mandibularLength} mm) combined with an acute Gonial angle (${v.gonialAngle}°) channels full mandibular length forward in a counter-clockwise arc, amplifying true skeletal Class III prognathism.`,
      reference: 'Björk A (Am J Orthod 1969); Enlow DH, Essentials of Facial Growth (2nd ed.)',
    });
  } else if (Math.abs(gonialDev) > 5) {
    const compDir =
      (gonialDev < 0 && ctx.skeletalClass === 'Class II') ||
      (gonialDev > 0 && ctx.skeletalClass === 'Class III');
    skeletalToSkeletal.push({
      id: 's2s-gonial-len',
      angleLabel: `Gonial Angle (${v.gonialAngle}°) modulating Mandibular Body (${v.mandibularLength} mm)`,
      driverJaw: 'Mandibular Body Growth Direction',
      effect: compDir ? 'Compensating' : 'Compounding',
      detail:
        gonialDev < 0
          ? `Even with average body length (${v.mandibularLength} mm), an acute Gonial angle (${v.gonialAngle}°) expresses counter-clockwise forward mandibular rotation${compDir ? ', advancing Pogonion to cushion Class II jaw retrusion' : ''}.`
          : `Even with average body length (${v.mandibularLength} mm), an obtuse Gonial angle (${v.gonialAngle}°) directs mandibular growth vertically downward${compDir ? ', dissipating horizontal Class III chin projection' : ''}.`,
      reference: 'Björk A (Am J Orthod 1969); Jarabak JR & Fizzell JA (1972)',
    });
  } else {
    skeletalToSkeletal.push({
      id: 's2s-gonial-len',
      angleLabel: `Gonial Angle (${v.gonialAngle}°) & Mandibular Body (${v.mandibularLength} mm)`,
      driverJaw: 'Mandibular Morphology',
      effect: 'Balanced',
      detail: `Gonial angle (${v.gonialAngle}°, norm 130° ± 7°) and mandibular corpus length (${v.mandibularLength} mm, norm 71 ± 4 mm) are proportionate, indicating neutral rotational growth.`,
      reference: 'Björk A (Am J Orthod 1969); Rakosi T (1982)',
    });
  }

  // 1D. Post Cranial Base (S-Ar) <-> FMA & SN-GoGn (with SN-FH cant check)
  const pcbDev = v.postCranialBase - 32;
  const fmaDev = v.fma - 25;
  const fmaSnGoGnDiff = Math.round((v.snGoGn - v.fma) * 10) / 10;
  const snTiltNote =
    fmaSnGoGnDiff > 10.5
      ? ` Critically, SN–GoGn exceeds FMA by ${fmaSnGoGnDiff}° (normal ~7°): an anteriorly inclined S–N cranial base inflates Steiner's SN–GoGn reading while Tweed's FMA reflects true Frankfort mandibular plane steepness.`
      : fmaSnGoGnDiff < 3.5
      ? ` Critically, SN–GoGn sits within ${fmaSnGoGnDiff}° of FMA (normal ~7°): a flattened S–N plane masks mandibular plane steepness on Steiner analysis compared to Tweed's FMA.`
      : '';

  if (pcbDev > 2.5 && fmaDev < -3) {
    skeletalToSkeletal.push({
      id: 's2s-pcb-vertical',
      angleLabel: `FMA (${v.fma}°) & SN–GoGn (${v.snGoGn}°) vs Long S–Ar (${v.postCranialBase} mm)`,
      driverJaw: 'Posterior Facial Height & Mandibular Plane',
      effect: 'Compensating',
      detail: `A long posterior cranial base (S–Ar ${v.postCranialBase} mm, norm 32 ± 3 mm) lowers the condylar pivot and increases posterior facial height (Jarabak ratio), rotating the mandibular plane upward into low FMA (${v.fma}°) and SN–GoGn (${v.snGoGn}°).${snTiltNote}`,
      reference: 'Jarabak JR & Fizzell JA (1972); Tweed CH (1954); Steiner CC (1953); Enlow DH (Counterpart Principle)',
    });
  } else if (pcbDev < -2.5 && fmaDev <= 2 && gonialDev < -4) {
    skeletalToSkeletal.push({
      id: 's2s-pcb-vertical',
      angleLabel: `FMA (${v.fma}°) & SN–GoGn (${v.snGoGn}°) compensating Short S–Ar (${v.postCranialBase} mm)`,
      driverJaw: 'Gonial / Ramal Vertical Adaptation',
      effect: 'Compensating',
      detail: `A short posterior cranial base (S–Ar ${v.postCranialBase} mm) limits posterior vertical support and normally steepens the mandible, but gonial closure holds FMA (${v.fma}°) and SN–GoGn (${v.snGoGn}°) compensated.${snTiltNote}`,
      reference: 'Jarabak JR & Fizzell JA (1972); Enlow DH, Essentials of Facial Growth; Tweed CH (1966)',
    });
  } else if (pcbDev < -2.5 && fmaDev > 3) {
    skeletalToSkeletal.push({
      id: 's2s-pcb-vertical',
      angleLabel: `FMA (${v.fma}°) & SN–GoGn (${v.snGoGn}°) + Short S–Ar (${v.postCranialBase} mm)`,
      driverJaw: 'Posterior Facial Height Deficiency (Mandible)',
      effect: 'Compounding',
      detail: `A short posterior cranial base (S–Ar ${v.postCranialBase} mm) reduces posterior facial height relative to anterior facial height, dropping the mandibular plane steeply (FMA ${v.fma}°, SN–GoGn ${v.snGoGn}°) in a clockwise vertical pattern.${snTiltNote}`,
      reference: 'Jarabak JR & Fizzell JA (1972); Schudy FF (1964); Tweed CH, Clinical Orthodontics (1966)',
    });
  } else {
    skeletalToSkeletal.push({
      id: 's2s-pcb-vertical',
      angleLabel: `Post Cranial Base (${v.postCranialBase} mm) ↔ FMA (${v.fma}°) / SN–GoGn (${v.snGoGn}°)`,
      driverJaw: 'Vertical Cranial-Mandibular Frame',
      effect: Math.abs(fmaSnGoGnDiff - 7) > 3.5 ? 'Compensating' : 'Balanced',
      detail: `Posterior cranial base length (S–Ar ${v.postCranialBase} mm, norm 32 ± 3 mm) and mandibular planes (FMA ${v.fma}°, SN–GoGn ${v.snGoGn}°) align within a ${ctx.verticalPattern.toLowerCase()} vertical framework.${snTiltNote}`,
      reference: 'Tweed CH (1954); Steiner CC (1953); Jarabak JR & Fizzell JA (1972)',
    });
  }

  // 2. SKELETAL-TO-DENTAL COMPENSATION
  const skeletalToDental: PointWiseItem[] = [];

  if (ctx.skeletalClass === 'Class II') {
    const class2Cause = jawFaultLabel;
    if (ctx.u1CompositeDev < -3.5) {
      skeletalToDental.push({
        id: 's2d-u1',
        angleLabel: `Upper Incisor Retroclined (U1–SN ${v.u1Sn}° · U1–NA ${v.u1Na}°)`,
        driverJaw: class2Cause,
        effect: 'Compensating',
        detail: `To bridge the sagittal discrepancy created by ${jawFaultLabel.toLowerCase()}, the upper incisors tip palatally (U1–SN ${v.u1Sn}°, norm 104°; U1–NA ${v.u1Na}°, norm 22°). Per Solow's dentoalveolar compensatory mechanism and lower lip pressure resting across the labial crown (Class II Div 2 pattern), palatal tipping disguises the true skeletal overjet.`,
        reference: 'Solow B, Dentoalveolar Compensatory Mechanism (Br J Orthod 1980); Steiner CC (1959); Proffit WR (Ch. 5–6)',
      });
    } else if (ctx.u1CompositeDev > 3.5) {
      skeletalToDental.push({
        id: 's2d-u1',
        angleLabel: `Upper Incisor Proclined (U1–SN ${v.u1Sn}° · U1–NA ${v.u1Na}°)`,
        driverJaw: class2Cause,
        effect: 'Exaggerating',
        detail: `On top of the Class II skeletal base (${jawFaultLabel.toLowerCase()}), the upper incisors flare labially (U1–SN ${v.u1Sn}°, U1–NA ${v.u1Na}°). Often perpetuated by a lower lip trap wedged palatal to U1 (Proffit equilibrium theory), labial flaring magnifies clinical overjet beyond the underlying jaw fault.`,
        reference: 'Proffit WR, Equilibrium Theory (Angle Orthod 1978 / Contemporary Orthodontics); Steiner CC (1959)',
      });
    } else {
      skeletalToDental.push({
        id: 's2d-u1',
        angleLabel: `Upper Incisor Normo-inclined (U1–SN ${v.u1Sn}° · U1–NA ${v.u1Na}°)`,
        driverJaw: class2Cause,
        effect: 'Neutral',
        detail: `Upper incisors stay near Steiner's norm (U1–SN 104°, U1–NA 22°) without palatal retroclination, leaving the maxillary contribution to the Class II jaw mismatch unmasked.`,
        reference: 'Steiner CC, Cephalometrics in Clinical Practice (Angle Orthod 1959); Proffit WR (6th ed.)',
      });
    }

    if (ctx.l1CompositeDev > 3.5) {
      const cortexWarning =
        v.impa > 102 && v.fma > 29
          ? ` Warning (Handelman 1996): in a hyperdivergent mandible (FMA ${v.fma}°), the symphysis is narrow, so IMPA ${v.impa}° approaches labial cortical plate dehiscence limits.`
          : v.impa > 102
          ? ` Caution: IMPA ${v.impa}° (FMIA ${ctx.fmia}°) exceeds Tweed's stability threshold and Proffit's ~2–3 mm L1 advancement envelope.`
          : '';
      skeletalToDental.push({
        id: 's2d-l1',
        angleLabel: `Lower Incisor Proclined (IMPA ${v.impa}° · L1–NB ${v.l1Nb}° · FMIA ${ctx.fmia}°)`,
        driverJaw: class2Cause,
        effect: 'Compensating',
        detail: `Because ${mandStatus.toLowerCase()} lags behind the maxilla, tongue posture and occlusal guidance tip the lower incisors labially (IMPA ${v.impa}°, norm 92°; L1–NB ${v.l1Nb}°, norm 25°) to achieve anterior contact—classic Steiner Class II dental camouflage.${cortexWarning}`,
        reference: 'Steiner CC, Acceptable Compromises (1959); Tweed CH (1954); Handelman CS (Angle Orthod 1996)',
      });
    } else if (ctx.l1CompositeDev < -3.5) {
      skeletalToDental.push({
        id: 's2d-l1',
        angleLabel: `Lower Incisor Retroclined (IMPA ${v.impa}° · L1–NB ${v.l1Nb}° · FMIA ${ctx.fmia}°)`,
        driverJaw: class2Cause,
        effect: 'Exaggerating',
        detail: `Instead of proclining forward, lower incisors are tipped lingually (IMPA ${v.impa}°, L1–NB ${v.l1Nb}°)—often from hyperactive mentalis/lower-lip pressure—exposing the full severity of the Class II mandibular deficiency.`,
        reference: 'Tweed CH (1954); Proffit WR, Contemporary Orthodontics (6th ed., Ch. 6)',
      });
    } else {
      skeletalToDental.push({
        id: 's2d-l1',
        angleLabel: `Lower Incisor Normo-inclined (IMPA ${v.impa}° · L1–NB ${v.l1Nb}° · FMIA ${ctx.fmia}°)`,
        driverJaw: class2Cause,
        effect: 'Neutral',
        detail: `Lower incisors remain centered over mandibular basal bone (IMPA ${v.impa}°, FMIA ${ctx.fmia}°), preserving symphyseal cortical bone integrity without dental camouflage.`,
        reference: 'Tweed CH, The Diagnostic Facial Triangle (1954); Handelman CS (1996)',
      });
    }
  } else if (ctx.skeletalClass === 'Class III') {
    const class3Cause = jawFaultLabel;
    if (ctx.u1CompositeDev > 3.5) {
      skeletalToDental.push({
        id: 's2d-u1',
        angleLabel: `Upper Incisor Proclined (U1–SN ${v.u1Sn}° · U1–NA ${v.u1Na}°)`,
        driverJaw: class3Cause,
        effect: 'Compensating',
        detail: `Because ${jawFaultLabel.toLowerCase()} positions the maxilla behind the mandible, tongue pressure and anterior occlusal guidance procline the upper incisors labially (U1–SN ${v.u1Sn}°, norm 104°; U1–NA ${v.u1Na}°, norm 22°) to reach forward toward positive overjet—the hallmark Class III maxillary dentoalveolar compensation.`,
        reference: 'Solow B (Br J Orthod 1980); Steiner CC (1959); Proffit WR, Contemporary Orthodontics (6th ed.)',
      });
    } else if (ctx.u1CompositeDev < -3.5) {
      skeletalToDental.push({
        id: 's2d-u1',
        angleLabel: `Upper Incisor Retroclined (U1–SN ${v.u1Sn}° · U1–NA ${v.u1Na}°)`,
        driverJaw: class3Cause,
        effect: 'Exaggerating',
        detail: `Upper incisors are upright/retroclined (U1–SN ${v.u1Sn}°, U1–NA ${v.u1Na}°) over a Class III base (${jawFaultLabel.toLowerCase()}), failing to compensate and worsening anterior crossbite / reverse overjet.`,
        reference: 'Steiner CC (1959); Proffit WR, Contemporary Orthodontics (6th ed.)',
      });
    } else {
      skeletalToDental.push({
        id: 's2d-u1',
        angleLabel: `Upper Incisor Normo-inclined (U1–SN ${v.u1Sn}° · U1–NA ${v.u1Na}°)`,
        driverJaw: class3Cause,
        effect: 'Neutral',
        detail: `Upper incisors remain near normal inclination (U1–SN ${v.u1Sn}°) without labial flaring to mask the Class III jaw base.`,
        reference: 'Steiner CC (Angle Orthod 1959)',
      });
    }

    if (ctx.l1CompositeDev < -3.5) {
      const lingualRisk =
        v.impa < 82
          ? ` Caution (Handelman 1996): IMPA ${v.impa}° lies near the lingual symphyseal cortical boundary—further lingual retraction risks root fenestration or gingival recession.`
          : '';
      skeletalToDental.push({
        id: 's2d-l1',
        angleLabel: `Lower Incisor Retroclined (IMPA ${v.impa}° · L1–NB ${v.l1Nb}° · FMIA ${ctx.fmia}°)`,
        driverJaw: class3Cause,
        effect: 'Compensating',
        detail: `With ${mandStatus.toLowerCase()} projecting ahead of the maxilla, orbicularis oris and lower-lip tension retrocline the lower incisors lingually (IMPA ${v.impa}°, norm 92°; L1–NB ${v.l1Nb}°, norm 25°) to minimize negative overjet.${lingualRisk}`,
        reference: 'Solow B (1980); Proffit WR, Envelope of Discrepancy (6th ed.); Handelman CS (Angle Orthod 1996)',
      });
    } else if (ctx.l1CompositeDev > 3.5) {
      skeletalToDental.push({
        id: 's2d-l1',
        angleLabel: `Lower Incisor Proclined (IMPA ${v.impa}° · L1–NB ${v.l1Nb}° · FMIA ${ctx.fmia}°)`,
        driverJaw: class3Cause,
        effect: 'Exaggerating',
        detail: `Lower incisors are proclined (IMPA ${v.impa}°) on a forward mandible, compounding the anterior crossbite and moving further outside Tweed's FMIA balance (${ctx.fmia}°).`,
        reference: 'Tweed CH (1954); Proffit WR, Contemporary Orthodontics (6th ed.)',
      });
    } else {
      skeletalToDental.push({
        id: 's2d-l1',
        angleLabel: `Lower Incisor Normo-inclined (IMPA ${v.impa}° · L1–NB ${v.l1Nb}° · FMIA ${ctx.fmia}°)`,
        driverJaw: class3Cause,
        effect: 'Neutral',
        detail: `Lower incisors stand upright over mandibular basal bone (IMPA ${v.impa}°) without lingual Class III camouflage.`,
        reference: 'Tweed CH (1954); Handelman CS (1996)',
      });
    }
  } else {
    skeletalToDental.push({
      id: 's2d-u1',
      angleLabel: `Upper Incisor (U1–SN ${v.u1Sn}° · U1–NA ${v.u1Na}°)`,
      driverJaw: maxStatus,
      effect: ctx.u1CompositeDev > 4 ? 'Exaggerating' : ctx.u1CompositeDev < -4 ? 'Compensating' : 'Neutral',
      detail:
        ctx.u1CompositeDev > 4
          ? `Upper incisors procline labially (U1–SN ${v.u1Sn}°, U1–NA ${v.u1Na}°) over a Class I maxilla, creating dentoalveolar protrusion with an acute interincisal relationship.`
          : ctx.u1CompositeDev < -4
          ? `Upper incisors are upright/retroclined (U1–SN ${v.u1Sn}°) over an orthognathic maxilla, predisposing to deep overbite if paired with a reduced lower facial height.`
          : `Upper incisors align harmoniously within Steiner's axial norms (U1–SN 104° ± 4°, U1–NA 22° ± 4°) over a Class I maxillary base.`,
      reference: 'Steiner CC (Angle Orthod 1959); Proffit WR, Contemporary Orthodontics (6th ed.)',
    });

    skeletalToDental.push({
      id: 's2d-l1',
      angleLabel: `Lower Incisor (IMPA ${v.impa}° · L1–NB ${v.l1Nb}° · FMIA ${ctx.fmia}°)`,
      driverJaw: mandStatus,
      effect: ctx.l1CompositeDev > 4 ? 'Exaggerating' : ctx.l1CompositeDev < -4 ? 'Compensating' : 'Neutral',
      detail:
        ctx.l1CompositeDev > 4
          ? `Lower incisors are proclined (IMPA ${v.impa}°, FMIA ${ctx.fmia}°) on a Class I mandible, contributing to bimaxillary dentoalveolar protrusion.`
          : ctx.l1CompositeDev < -4
          ? `Lower incisors are upright/retroclined (IMPA ${v.impa}°, FMIA ${ctx.fmia}°) over the mandibular symphysis.`
          : `Lower incisors sit centered over the symphysis (IMPA 92° ± 5°), satisfying Tweed's facial triangle target (FMIA ${ctx.fmia}°).`,
      reference: 'Tweed CH, Diagnostic Facial Triangle (1954); Steiner CC (1959)',
    });
  }

  // 3. SOFT TISSUE COMPENSATION
  const softTissue: PointWiseItem[] = [];

  // 3A. Nasolabial Angle (NLA) driven by Maxilla + U1
  if (v.nla > 110) {
    softTissue.push({
      id: 'st-nla',
      angleLabel: `Obtuse Nasolabial Angle (${v.nla}°, norm 102° ± 8°)`,
      driverJaw: `${ctx.u1CompositeDev < -3.5 ? 'Retroclined U1 on Maxilla' : maxStatus}`,
      effect: ctx.skeletalClass === 'Class II' ? 'Masking' : 'Exposing',
      detail:
        ctx.skeletalClass === 'Class II' && ctx.u1CompositeDev < -3.5
          ? `Palatal retroclination of U1 (${v.u1Sn}°) withdraws labial crown support so the upper lip drapes posteriorly, opening NLA (${v.nla}°) to mask maxillary prominence. Per Sarver's Soft Tissue Paradigm, upper premolar extraction or further U1 retraction is contraindicated to avoid flattening the profile.`
          : `Reduced upper incisor or maxillary anterior support lets the upper lip fall back, opening the Nasolabial Angle (${v.nla}°)—signaling caution against retracting mechanics.`,
      reference: 'Burstone CJ (Angle Orthod 1959); Holdaway RA (Am J Orthod 1983); Sarver DM (1998)',
    });
  } else if (v.nla < 92) {
    softTissue.push({
      id: 'st-nla',
      angleLabel: `Acute Nasolabial Angle (${v.nla}°, norm 102° ± 8°)`,
      driverJaw: `${ctx.u1CompositeDev > 3.5 ? 'Proclined U1 on Maxilla' : maxStatus}`,
      effect: ctx.skeletalClass === 'Class III' ? 'Masking' : 'Exposing',
      detail:
        ctx.skeletalClass === 'Class III' && ctx.u1CompositeDev > 3.5
          ? `Compensatory labial proclination of U1 (${v.u1Sn}°) advances the upper lip forward, narrowing NLA (${v.nla}°) to camouflage midface/maxillary retrusion on the soft tissue profile.`
          : `Forward labial support from proclined upper incisors or maxillary prognathism pushes the upper lip anteriorly, narrowing NLA (${v.nla}°) and creating a fuller subnasale contour.`,
      reference: 'Burstone CJ (1959); Holdaway RA (Am J Orthod 1983); Legan HL & Burstone CJ (1980)',
    });
  } else {
    softTissue.push({
      id: 'st-nla',
      angleLabel: `Balanced Nasolabial Angle (${v.nla}°, norm 102° ± 8°)`,
      driverJaw: 'Maxilla & U1 Labial Support',
      effect: 'Masking',
      detail: `Upper lip inclination (NLA ${v.nla}°) stays within the esthetic norm (94°–110°) despite underlying skeletal or dental changes, preserving balanced subnasale–upper lip harmony.`,
      reference: 'Burstone CJ (Angle Orthod 1959); Holdaway RA (Am J Orthod 1983)',
    });
  }

  // 3B. Lip Thickness + E-Line + Soft Tissue Convexity
  const maskingStrong = ctx.softTissueMaskingIndex >= 65;
  const maskingWeak = ctx.softTissueMaskingIndex <= 42;
  softTissue.push({
    id: 'st-drape',
    angleLabel: `E-Line (${v.uLipE}/${v.lLipE} mm) · G'-Sn-Pog' (${v.softTissueConvexity}°) · UL Thickness (${v.uLipThickness} mm)`,
    driverJaw: jawFaultLabel,
    effect: maskingStrong ? 'Masking' : maskingWeak ? 'Exposing' : 'Neutral',
    detail: maskingStrong
      ? `Thick/resilient upper lip tissue (${v.uLipThickness} mm, Holdaway norm 15 ± 2 mm) absorbs dentoskeletal discrepancies (~1:3 soft-to-hard tissue response), buffering Ricketts' E-line (${v.uLipE}/${v.lLipE} mm) and softening Legan–Burstone profile convexity (${v.softTissueConvexity}°).`
      : maskingWeak
      ? `Thin or strained upper lip drape (${v.uLipThickness} mm) transmits hard-tissue position nearly 1:1 onto Ricketts' E-line (${v.uLipE}/${v.lLipE} mm), directly exposing the ${ctx.skeletalClass} skeletal/dental disharmony on the soft tissue profile (${v.softTissueConvexity}°).`
      : `Average upper lip thickness (${v.uLipThickness} mm) and E-line posture (${v.uLipE}/${v.lLipE} mm) provide moderate soft tissue buffering around a ${v.softTissueConvexity}° facial convexity angle.`,
    reference: "Ricketts RM, E-Plane (Am J Orthod 1968); Holdaway RA (Am J Orthod 1983); Legan HL & Burstone CJ (1980)",
  });

  return {
    bjorkSum,
    bjorkDirection,
    bjorkVerdict,
    skeletalToSkeletal,
    skeletalToDental,
    softTissue,
  };
}

function buildCasePresentation(
  v: CephValues,
  ctx: {
    skeletalClass: string;
    skeletalSeverity: string;
    verticalPattern: string;
    skeletalDriver: string;
    compensationStatus: string;
    dentalCompensationIndex: number;
    softTissueMaskingIndex: number;
    interincisalAngle: number;
    pathway: string;
  }
): string {
  const s1 = `Cephalometric evaluation reveals a ${ctx.skeletalSeverity.toLowerCase()} ${ctx.skeletalClass} skeletal pattern (ANB ${v.anb}°, Wits ${v.wits > 0 ? `+${v.wits}` : v.wits} mm) driven by a ${ctx.skeletalDriver.toLowerCase()}, on a ${ctx.verticalPattern.toLowerCase()} vertical growth pattern (FMA ${v.fma}°).`;
  const s2 = `Dentoalveolar assessment demonstrates ${ctx.compensationStatus.toLowerCase()} incisor axial inclinations (U1–SN ${v.u1Sn}°, IMPA ${v.impa}°, interincisal angle ${ctx.interincisalAngle}°), yielding a Dental Compensation Index of ${ctx.dentalCompensationIndex}% and a Soft Tissue Masking Index of ${ctx.softTissueMaskingIndex}% (NLA ${v.nla}°, upper lip thickness ${v.uLipThickness} mm).`;
  const s3 = `Considering Proffit's envelope of discrepancy and soft tissue drape balance (E-line ${v.uLipE} / ${v.lLipE} mm), the indicated clinical pathway is ${ctx.pathway}.`;
  return `${s1} ${s2} ${s3}`;
}

function buildVivaQAs(
  v: CephValues,
  ctx: {
    skeletalClass: string;
    verticalPattern: string;
    compensationStatus: string;
    dentalCompensationIndex: number;
    softTissueMaskingIndex: number;
    interincisalAngle: number;
    fmia: number;
    witsAnbConsistent: boolean;
    pathway: string;
  }
): VivaQA[] {
  const q1: VivaQA = {
    id: 'viva-steiner-proffit',
    topic: 'Treatment Pathway & Envelope of Discrepancy',
    question:
      ctx.skeletalClass === 'Class II'
        ? 'Why is this Class II case suited for camouflage vs growth modification vs orthognathic surgery?'
        : ctx.skeletalClass === 'Class III'
        ? 'What determines whether this Class III case can be camouflaged or needs jaw surgery?'
        : 'In a Class I skeletal base, when do we still consider premolar extractions?',
    answer:
      ctx.skeletalClass === 'Class II'
        ? `It depends on skeletal severity, patient age (growth potential), and existing incisor inclination. Mild-to-moderate discrepancies with adequate bone support can be camouflaged; growing patients with retrognathic mandibles respond to functional appliances, whereas severe discrepancies beyond Proffit's envelope require surgical mandibular advancement.`
        : ctx.skeletalClass === 'Class III'
        ? `Camouflage works only if the skeletal discrepancy is mild-to-moderate and the lower incisors are not already overly retroclined against the lingual cortical plate. Severe skeletal Class III or exhausted dental compensation requires pre-surgical decompensation followed by orthognathic surgery.`
        : `Even with a Class I jaw base, extractions (typically four first premolars) are indicated when there is severe crowding or bimaxillary dentoalveolar protrusion with procumbent lips, so incisors can be uprighted over basal bone.`,
  };

  const q2: VivaQA = {
    id: 'viva-tweed',
    topic: 'Dentoalveolar Compensation & Tweed Triangle',
    question:
      ctx.skeletalClass === 'Class II'
        ? 'How do the upper and lower incisors naturally compensate in a skeletal Class II case, and what limit does Tweed set?'
        : ctx.skeletalClass === 'Class III'
        ? 'How do the incisors naturally compensate in a skeletal Class III case?'
        : 'Why does Tweed emphasize FMIA alongside FMA and IMPA?',
    answer:
      ctx.skeletalClass === 'Class II'
        ? `Naturally, the lower incisors procline (higher IMPA) and the upper incisors often upright (as in Class II Div 2) to maintain occlusal contact. Tweed's triangle reminds us not to flare the lower incisors excessively—especially in high-angle (steep FMA) faces—and to keep FMIA around 65°–68° for facial balance and periodontal stability.`
        : ctx.skeletalClass === 'Class III'
        ? `Naturally, the upper incisors procline labially while the lower incisors retrocline lingually to mask the reverse overjet. Before orthognathic surgery, we must reverse (decompensate) these tooth movements so the jaws can be corrected fully.`
        : `Because FMA + FMIA + IMPA always equals 180°, FMIA links lower incisor tilt directly to the cranial reference (Frankfort Horizontal). In steeper faces (high FMA), incisors must be kept more upright to preserve lip harmony and anchorage.`,
  };

  const q3: VivaQA = {
    id: 'viva-holdaway-wits',
    topic: !ctx.witsAnbConsistent
      ? 'Wits Appraisal vs ANB & Soft Tissue'
      : 'Soft Tissue Masking & Extraction Planning',
    question: !ctx.witsAnbConsistent
      ? 'Why do ANB and Wits sometimes disagree, and how do you decide which one to trust?'
      : 'How do upper lip thickness and nasolabial angle guide your incisor retraction plan?',
    answer: !ctx.witsAnbConsistent
      ? `ANB depends on Nasion and the S–N plane inclination, so a steep S–N or forward/backward Nasion can distort ANB. Jacobson's Wits drops perpendiculars to the functional occlusal plane (AO–BO), giving a direct jaw-base check independent of the cranial base.`
      : `Holdaway showed that thick lips absorb tooth movement (~1:3 ratio) and mask underlying discrepancy, whereas thin lips follow incisor retraction nearly 1:1. If the nasolabial angle is already obtuse, excessive upper incisor retraction will flatten the profile.`,
  };

  return [q1, q2, q3];
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function computeSteinerStickAnalysis(
  v: CephValues,
  ctx: {
    skeletalClass: 'Class I' | 'Class II' | 'Class III';
    fmia: number;
    pathway: DiagnosticResult['pathway'];
  }
): SteinerStickAnalysis {
  const anbDiff = v.anb - 2; // 0 at Class I ideal ANB 2°

  // Steiner's Acceptable Compromises (Chevrons) based on ANB
  // U1-NA: 4 mm / 22° at ANB 2° -> shifts -1 mm and -1° per +1° ANB
  const compU1Mm = round1(4 - anbDiff * 1.0);
  const compU1Deg = round1(22 - anbDiff * 1.0);

  // L1-NB: 4 mm / 25° at ANB 2° -> +0.25 mm / +1° per +1° ANB in Class II; +0.5 mm / +1° per +1° in Class III
  const compL1Mm = round1(anbDiff >= 0 ? 4 + anbDiff * 0.25 : 4 + anbDiff * 0.5);
  const compL1Deg = round1(25 + anbDiff * 1.0);

  const current: SteinerStickValues = {
    anb: v.anb,
    u1NaDeg: v.u1Na,
    u1NaMm: v.u1NaMm,
    l1NbDeg: v.l1Nb,
    l1NbMm: v.l1NbMm,
    pogNbMm: v.pogNb,
  };

  const anbCompromise: SteinerStickValues = {
    anb: v.anb,
    u1NaDeg: compU1Deg,
    u1NaMm: compU1Mm,
    l1NbDeg: compL1Deg,
    l1NbMm: compL1Mm,
    pogNbMm: v.pogNb,
  };

  // Steiner Individualized Resolution (averaging ANB Compromise L1 with Holdaway Pog-NB 1:1 target)
  const plannedL1Mm = round1((compL1Mm + v.pogNb) / 2);
  const l1HoldawayShift = plannedL1Mm - compL1Mm;
  // Maintain Steiner sagittal inter-incisal step: shift U1 by same linear delta (~2.5° torque per 1 mm crown shift)
  const plannedU1Mm = round1(compU1Mm + l1HoldawayShift);
  const plannedU1Deg = round1(compU1Deg + l1HoldawayShift * 2.5);
  const plannedL1Deg = round1(compL1Deg + l1HoldawayShift * 2.5);

  const planned: SteinerStickValues = {
    anb: v.anb,
    u1NaDeg: plannedU1Deg,
    u1NaMm: plannedU1Mm,
    l1NbDeg: plannedL1Deg,
    l1NbMm: plannedL1Mm,
    pogNbMm: v.pogNb,
  };

  const deltaU1Mm = round1(planned.u1NaMm - current.u1NaMm);
  const deltaU1Deg = round1(planned.u1NaDeg - current.u1NaDeg);
  const deltaL1Mm = round1(planned.l1NbMm - current.l1NbMm);
  const deltaL1Deg = round1(planned.l1NbDeg - current.l1NbDeg);

  // Holdaway Chin-Incisor Ratio check (Ideal L1-NB mm == Pog-NB mm, acceptable within +-2 mm)
  const holdawayDiffMm = round1(v.l1NbMm - v.pogNb);
  let holdawayStatus: SteinerStickAnalysis['holdawayStatus'] = 'Ideal Holdaway Balance (1:1)';
  if (Math.abs(holdawayDiffMm) <= 0.5) {
    holdawayStatus = 'Ideal Holdaway Balance (1:1)';
  } else if (Math.abs(holdawayDiffMm) <= 2.0) {
    holdawayStatus = 'Acceptable Chin–Incisor Balance';
  } else if (holdawayDiffMm > 2.0) {
    holdawayStatus = 'L1 Protrusive Relative to Chin';
  } else {
    holdawayStatus = 'Prominent Chin / Retrusive L1';
  }

  const mmText = (n: number) => {
    const r = round1(n);
    return Number.isInteger(r) ? `${r}` : r.toFixed(1);
  };

  // Orthodontic plan per incisor (clear orthodontic terms + easy clinical meaning)
  let u1PlanAction = 'Maintain U1 position';
  let u1PlanInference = '';
  if (Math.abs(deltaU1Mm) < 0.75 && Math.abs(deltaU1Deg) < 2.5) {
    u1PlanAction = 'Maintain U1 position';
    u1PlanInference = `Upper incisor (U1–NA) is already on Steiner's target (${mmText(planned.u1NaMm)} mm / ${mmText(planned.u1NaDeg)}°), so no sagittal or torque change is needed.`;
  } else if (deltaU1Mm <= -0.75) {
    const retractAmt = Math.abs(deltaU1Mm);
    const tiltNote =
      deltaU1Deg < -1
        ? ` Add ${mmText(Math.abs(deltaU1Deg))}° lingual crown torque (upright the crown).`
        : deltaU1Deg > 1
        ? ` Maintain ${mmText(deltaU1Deg)}° labial root/crown torque so U1 does not over-upright.`
        : '';
    u1PlanAction = `Retract U1 by ${mmText(retractAmt)} mm`;
    u1PlanInference = `U1–NA is ${mmText(current.u1NaMm)} mm vs Steiner target ${mmText(planned.u1NaMm)} mm — retract U1 bodily by ${mmText(retractAmt)} mm toward the NA line.${tiltNote}${
      v.nla > 110 ? ' Nasolabial angle is already obtuse, so monitor upper lip support.' : ''
    }`;
  } else {
    const advAmt = Math.abs(deltaU1Mm);
    u1PlanAction = `Advance U1 by ${mmText(advAmt)} mm`;
    u1PlanInference = `U1–NA is ${mmText(current.u1NaMm)} mm vs Steiner target ${mmText(planned.u1NaMm)} mm — procline/advance U1 by ${mmText(advAmt)} mm to restore upper lip support and sagittal balance.`;
  }

  let l1PlanAction = 'Maintain L1 position';
  let l1PlanInference = '';
  const chinNote =
    v.pogNb < compL1Mm - 0.5
      ? ` Chin prominence (Pog–NB ${mmText(v.pogNb)} mm) is small, so Holdaway 1:1 balance sets L1 slightly back to match the chin.`
      : v.pogNb > compL1Mm + 0.5
      ? ` Chin prominence (Pog–NB ${mmText(v.pogNb)} mm) is strong, allowing L1 to sit slightly further forward in Holdaway 1:1 balance.`
      : ' Matches Holdaway 1:1 chin–incisor balance (L1–NB ≈ Pog–NB).';

  if (Math.abs(deltaL1Mm) < 0.75 && Math.abs(deltaL1Deg) < 2.5) {
    l1PlanAction = 'Maintain L1 position';
    l1PlanInference = `Lower incisor (L1–NB) is already at Steiner's target (${mmText(planned.l1NbMm)} mm / ${mmText(planned.l1NbDeg)}°).${chinNote}`;
  } else if (deltaL1Mm <= -0.75) {
    const retractAmt = Math.abs(deltaL1Mm);
    l1PlanAction = `Retract & upright L1 by ${mmText(retractAmt)} mm`;
    l1PlanInference = `L1–NB is ${mmText(current.l1NbMm)} mm vs Steiner target ${mmText(planned.l1NbMm)} mm — retract/upright L1 by ${mmText(retractAmt)} mm over basal bone.${chinNote}${
      retractAmt > 3 ? ' Retraction > 3 mm approaches the lingual symphyseal cortical plate limit.' : ''
    }`;
  } else {
    const advAmt = Math.abs(deltaL1Mm);
    l1PlanAction = `Advance & procline L1 by ${mmText(advAmt)} mm`;
    l1PlanInference = `L1–NB is ${mmText(current.l1NbMm)} mm vs Steiner target ${mmText(planned.l1NbMm)} mm — advance L1 by ${mmText(advAmt)} mm.${chinNote}${
      v.impa > 100 || advAmt > 3 ? ' Verify labial symphyseal bone thickness before proclining L1.' : ''
    }`;
  }

  // Overall Feasibility Readout
  const extremeTarget =
    planned.u1NaMm < -1 ||
    planned.u1NaMm > 9 ||
    planned.l1NbMm < 0 ||
    planned.l1NbMm > 8 ||
    Math.abs(deltaL1Mm) > 3.5 ||
    Math.abs(deltaU1Mm) > 6.5;

  const signedMm = (n: number) => {
    const r = round1(n);
    if (Math.abs(r) < 0.05) return '0';
    const body = Number.isInteger(Math.abs(r)) ? `${Math.abs(r)}` : Math.abs(r).toFixed(1);
    return r > 0 ? `+${body}` : `-${body}`;
  };

  let overallFeasibility = '';
  if (ctx.skeletalClass === 'Class I' && !extremeTarget) {
    overallFeasibility = `This tooth movement is small enough for braces (upper ${signedMm(deltaU1Mm)} mm, lower ${signedMm(deltaL1Mm)} mm).`;
  } else if (extremeTarget) {
    overallFeasibility = `The goal needs a large move (upper ${signedMm(deltaU1Mm)} mm, lower ${signedMm(deltaL1Mm)} mm). Check extraction or jaw surgery.`;
  } else {
    overallFeasibility = `The goal fits a usual braces plan (upper ${signedMm(deltaU1Mm)} mm, lower ${signedMm(deltaL1Mm)} mm).`;
  }

  // Two-line concise summaries directly under each Steiner Chevron card
  const u1CurTag =
    current.u1NaMm > 5.5 || current.u1NaDeg > 26
      ? 'too far forward'
      : current.u1NaMm < 2.5 || current.u1NaDeg < 18
      ? 'too far back'
      : 'near normal';
  const l1CurTag =
    current.l1NbMm > 5.5 || current.l1NbDeg > 29
      ? 'too far forward'
      : current.l1NbMm < 2.5 || current.l1NbDeg < 21
      ? 'too far back'
      : 'near normal';

  const currentSummary: [string, string] = [
    `Upper tooth: ${mmText(current.u1NaMm)} mm forward, ${mmText(current.u1NaDeg)}° tilt (${u1CurTag}).`,
    `Lower tooth: ${mmText(current.l1NbMm)} mm forward, ${mmText(current.l1NbDeg)}° tilt (${l1CurTag}). Chin ${mmText(current.pogNbMm)} mm.`,
  ];

  const anbCompromiseSummary: [string, string] = [
    `For jaw gap ${mmText(current.anb)}°, usual upper goal is ${mmText(anbCompromise.u1NaMm)} mm and ${mmText(anbCompromise.u1NaDeg)}°.`,
    `Usual lower goal is ${mmText(anbCompromise.l1NbMm)} mm and ${mmText(anbCompromise.l1NbDeg)}°, before the chin adjustment.`,
  ];

  const plannedSummary: [string, string] = [
    `Final goal: upper ${mmText(planned.u1NaMm)} mm and ${mmText(planned.u1NaDeg)}°, lower ${mmText(planned.l1NbMm)} mm and ${mmText(planned.l1NbDeg)}°.`,
    Math.abs(deltaU1Mm) < 0.75 && Math.abs(deltaL1Mm) < 0.75
      ? `No meaningful tooth move is needed.`
      : `Change from today: upper ${signedMm(deltaU1Mm)} mm, lower ${signedMm(deltaL1Mm)} mm.`,
  ];

  return {
    current,
    anbCompromise,
    planned,
    currentSummary,
    anbCompromiseSummary,
    plannedSummary,
    deltaU1Mm,
    deltaU1Deg,
    deltaL1Mm,
    deltaL1Deg,
    holdawayDiffMm,
    holdawayStatus,
    u1PlanAction,
    u1PlanInference,
    l1PlanAction,
    l1PlanInference,
    overallFeasibility,
    reference:
      'Steiner CC, Cephalometrics for You and Me (Am J Orthod 1953) & Use of Cephalometrics as an Aid to Planning and Assessing Orthodontic Treatment (Am J Orthod 1960); Holdaway RA (Angle Orthod 1956); Proffit WR (6th ed.)',
  };
}

export function formatCaseSummary(v: CephValues, d: DiagnosticResult): string {
  return [
    '=== CephCompensatePro Clinical Summary ===',
    `Diagnosis: ${d.primaryBannerTitle}`,
    `Skeletal Driver: ${d.skeletalDriver}`,
    `Compensation Status: ${d.compensationStatus}`,
    `Dental Compensation Index: ${d.dentalCompensationIndex}%`,
    `Soft Tissue Masking Index: ${d.softTissueMaskingIndex}%`,
    `Recommended Pathway: ${d.pathway}`,
    '',
    '--- Cephalometric Values ---',
    `SNA: ${v.sna}° | SNB: ${v.snb}° | ANB: ${v.anb}° | Wits: ${v.wits} mm | FMA: ${v.fma}° | SN-GoGn: ${v.snGoGn}°`,
    `S-Ar: ${v.postCranialBase} mm | Saddle: ${v.saddleAngle}° | Articular: ${v.articularAngle}° | Gonial: ${v.gonialAngle}° | Go-Me: ${v.mandibularLength} mm | Pog-NB: ${v.pogNb} mm (Björk Sum: ${d.compensationInference.bjorkSum}°)`,
    `U1-SN: ${v.u1Sn}° | U1-NA: ${v.u1Na}° / ${v.u1NaMm} mm | IMPA: ${v.impa}° | L1-NB: ${v.l1Nb}° / ${v.l1NbMm} mm`,
    `NLA: ${v.nla}° | E-Line: ${v.uLipE} / ${v.lLipE} mm | G'-Sn-Pog': ${v.softTissueConvexity}° | UL Thickness: ${v.uLipThickness} mm`,
    '',
    '--- Steiner Stick Planned Incisor Position ---',
    `Current: U1 ${d.steinerStick.current.u1NaMm} mm/${d.steinerStick.current.u1NaDeg}° | L1 ${d.steinerStick.current.l1NbMm} mm/${d.steinerStick.current.l1NbDeg}° | Pog-NB ${d.steinerStick.current.pogNbMm} mm`,
    `Planned: U1 ${d.steinerStick.planned.u1NaMm} mm/${d.steinerStick.planned.u1NaDeg}° | L1 ${d.steinerStick.planned.l1NbMm} mm/${d.steinerStick.planned.l1NbDeg}°`,
    `U1 Plan: ${d.steinerStick.u1PlanAction} — ${d.steinerStick.u1PlanInference}`,
    `L1 Plan: ${d.steinerStick.l1PlanAction} — ${d.steinerStick.l1PlanInference}`,
    '',
    '--- Tweed Triangle ---',
    `FMA ${v.fma}° | IMPA ${v.impa}° | FMIA ${d.fmia}° | Sum ${d.tweedSum}°`,
    d.tweedAssessment,
    '',
    '--- Bjork Growth ---',
    `Saddle ${v.saddleAngle}° | Articular ${v.articularAngle}° | Gonial ${v.gonialAngle}° | Sum ${d.compensationInference.bjorkSum}°`,
    d.compensationInference.bjorkVerdict,
    '',
    '--- Point-Wise Compensation Inference ---',
    ...d.compensationInference.skeletalToSkeletal.map((p) => `[Skeletal-Skeletal] ${p.angleLabel}: ${p.detail}`),
    ...d.compensationInference.skeletalToDental.map((p) => `[Skeletal-Dental] ${p.angleLabel}: ${p.detail}`),
    ...d.compensationInference.softTissue.map((p) => `[Soft Tissue] ${p.angleLabel}: ${p.detail}`),
    '',
    '--- Combined Point-Wise Summary Inference ---',
    ...d.combinedSummary.map((p, idx) => `${idx + 1}. ${p.label}: ${p.text}`),
  ].join('\n');
}

function buildCombinedSummary(
  v: CephValues,
  ctx: {
    skeletalClass: 'Class I' | 'Class II' | 'Class III';
    skeletalSeverity: string;
    verticalPattern: string;
    skeletalDriver: string;
    compensationStatus: string;
    dentalCompensationIndex: number;
    softTissueMaskingIndex: number;
    interincisalAngle: number;
    fmia: number;
    witsAnbConsistent: boolean;
    pathway: DiagnosticResult['pathway'];
    compensationInference: CompensationInference;
    steinerStick: SteinerStickAnalysis;
  }
): CombinedSummaryPoint[] {
  const { compensationInference, steinerStick } = ctx;

  const apSyncNote = ctx.witsAnbConsistent
    ? `ANB (${v.anb}°) and Wits (${v.wits} mm) agree`
    : `ANB (${v.anb}°) and Wits (${v.wits} mm) diverge due to occlusal plane/cranial base tilt`;

  const skeletalVerticalText = `${ctx.skeletalSeverity} skeletal ${ctx.skeletalClass}. ${ctx.skeletalDriver}. Face height is ${ctx.verticalPattern.toLowerCase()} (FMA ${v.fma}°). ${apSyncNote}.`;

  const dentalSteinerText = `${ctx.compensationStatus}. Upper goal ${steinerStick.planned.u1NaMm} mm forward and ${steinerStick.planned.u1NaDeg}° tilt. Lower goal ${steinerStick.planned.l1NbMm} mm forward and ${steinerStick.planned.l1NbDeg}° tilt.`;

  const envelopeRisk =
    v.impa > 102 && v.fma > 29
      ? 'Do not tip the lower tooth further forward — the chin bone is thin.'
      : v.impa < 82
      ? 'The lower tooth is already tipped back. Do not retract it further.'
      : v.nla > 110
      ? 'Do not pull the upper tooth back hard — the upper lip would flatten.'
      : Math.abs(steinerStick.deltaL1Mm) > 3 || Math.abs(steinerStick.deltaU1Mm) > 6.5
      ? 'The needed tooth move is large for braces alone.'
      : 'Bone and lips can accept this tooth position.';

  const softTissueBoundaryText = `Lips cover ${ctx.softTissueMaskingIndex}% of the jaw pattern. ${envelopeRisk}`;

  let mechanicsPriority = '';
  if (ctx.pathway === 'Pre-Surgical Decompensation + Orthognathic Surgery') {
    mechanicsPriority = 'Put the teeth back on the bone first, then correct the jaws with surgery.';
  } else if (ctx.pathway === 'Growth Modification / Functional Therapy (if growing)') {
    mechanicsPriority = 'In a growing patient, bring the lower jaw forward and keep the lower tooth from tipping forward.';
  } else if (ctx.pathway === 'Orthodontic Camouflage') {
    mechanicsPriority =
      v.fma > 31
        ? 'Use braces to reach the tooth goal, and avoid mechanics that open the bite.'
        : 'Use braces to move the teeth to the Steiner goal while keeping lip support.';
  } else {
    mechanicsPriority = 'Align the teeth and keep the current jaw and lip balance.';
  }

  return [
    {
      id: 'combined-skeletal-vertical',
      label: 'Skeletal & Vertical Frame',
      text: skeletalVerticalText,
    },
    {
      id: 'combined-dental-steiner',
      label: 'Incisor Posture & Steiner Target',
      text: dentalSteinerText,
    },
    {
      id: 'combined-soft-tissue-envelope',
      label: 'Soft Tissue & Cortical Boundary',
      text: softTissueBoundaryText,
    },
    {
      id: 'combined-final-verdict',
      label: 'Final Clinical Takeaway',
      text: `${ctx.pathway}: ${mechanicsPriority}`,
    },
  ];
}
