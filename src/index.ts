/**
 * Pure System Usability Scale (SUS) calculation, benchmarking & inferential stats engine.
 *
 * Primary references (verified against published literature):
 * - Brooke, J. (1996). SUS: A 'quick and dirty' usability scale. In Usability Evaluation in Industry.
 * - Bangor, A., Kortum, P., & Miller, J. (2008, 2009). Determining what individual SUS scores mean. JUS 4(3).
 * - Lewis, J. R., & Sauro, J. (2009). The Factor Structure of the System Usability Scale (Usability vs Learnability).
 * - Sauro, J., & Lewis, J. R. (2016/2018). Quantifying the User Experience (2nd ed.) — Curved Grading Scale (CGS).
 */

export const SUS_SPEC_VERIFIED_AT = "2026-12-05";

export type SusItem = {
  number: number;
  polarity: "positive" | "negative";
  factor: "usability" | "learnability";
  text: string;
};

/** Exact standardized 10 items from John Brooke (1996). */
export const SUS_ITEMS: readonly SusItem[] = [
  { number: 1, polarity: "positive", factor: "usability", text: "I think that I would like to use this system frequently." },
  { number: 2, polarity: "negative", factor: "usability", text: "I found the system unnecessarily complex." },
  { number: 3, polarity: "positive", factor: "usability", text: "I thought the system was easy to use." },
  { number: 4, polarity: "negative", factor: "learnability", text: "I think that I would need the support of a technical person to be able to use this system." },
  { number: 5, polarity: "positive", factor: "usability", text: "I found the various functions in this system were well integrated." },
  { number: 6, polarity: "negative", factor: "usability", text: "I thought there was too much inconsistency in this system." },
  { number: 7, polarity: "positive", factor: "usability", text: "I would imagine that most people would learn to use this system very quickly." },
  { number: 8, polarity: "negative", factor: "usability", text: "I found the system very cumbersome to use." },
  { number: 9, polarity: "positive", factor: "usability", text: "I felt very confident using the system." },
  { number: 10, polarity: "negative", factor: "learnability", text: "I needed to learn a lot of things before I could get going with this system." }
] as const;

export type CurvedGradeBand = {
  grade: "A+" | "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "C-" | "D" | "F";
  minScore: number;
  maxScore: number;
  percentileLabel: string;
  tone: "excellent" | "good" | "average" | "poor";
};

/** Sauro & Lewis (2018) Curved Grading Scale (CGS). */
export const SAURO_LEWIS_CGS: readonly CurvedGradeBand[] = [
  { grade: "A+", minScore: 84.1, maxScore: 100.0, percentileLabel: "96–100th", tone: "excellent" },
  { grade: "A", minScore: 80.8, maxScore: 84.0, percentileLabel: "90–95th", tone: "excellent" },
  { grade: "A-", minScore: 78.9, maxScore: 80.7, percentileLabel: "85–89th", tone: "excellent" },
  { grade: "B+", minScore: 77.2, maxScore: 78.8, percentileLabel: "80–84th", tone: "good" },
  { grade: "B", minScore: 74.1, maxScore: 77.1, percentileLabel: "70–79th", tone: "good" },
  { grade: "B-", minScore: 72.6, maxScore: 74.0, percentileLabel: "65–69th", tone: "good" },
  { grade: "C+", minScore: 71.1, maxScore: 72.5, percentileLabel: "60–64th", tone: "good" },
  { grade: "C", minScore: 65.0, maxScore: 71.0, percentileLabel: "41–59th", tone: "average" },
  { grade: "C-", minScore: 62.7, maxScore: 64.9, percentileLabel: "35–40th", tone: "average" },
  { grade: "D", minScore: 51.7, maxScore: 62.6, percentileLabel: "15–34th", tone: "poor" },
  { grade: "F", minScore: 0.0, maxScore: 51.6, percentileLabel: "0–14th", tone: "poor" }
] as const;

export type BangorAdjective =
  | "Best Imaginable"
  | "Excellent"
  | "Good"
  | "OK"
  | "Poor"
  | "Awful"
  | "Worst Imaginable";

export type AcceptabilityRange = "Acceptable" | "Marginal High" | "Marginal Low" | "Not Acceptable";

