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
  const normalized = raw.replace(/\s+/g, '').replace(',', '.');
  const val = Number.parseFloat(normalized);
  return Number.isFinite(val) ? val : null;
}

/** Steiner writes two numbers per tooth: millimetres (how far) and degrees (tilt). */
export function assignSteinerPair(
  first: number,
  second: number
): { mm: number; deg: number } {
  const firstIsAngle = Math.abs(first) > 12;
  const secondIsAngle = Math.abs(second) > 12;
  if (firstIsAngle && !secondIsAngle) return { deg: first, mm: second };
  if (!firstIsAngle && secondIsAngle) return { mm: first, deg: second };
  if (firstIsAngle && secondIsAngle) return { deg: first, mm: second };
  return { mm: first, deg: second };
}

/**
 * Accept a typed pair such as "4/22", "4.5 / 22.5", or "22/4".
 * "4,5" stays a decimal (four and a half), not a pair.
 */
export function splitSteinerPair(raw: string): { mm: number; deg: number } | null {
  const trimmed = raw.trim();
  const slash = trimmed.match(
    /^([+-]?\d+(?:[.,]\d+)?)\s*[/|]\s*([+-]?\d+(?:[.,]\d+)?)$/
  );
  if (slash) {
    const a = cleanNumeric(slash[1]);
    const b = cleanNumeric(slash[2]);
    if (a === null || b === null) return null;
    return assignSteinerPair(a, b);
  }

  const commaPair = trimmed.match(/^([+-]?\d+)\s*,\s*([+-]?\d{2,})$/);
  if (commaPair) {
    const a = cleanNumeric(commaPair[1]);
    const b = cleanNumeric(commaPair[2]);
    if (a === null || b === null) return null;
    return assignSteinerPair(a, b);
  }
  return null;
}

function remember(
  parsedValues: Partial<CephValues>,
  updatedKeys: CephParamKey[],
  key: CephParamKey,
  value: number
) {
  if (parsedValues[key] !== undefined) return;
  parsedValues[key] = value;
  updatedKeys.push(key);
}

function readLabeledNumber(windowText: string): { value: number; unit: 'mm' | 'deg' | 'bare' } | null {
  const line = windowText.split(/\n/)[0] ?? '';
  const match = line.match(/([+-]?\d+(?:[.,]\d+)?)(\s*(?:mm|°|º|deg(?:rees)?))?/i);
  if (!match) return null;
  const value = cleanNumeric(match[1]);
  if (value === null) return null;
  const unitRaw = (match[2] ?? '').toLowerCase();
  if (unitRaw.includes('mm')) return { value, unit: 'mm' };
  if (/deg|°|º/.test(unitRaw)) return { value, unit: 'deg' };
  return { value, unit: 'bare' };
}

function readDualWindow(windowText: string): { mm?: number; deg?: number } {
  const line = (windowText.split(/\n/)[0] ?? '').slice(0, 42);
  const found: Array<{ value: number; unit: 'mm' | 'deg' | 'bare' }> = [];
  const re =
    /(?:\(\s*(mm|deg(?:rees)?|°)\s*\)\s*[:=]?\s*)?([+-]?\d+(?:[.,]\d+)?)(\s*(?:mm|°|º|deg(?:rees)?))?/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(line)) && found.length < 2) {
    const value = cleanNumeric(match[2]);
    if (value === null) continue;
    const before = (match[1] ?? '').toLowerCase();
    const after = (match[3] ?? '').toLowerCase();
    let unit: 'mm' | 'deg' | 'bare' = 'bare';
    if (before === 'mm' || after.includes('mm')) unit = 'mm';
    else if (before.startsWith('deg') || before === '°' || /deg|°|º/.test(after)) unit = 'deg';
    found.push({ value, unit });
  }

  const out: { mm?: number; deg?: number } = {};
  for (const item of found) {
    if (item.unit === 'mm') out.mm = item.value;
    else if (item.unit === 'deg') out.deg = item.value;
  }
  const bare = found.filter((item) => item.unit === 'bare');
  if (out.mm === undefined && out.deg === undefined && bare.length >= 2) {
    return assignSteinerPair(bare[0].value, bare[1].value);
  }
  if (bare.length === 1) {
    const single = bare[0].value;
    if (Math.abs(single) > 12) out.deg = out.deg ?? single;
    else out.mm = out.mm ?? single;
  }
  return out;
}

