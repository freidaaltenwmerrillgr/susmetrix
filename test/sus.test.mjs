import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  SUS_ITEMS,
  calculateBatchSus,
  calculateSingleSus,
  compareSusStudies,
  getBangorAdjective,
  getCurvedGrade,
  parseBatchText,
  tCritical95
} from "../dist/esm/index.js";

const require = createRequire(import.meta.url);
const cjs = require("../dist/cjs/index.cjs");

// 1. John Brooke (1996) exact boundary cases
assert.equal(SUS_ITEMS.length, 10);
assert.equal(calculateSingleSus([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]).score, 100);
assert.equal(calculateSingleSus([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]).score, 0);
assert.equal(calculateSingleSus([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]).score, 50);
assert.equal(calculateSingleSus([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]).score, 50);
assert.equal(calculateSingleSus([5, 5, 5, 5, 5, 5, 5, 5, 5, 5]).score, 50);

// 2. Mixed real score + Usability/Learnability identity
const sample = calculateSingleSus([4, 2, 5, 1, 4, 2, 4, 2, 5, 2]);
assert.equal(sample.score, 82.5);
assert.equal(sample.learnabilitySubscore, 87.5);
assert.equal(sample.usabilitySubscore, 81.25);
assert.equal(Number((0.8 * sample.usabilitySubscore + 0.2 * sample.learnabilitySubscore).toFixed(2)), sample.score);
assert.equal(sample.grade.grade, "A");
assert.equal(sample.adjective, "Excellent");
assert.equal(sample.acceptability, "Acceptable");

// 3. Missing item imputation (midpoint 3)
const imputed = calculateSingleSus([5, 1, 5, 1, null, 1, 5, 1, 5, 1]);
assert.equal(imputed.imputedCount, 1);
assert.equal(imputed.score, 95);

// 4. Sauro-Lewis (2018) CGS & Bangor (2009) boundaries
assert.equal(getCurvedGrade(84.1).grade, "A+");
assert.equal(getCurvedGrade(68.0).grade, "C");
assert.equal(getCurvedGrade(51.6).grade, "F");
assert.equal(getBangorAdjective(90), "Best Imaginable");
assert.equal(getBangorAdjective(72), "Excellent");
assert.equal(getBangorAdjective(68), "Good");

// 5. Batch parser & exact Student-t 95% CI
const parsed = parseBatchText(
  "Participant,Q1,Q2,Q3,Q4,Q5,Q6,Q7,Q8,Q9,Q10\nP1,4,2,4,2,4,2,4,2,4,2\nP2,5,1,5,1,5,1,5,1,5,1\nP3,3,3,3,3,3,3,3,3,3,3"
);
assert.equal(parsed.ok, true);
if (parsed.ok) {
  const batch = calculateBatchSus(parsed.participants);
  assert.equal(batch.count, 3);
  assert.equal(batch.mean, 75);
  assert.equal(batch.median, 75);
  assert.equal(batch.sd, 25);
  assert.ok(Math.abs(tCritical95(4) - 2.7764) < 0.001);
}

// 6. Welch's two-sample t-test
const studyA = calculateBatchSus([
  { id: "A1", ratings: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3] },
  { id: "A2", ratings: [3, 4, 3, 3, 3, 3, 3, 3, 3, 3] },
  { id: "A3", ratings: [3, 3, 4, 3, 3, 3, 3, 3, 3, 3] },
  { id: "A4", ratings: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3] }
]);
const studyB = calculateBatchSus([
  { id: "B1", ratings: [5, 1, 5, 1, 5, 1, 5, 1, 4, 2] },
  { id: "B2", ratings: [4, 2, 5, 1, 4, 2, 5, 1, 4, 2] },
  { id: "B3", ratings: [5, 2, 4, 1, 5, 2, 4, 1, 5, 2] },
  { id: "B4", ratings: [4, 1, 5, 1, 5, 2, 5, 2, 4, 1] }
]);
const cmp = compareSusStudies(studyA, studyB);
assert.equal(cmp.significantAt05, true);
assert.ok(cmp.delta > 35);
assert.ok(cmp.pValue !== null && cmp.pValue < 0.001);

// 7. CommonJS parity check
assert.equal(cjs.calculateSingleSus([4, 2, 5, 1, 4, 2, 4, 2, 5, 2]).score, 82.5);
assert.equal(cjs.getCurvedGrade(68.0).grade, "C");

console.log("[PASS] All 7 ESM + CJS susmetrix package tests passed.");