export type SingleSusResult = {
  score: number;
  usabilitySubscore: number; // Lewis & Sauro (2009): 8 items * 3.125
  learnabilitySubscore: number; // Lewis & Sauro (2009): items 4 & 10 * 12.5
  grade: CurvedGradeBand;
  adjective: BangorAdjective;
  acceptability: AcceptabilityRange;
  aboveBenchmark68: boolean;
  imputedCount: number;
  contributions: number[];
};

export function getCurvedGrade(score: number): CurvedGradeBand {
  if (score >= 84.1) return SAURO_LEWIS_CGS[0];
  if (score >= 80.8) return SAURO_LEWIS_CGS[1];
  if (score >= 78.9) return SAURO_LEWIS_CGS[2];
  if (score >= 77.2) return SAURO_LEWIS_CGS[3];
  if (score >= 74.1) return SAURO_LEWIS_CGS[4];
  if (score >= 72.6) return SAURO_LEWIS_CGS[5];
  if (score >= 71.1) return SAURO_LEWIS_CGS[6];
  if (score >= 65.0) return SAURO_LEWIS_CGS[7];
  if (score >= 62.7) return SAURO_LEWIS_CGS[8];
  if (score >= 51.7) return SAURO_LEWIS_CGS[9];
  return SAURO_LEWIS_CGS[10];
}

/** Bangor, Kortum & Miller (2009) 7-point adjective mapping. */
export function getBangorAdjective(score: number): BangorAdjective {
  if (score > 85.5) return "Best Imaginable";
  if (score >= 71.4) return "Excellent";
  if (score >= 50.9) return "Good";
  if (score >= 35.7) return "OK";
  if (score >= 20.3) return "Poor";
  if (score >= 12.5) return "Awful";
  return "Worst Imaginable";
}

/** Bangor, Kortum & Miller (2008) acceptability ranges. */
export function getAcceptability(score: number): AcceptabilityRange {
  if (score >= 70) return "Acceptable";
  if (score >= 63) return "Marginal High";
  if (score >= 50) return "Marginal Low";
  return "Not Acceptable";
}

/**
 * Score a single participant's 10 SUS ratings (1..5).
 * Missing/null items are imputed with midpoint 3 per Brooke (1996) standard guidance.
 */
export function calculateSingleSus(ratings: ReadonlyArray<number | null | undefined>): SingleSusResult {
  if (ratings.length !== 10) {
    throw new Error(`SUS requires exactly 10 ratings; received ${ratings.length}.`);
  }

  const contributions: number[] = [];
  let imputedCount = 0;
  let usabilitySum = 0;
  let learnabilitySum = 0;

  for (let i = 0; i < 10; i++) {
    const raw = ratings[i];
    let val: number;
    if (raw === null || raw === undefined || Number.isNaN(raw)) {
      val = 3;
      imputedCount++;
    } else {
      if (raw < 1 || raw > 5) {
        throw new Error(`SUS item #${i + 1} must be between 1 and 5; received ${raw}.`);
      }
      val = raw;
    }

    const isOddItem = i % 2 === 0; // Q1, Q3, Q5, Q7, Q9
    const contrib = isOddItem ? val - 1 : 5 - val;
    contributions.push(contrib);

    if (i === 3 || i === 9) {
      learnabilitySum += contrib;
    } else {
      usabilitySum += contrib;
    }
  }

  const totalContrib = usabilitySum + learnabilitySum;
  const score = Number((totalContrib * 2.5).toFixed(2));
  const usabilitySubscore = Number((usabilitySum * 3.125).toFixed(2));
  const learnabilitySubscore = Number((learnabilitySum * 12.5).toFixed(2));

  return {
    score,
    usabilitySubscore,
    learnabilitySubscore,
    grade: getCurvedGrade(score),
    adjective: getBangorAdjective(score),
    acceptability: getAcceptability(score),
    aboveBenchmark68: score >= 68,
    imputedCount,
    contributions
  };
}

// Exact two-tailed 95% Student-t critical values for df = 1..30 (alpha = 0.05)
const T_CRIT_95: readonly number[] = [
  0,
  12.7062, 4.3027, 3.1824, 2.7764, 2.5706, 2.4469, 2.3646, 2.306, 2.2622, 2.2281,
  2.201, 2.1788, 2.1604, 2.1448, 2.1314, 2.1199, 2.1098, 2.1009, 2.093, 2.086,
  2.0796, 2.0739, 2.0687, 2.0639, 2.0595, 2.0555, 2.0518, 2.0484, 2.0452, 2.0423
];

