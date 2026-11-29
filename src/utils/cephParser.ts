import { CephParamKey, CephValues } from '../types/ceph';

export interface ParseReport {
  updatedKeys: CephParamKey[];
  parsedValues: Partial<CephValues>;
  unmatchedWarning: boolean;
}

interface PatternRule {
  key: CephParamKey;
  patterns: RegExp[];
}

const NUMBER_TOKEN = '([+-]?\\s*\\d+(?:\\.\\d+)?)';

const PARSER_RULES: PatternRule[] = [
  {
    key: 'sna',
    patterns: [
      new RegExp(`\\bS\\s*-?\\s*N\\s*-?\\s*A\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bSNA\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'snb',
    patterns: [
      new RegExp(`\\bS\\s*-?\\s*N\\s*-?\\s*B\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bSNB\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'anb',
    patterns: [
      new RegExp(`\\bA\\s*-?\\s*N\\s*-?\\s*B\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bANB\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'wits',
    patterns: [
      new RegExp(`\\bWits(?:\\s*Appraisal)?\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bAO\\s*-?\\s*BO\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'fma',
    patterns: [
      new RegExp(`\\bFMA\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bFH\\s*-?\\s*(?:MP|GoMe|Mandibular\\s*Plane)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bFrankfort\\s*Mandibular\\s*Plane\\s*Angle\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'snGoGn',
    patterns: [
      new RegExp(`\\bSN\\s*-?\\s*Go\\s*-?\\s*Gn\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bGoGn\\s*-?\\s*SN\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bSN\\s*(?:-|to)\\s*MP\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'postCranialBase',
    patterns: [
      new RegExp(`\\b(?:Post(?:erior)?\\s*Cranial\\s*Base(?:\\s*Length)?|S\\s*-?\\s*Ar)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'saddleAngle',
    patterns: [
      new RegExp(`\\b(?:Saddle\\s*Angle|N\\s*-?\\s*S\\s*-?\\s*Ar)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'articularAngle',
    patterns: [
      new RegExp(`\\b(?:Articular\\s*Angle|S\\s*-?\\s*Ar\\s*-?\\s*Go)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'gonialAngle',
    patterns: [
      new RegExp(`\\b(?:Gonial\\s*Angle|Ar\\s*-?\\s*Go\\s*-?\\s*Me)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'mandibularLength',
    patterns: [
      new RegExp(`\\b(?:Mandibular\\s*(?:Body\\s*)?Length|Go\\s*-?\\s*Me)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'u1Sn',
    patterns: [
      new RegExp(`\\bU1\\s*(?:-|to|/)\\s*SN\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bUpper\\s*Incisor\\s*to\\s*SN\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\b1\\s*to\\s*SN\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'u1Na',
    patterns: [
      new RegExp(`\\bU1\\s*(?:-|to|/)\\s*NA(?:\\s*\\(?deg\\)?|\\s*angle)?\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bUpper\\s*Incisor\\s*to\\s*NA\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'impa',
    patterns: [
      new RegExp(`\\bIMPA\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bL1\\s*(?:-|to|/)\\s*MP\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bLower\\s*Incisor\\s*to\\s*Mandibular\\s*Plane\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'l1Nb',
    patterns: [
      new RegExp(`\\bL1\\s*(?:-|to|/)\\s*NB(?:\\s*\\(?deg\\)?|\\s*angle)?\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
      new RegExp(`\\bLower\\s*Incisor\\s*to\\s*NB\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'nla',
    patterns: [
      new RegExp(`\\b(?:NLA|Nasolabial\\s*Angle)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'uLipE',
    patterns: [
      new RegExp(`\\b(?:Upper\\s*Lip\\s*(?:to)?\\s*E\\s*-?\\s*(?:Line|Plane)|UL\\s*-?\\s*E|Ls\\s*-?\\s*E)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'lLipE',
    patterns: [
      new RegExp(`\\b(?:Lower\\s*Lip\\s*(?:to)?\\s*E\\s*-?\\s*(?:Line|Plane)|LL\\s*-?\\s*E|Li\\s*-?\\s*E)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'softTissueConvexity',
    patterns: [
      new RegExp(`(?:G'?\\s*-\\s*Sn\\s*-\\s*Pog'?|Soft\\s*Tissue\\s*Convexity|Facial\\s*Convexity)[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
  {
    key: 'uLipThickness',
    patterns: [
      new RegExp(`\\b(?:Upper\\s*Lip\\s*Thickness|ULT|Holdaway\\s*Lip\\s*Thickness)\\b[^\\d+-]{0,20}${NUMBER_TOKEN}`, 'i'),
    ],
  },
];

function cleanNumeric(raw: string): number | null {
  const normalized = raw.replace(/\s+/g, '');
  const val = Number.parseFloat(normalized);
  return Number.isFinite(val) ? val : null;
}

export function parseCephText(input: string): ParseReport {
  const parsedValues: Partial<CephValues> = {};
  const updatedKeys: CephParamKey[] = [];

  for (const rule of PARSER_RULES) {
    for (const regex of rule.patterns) {
      const match = input.match(regex);
      if (match && match[1]) {
        const num = cleanNumeric(match[1]);
        if (num !== null) {
          parsedValues[rule.key] = num;
          updatedKeys.push(rule.key);
          break;
        }
      }
    }
  }

  // Handle shorthand dual E-line syntax like "E-line -1 / +1" or "E-Line: -2, +3"
  if (parsedValues.uLipE === undefined || parsedValues.lLipE === undefined) {
    const dualELineMatch = input.match(
      /\bE\s*-?\s*(?:Line|Plane)\b[^\d+-]{0,16}([+-]?\s*\d+(?:\.\d+)?)\s*(?:mm)?\s*(?:\/|,|and)\s*([+-]?\s*\d+(?:\.\d+)?)/i
    );
    if (dualELineMatch) {
      const ul = cleanNumeric(dualELineMatch[1]);
      const ll = cleanNumeric(dualELineMatch[2]);
      if (ul !== null && parsedValues.uLipE === undefined) {
        parsedValues.uLipE = ul;
        updatedKeys.push('uLipE');
      }
      if (ll !== null && parsedValues.lLipE === undefined) {
        parsedValues.lLipE = ll;
        updatedKeys.push('lLipE');
      }
    }
  }

  // Fallback: if single E-line value given, assign to both if neither set
  if (parsedValues.uLipE === undefined && parsedValues.lLipE === undefined) {
    const singleELine = input.match(/\bE\s*-?\s*(?:Line|Plane)\b[^\d+-]{0,16}([+-]?\s*\d+(?:\.\d+)?)/i);
    if (singleELine) {
      const v = cleanNumeric(singleELine[1]);
      if (v !== null) {
        parsedValues.uLipE = v;
        parsedValues.lLipE = v;
        updatedKeys.push('uLipE', 'lLipE');
      }
    }
  }

  return {
    updatedKeys: Array.from(new Set(updatedKeys)),
    parsedValues,
    unmatchedWarning: updatedKeys.length === 0,
  };
}
