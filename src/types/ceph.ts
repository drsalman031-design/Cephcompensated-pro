export interface CephValues {
  sna: number;
  snb: number;
  anb: number;
  wits: number;
  fma: number;
  snGoGn: number;
  postCranialBase: number;
  saddleAngle: number;
  articularAngle: number;
  gonialAngle: number;
  mandibularLength: number;
  pogNb: number;
  u1Sn: number;
  u1Na: number;
  u1NaMm: number;
  impa: number;
  l1Nb: number;
  l1NbMm: number;
  nla: number;
  uLipE: number;
  lLipE: number;
  softTissueConvexity: number;
  uLipThickness: number;
  nPerpA: number;
  nPerpPog: number;
  holdawayH: number;
  facialAxis: number;
}

export type CephParamKey = keyof CephValues;

export type AnatomicalStructure =
  | 'maxilla'
  | 'mandible'
  | 'upperIncisor'
  | 'lowerIncisor'
  | 'softTissue'
  | null;

export type SeverityLevel = 'normal' | 'mild' | 'moderate' | 'severe';

export interface ParamStatus {
  level: SeverityLevel;
  direction: 'normal' | 'high' | 'low';
  label: string;
}

export interface ParameterMeta {
  key: CephParamKey;
  label: string;
  shortLabel: string;
  unit: '°' | 'mm';
  normText: string;
  normMean: number;
  normSd: number;
  min: number;
  max: number;
  step: number;
  group: 'Skeletal' | 'Dental' | 'Soft Tissue';
  lowText: string;
  normalText: string;
  highText: string;
}

export interface PresetCase {
  id: string;
  name: string;
  shortName: string;
  clinicalTag: string;
  values: CephValues;
}

export interface AlertItem {
  id: string;
  severity: 'high' | 'caution' | 'favorable';
  title: string;
  detail: string;
  reference: string;
}

export interface VivaQA {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export interface PointWiseItem {
  id: string;
  angleLabel: string;
  driverJaw: string;
  effect: 'Compensating' | 'Compounding' | 'Exaggerating' | 'Masking' | 'Exposing' | 'Balanced' | 'Neutral';
  detail: string;
  reference: string;
}

export interface CompensationInference {
  bjorkSum: number;
  bjorkDirection: 'Counter-Clockwise (Horizontal)' | 'Neutral' | 'Clockwise (Vertical)';
  bjorkVerdict: string;
  skeletalToSkeletal: PointWiseItem[];
  skeletalToDental: PointWiseItem[];
  softTissue: PointWiseItem[];
}

export interface SteinerStickValues {
  anb: number;
  u1NaDeg: number;
  u1NaMm: number;
  l1NbDeg: number;
  l1NbMm: number;
  pogNbMm: number;
}

export interface SteinerStickAnalysis {
  current: SteinerStickValues;
  anbCompromise: SteinerStickValues;
  planned: SteinerStickValues;
  currentSummary: [string, string];
  anbCompromiseSummary: [string, string];
  plannedSummary: [string, string];
  deltaU1Mm: number;
  deltaU1Deg: number;
  deltaL1Mm: number;
  deltaL1Deg: number;
  holdawayDiffMm: number;
  holdawayStatus: 'Ideal Holdaway Balance (1:1)' | 'Acceptable Chin–Incisor Balance' | 'L1 Protrusive Relative to Chin' | 'Prominent Chin / Retrusive L1';
  u1PlanAction: string;
  u1PlanInference: string;
  l1PlanAction: string;
  l1PlanInference: string;
  overallFeasibility: string;
  reference: string;
}

export interface CombinedSummaryPoint {
  id: string;
  label: string;
  text: string;
}

export type NormSet = 'caucasian' | 'indian';

export interface AnalysisOptions {
  ageYears?: number | null;
  normSet?: NormSet;
}

export interface DiagnosticResult {
  skeletalClass: 'Class I' | 'Class II' | 'Class III';
  skeletalSeverity: 'Balanced' | 'Borderline' | 'Mild' | 'Moderate' | 'Severe';
  verticalPattern: 'Hypodivergent' | 'Normodivergent' | 'Hyperdivergent';
  verticalSeverity: SeverityLevel;
  skeletalDriver: string;
  primaryBannerTitle: string;
  compensationStatus:
    | 'Compensated (Camouflaged)'
    | 'Uncompensated (Exaggerated)'
    | 'Partially Compensated'
    | 'Balanced';
  compensationTone: 'normal' | 'mild' | 'moderate' | 'severe';
  skeletalCompensationIndex: number;
  dentalCompensationIndex: number;
  dentalCompensationNote: string;
  u1CompensationDir: string;
  l1CompensationDir: string;
  softTissueMaskingIndex: number;
  softTissueMaskingNote: string;
  compensationInference: CompensationInference;
  steinerStick: SteinerStickAnalysis;
  interincisalAngle: number;
  interincisalStatus: ParamStatus;
  fmia: number;
  tweedSum: number;
  tweedAssessment: string;
  jarabakRatioPct: number;
  betaAngleEstimate: number;
  correctedAnb: number;
  facialType: 'Brachyfacial' | 'Mesofacial' | 'Dolichofacial';
  witsAnbConsistent: boolean;
  witsAnbMessage: string;
  pathway:
    | 'Balanced Maintenance / Non-Extraction Alignment'
    | 'Orthodontic Camouflage'
    | 'Growth Modification / Functional Therapy (if growing)'
    | 'Pre-Surgical Decompensation + Orthognathic Surgery';
  pathwayRationale: string;
  pathwayReference: string;
  treatmentPlan: string[];
  alerts: AlertItem[];
  casePresentation: string;
  vivaQAs: VivaQA[];
  combinedSummary: CombinedSummaryPoint[];
}