export function tCritical95(df: number): number {
  if (df <= 0) return 0;
  if (df <= 30) return T_CRIT_95[Math.round(df)];
  // Cornish-Fisher approximation for df > 30 (accurate to < 0.0005)
  const z = 1.959964;
  return z + (z ** 3 + z) / (4 * df) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * df * df);
}

export type BatchParticipantRow = {
  id: string;
  ratings: number[];
  result: SingleSusResult;
};

export type BatchSusSummary = {
  count: number;
  mean: number;
  median: number;
  sd: number;
  se: number;
  ci95Low: number;
  ci95High: number;
  min: number;
  max: number;
  usabilityMean: number;
  learnabilityMean: number;
  itemMeans: number[]; // Average 1..5 score per question
  itemContribMeans: number[]; // Average 0..4 contribution per question
  grade: CurvedGradeBand;
  adjective: BangorAdjective;
  acceptability: AcceptabilityRange;
  rows: BatchParticipantRow[];
};

export function parseBatchText(rawText: string): { ok: true; participants: Array<{ id: string; ratings: Array<number | null> }> } | { ok: false; error: string } {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ok: false, error: "Paste at least one participant row with 10 ratings (1 to 5)." };
  }

  const participants: Array<{ id: string; ratings: Array<number | null> }> = [];
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const parts = line.split(/[\t,;]+|\s+/).map((s) => s.trim()).filter(Boolean);

    // Skip obvious CSV header row like "Participant,Q1,Q2..." or "Q1 Q2 Q3..."
    const numericCount = parts.filter((p) => /^[1-5](?:\.0+)?$/.test(p)).length;
    if (idx === 0 && numericCount < 5) {
      continue;
    }

    let id = `P${participants.length + 1}`;
    let ratingTokens = parts;
    if (parts.length === 11 && !/^[1-5](?:\.0+)?$/.test(parts[0])) {
      id = parts[0];
      ratingTokens = parts.slice(1);
    }

    if (ratingTokens.length !== 10) {
      return {
        ok: false,
        error: `Line ${idx + 1} ("${line.slice(0, 42)}") has ${ratingTokens.length} values; expected 10 ratings (1–5) or [Label + 10 ratings].`
      };
    }

    const parsedRatings: Array<number | null> = [];
    for (let j = 0; j < 10; j++) {
      const tok = ratingTokens[j].toLowerCase();
      if (tok === "" || tok === "-" || tok === "na" || tok === "n/a") {
        parsedRatings.push(null);
      } else {
        const num = Number(tok);
        if (!Number.isFinite(num) || num < 1 || num > 5) {
          return {
            ok: false,
            error: `Line ${idx + 1}, Q${j + 1}: "${ratingTokens[j]}" is out of range (must be 1 to 5, or NA).`
          };
        }
        parsedRatings.push(num);
      }
    }
    participants.push({ id, ratings: parsedRatings });
  }

  if (participants.length === 0) {
    return { ok: false, error: "No valid participant rows found after header." };
  }
  return { ok: true, participants };
}

export function calculateBatchSus(participants: ReadonlyArray<{ id: string; ratings: ReadonlyArray<number | null | undefined> }>): BatchSusSummary {
  if (participants.length === 0) {
    throw new Error("Batch SUS requires at least 1 participant.");
  }

  const rows: BatchParticipantRow[] = participants.map((p) => {
    const result = calculateSingleSus(p.ratings);
    const cleanRatings = p.ratings.map((r) => (r === null || r === undefined || Number.isNaN(r) ? 3 : r));
    return { id: p.id, ratings: cleanRatings, result };
  });

  const n = rows.length;
  const scores = rows.map((r) => r.result.score);
  const sorted = [...scores].sort((a, b) => a - b);
  const mean = scores.reduce((a, b) => a + b, 0) / n;
  const median = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const variance = n > 1 ? scores.reduce((acc, s) => acc + (s - mean) ** 2, 0) / (n - 1) : 0;
  const sd = Math.sqrt(variance);
  const se = n > 1 ? sd / Math.sqrt(n) : 0;
  const margin = n > 1 ? tCritical95(n - 1) * se : 0;

  const usabilityMean = rows.reduce((a, r) => a + r.result.usabilitySubscore, 0) / n;
  const learnabilityMean = rows.reduce((a, r) => a + r.result.learnabilitySubscore, 0) / n;

  const itemMeans: number[] = [];
  const itemContribMeans: number[] = [];
  for (let i = 0; i < 10; i++) {
    itemMeans.push(Number((rows.reduce((a, r) => a + r.ratings[i], 0) / n).toFixed(2)));
    itemContribMeans.push(Number((rows.reduce((a, r) => a + r.result.contributions[i], 0) / n).toFixed(2)));
  }

  const meanRounded = Number(mean.toFixed(2));
  return {
    count: n,
    mean: meanRounded,
    median: Number(median.toFixed(2)),
    sd: Number(sd.toFixed(2)),
    se: Number(se.toFixed(2)),
    ci95Low: Number(Math.max(0, mean - margin).toFixed(2)),
    ci95High: Number(Math.min(100, mean + margin).toFixed(2)),
    min: sorted[0],
    max: sorted[n - 1],
    usabilityMean: Number(usabilityMean.toFixed(2)),
    learnabilityMean: Number(learnabilityMean.toFixed(2)),
    itemMeans,
    itemContribMeans,
    grade: getCurvedGrade(meanRounded),
    adjective: getBangorAdjective(meanRounded),
    acceptability: getAcceptability(meanRounded),
    rows
  };
}