function absorbSteinerDoubles(
  input: string,
  parsedValues: Partial<CephValues>,
  updatedKeys: CephParamKey[]
) {
  const specs: Array<{
    pattern: RegExp;
    mmKey?: CephParamKey;
    degKey?: CephParamKey;
    mmOnly?: boolean;
  }> = [
    {
      pattern:
        /\b(?:U1|Upper\s*Incisors?|1)\s*(?:-|to|\/)\s*NA(?:\s*\(\s*(?:mm\s*\/\s*deg(?:rees)?|deg(?:rees)?\s*\/\s*mm|mm|deg(?:rees)?|°|angle)\s*\))?/gi,
      mmKey: 'u1NaMm',
      degKey: 'u1Na',
    },
    {
      pattern:
        /\b(?:L1|Lower\s*Incisors?)\s*(?:-|to|\/)\s*NB(?:\s*\(\s*(?:mm\s*\/\s*deg(?:rees)?|deg(?:rees)?\s*\/\s*mm|mm|deg(?:rees)?|°|angle)\s*\))?/gi,
      mmKey: 'l1NbMm',
      degKey: 'l1Nb',
    },
    {
      pattern: /\b(?:Pog(?:onion)?|Chin)\s*(?:-|to|\/)\s*NB(?:\s*\(\s*mm\s*\))?/gi,
      mmKey: 'pogNb',
      mmOnly: true,
    },
  ];

  for (const spec of specs) {
    const re = new RegExp(spec.pattern.source, 'gi');
    let hit: RegExpExecArray | null;
    while ((hit = re.exec(input))) {
      const label = hit[0];
      const windowText = input.slice(hit.index + label.length, hit.index + label.length + 48);
      const labelIsMm = /\(\s*mm\s*\)/i.test(label) && !/deg|°/i.test(label);
      const labelIsDeg = /\(\s*(?:deg(?:rees)?|°|angle)\s*\)/i.test(label);
      if (spec.mmOnly && spec.mmKey) {
        const single = readLabeledNumber(windowText);
        if (single) remember(parsedValues, updatedKeys, spec.mmKey, single.value);
        continue;
      }
      if (labelIsMm && spec.mmKey) {
        const single = readLabeledNumber(windowText);
        if (single) remember(parsedValues, updatedKeys, spec.mmKey, single.value);
        continue;
      }
      if (labelIsDeg && spec.degKey) {
        const single = readLabeledNumber(windowText);
        if (single) remember(parsedValues, updatedKeys, spec.degKey, single.value);
        continue;
      }
      const dual = readDualWindow(windowText);
      if (dual.mm !== undefined && spec.mmKey) {
        remember(parsedValues, updatedKeys, spec.mmKey, dual.mm);
      }
      if (dual.deg !== undefined && spec.degKey) {
        remember(parsedValues, updatedKeys, spec.degKey, dual.deg);
      }
    }
  }
}

export function parseCephText(input: string): ParseReport {
  const parsedValues: Partial<CephValues> = {};
  const updatedKeys: CephParamKey[] = [];

  absorbSteinerDoubles(input, parsedValues, updatedKeys);

  for (const rule of PARSER_RULES) {
    if (parsedValues[rule.key] !== undefined) continue;
    for (const regex of rule.patterns) {
      const match = input.match(regex);
      if (match && match[1]) {
        const num = cleanNumeric(match[1]);
        if (num === null) continue;
        const around = match[0];
        const saysMm = /\bmm\b/i.test(around) && !/°|º|\bdeg/i.test(around);
        const saysDeg = /°|º|\bdeg/i.test(around);
        if (rule.key === 'u1Na' || rule.key === 'l1Nb') {
          const mmKey = rule.key === 'u1Na' ? 'u1NaMm' : 'l1NbMm';
          const looksLikeMm = saysMm || (!saysDeg && Math.abs(num) <= 12);
          if (looksLikeMm) {
            remember(parsedValues, updatedKeys, mmKey, num);
            break;
          }
        }
        parsedValues[rule.key] = num;
        updatedKeys.push(rule.key);
        break;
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