// --- Exact Student-t two-tailed p-value via Lanczos log-gamma & Lentz incomplete beta ---
function logGamma(z: number): number {
  const g = 7;
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
    1.5056327351493116e-7
  ];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  const z1 = z - 1;
  let x = c[0];
  for (let i = 1; i < g + 2; i++) x += c[i] / (z1 + i);
  const t = z1 + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z1 + 0.5) * Math.log(t) - t + Math.log(x);
}

function betacf(a: number, b: number, x: number): number {
  const MAXIT = 200;
  const EPS = 3e-7;
  const FPMIN = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

function regIncompleteBeta(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

export type AbComparisonResult = {
  delta: number;
  tStat: number | null;
  df: number | null;
  pValue: number | null;
  significantAt05: boolean;
  interpretation: string;
};

/** Welch's two-sample two-tailed t-test comparing Baseline Study A vs Redesign Study B. */
export function compareSusStudies(a: BatchSusSummary, b: BatchSusSummary): AbComparisonResult {
  const delta = Number((b.mean - a.mean).toFixed(2));
  if (a.count < 2 || b.count < 2) {
    return {
      delta,
      tStat: null,
      df: null,
      pValue: null,
      significantAt05: false,
      interpretation: "Enter at least 2 participants in both Study A and Study B to run Welch's t-test."
    };
  }

  const varA = a.sd * a.sd;
  const varB = b.sd * b.sd;
  const seSqA = varA / a.count;
  const seSqB = varB / b.count;
  const seDiff = Math.sqrt(seSqA + seSqB);

  if (seDiff === 0) {
    const pZero = delta === 0 ? 1 : 0;
    return {
      delta,
      tStat: delta === 0 ? 0 : Infinity,
      df: a.count + b.count - 2,
      pValue: pZero,
      significantAt05: delta !== 0,
      interpretation:
        delta === 0
          ? "Both studies have identical scores with zero variance (no difference)."
          : "Both studies have zero within-group variance with different means."
    };
  }

  const tStat = (b.mean - a.mean) / seDiff;
  const num = (seSqA + seSqB) ** 2;
  const den = (seSqA ** 2) / (a.count - 1) + (seSqB ** 2) / (b.count - 1);
  const df = num / den;
  const x = df / (df + tStat * tStat);
  const pValue = regIncompleteBeta(df / 2, 0.5, x);
  const significant = pValue < 0.05;

  const direction = delta > 0 ? "higher" : delta < 0 ? "lower" : "equal";
  const pLabel = pValue < 0.001 ? "p < 0.001" : `p = ${pValue.toFixed(4)} < 0.05`;
  const interpretation = significant
    ? `Statistically significant (${pLabel}): Study B scored ${Math.abs(delta)} points ${direction} than Study A.`
    : `Not statistically significant at α = 0.05 (p = ${pValue.toFixed(4)}): the ${Math.abs(delta)}-point difference may be due to sampling noise; increase sample size N to verify.`;

  return {
    delta,
    tStat: Number(tStat.toFixed(3)),
    df: Number(df.toFixed(1)),
    pValue: Number(pValue.toFixed(4)),
    significantAt05: significant,
    interpretation
  };
}
