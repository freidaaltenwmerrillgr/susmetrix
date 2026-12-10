# susmetrix

Zero-dependency TypeScript library for scoring System Usability Scale (SUS) surveys in Node.js and browser applications.

Try the interactive browser calculator (single participant, CSV batch paste, and A/B redesign comparison) at [susmetrix.com](https://susmetrix.com/).

## Features

- Exact John Brooke (1996) SUS scoring formula with neutral midpoint (`3`) imputation for unanswered items
- Sauro and Lewis (2018) Curved Grading Scale (`A+` through `F`) and percentile bands
- Bangor, Kortum, and Miller (2008, 2009) adjective ratings and acceptability ranges
- Lewis and Sauro (2009) Usability (8 items) and Learnability (items 4 and 10) subscores
- Batch CSV, TSV, and space-delimited response parser with exact two-tailed Student-t 95% confidence intervals
- Welch's unequal-variance two-sample t-test with Welch-Satterthwaite degrees of freedom for A/B UX comparisons
- Zero runtime dependencies with TypeScript definitions and ESM + CommonJS exports

## Install

```bash
npm install susmetrix
```

## Quick start

### Score a single participant

```ts
import { calculateSingleSus } from "susmetrix";

const result = calculateSingleSus([4, 2, 5, 1, 4, 2, 4, 2, 5, 2]);

console.log(result.score);                // 82.5
console.log(result.grade.grade);          // "A"
console.log(result.grade.percentileLabel);// "90-95th"
console.log(result.adjective);            // "Excellent"
console.log(result.acceptability);        // "Acceptable"
console.log(result.usabilitySubscore);    // 81.25
console.log(result.learnabilitySubscore); // 87.5
```

### Parse and score a batch study

```ts
import { calculateBatchSus, parseBatchText } from "susmetrix";

const raw = `Participant,Q1,Q2,Q3,Q4,Q5,Q6,Q7,Q8,Q9,Q10
P1,4,2,5,1,4,2,5,2,4,1
P2,4,2,4,2,4,2,4,2,4,2
P3,5,1,5,1,4,2,5,1,5,1`;

const parsed = parseBatchText(raw);
if (parsed.ok) {
  const summary = calculateBatchSus(parsed.participants);
  console.log(summary.mean, summary.ci95Low, summary.ci95High, summary.grade.grade);
}
```

### Compare two studies with Welch's t-test

```ts
import { calculateBatchSus, compareSusStudies } from "susmetrix";

const baseline = calculateBatchSus([
  { id: "A1", ratings: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3] },
  { id: "A2", ratings: [3, 4, 3, 3, 3, 3, 3, 3, 3, 3] },
  { id: "A3", ratings: [3, 3, 4, 3, 3, 3, 3, 3, 3, 3] }
]);

const redesign = calculateBatchSus([
  { id: "B1", ratings: [5, 1, 5, 1, 5, 1, 5, 1, 4, 2] },
  { id: "B2", ratings: [4, 2, 5, 1, 4, 2, 5, 1, 4, 2] },
  { id: "B3", ratings: [5, 2, 4, 1, 5, 2, 4, 1, 5, 2] }
]);

const diff = compareSusStudies(baseline, redesign);
console.log(diff.delta, diff.tStat, diff.pValue, diff.significantAt05);
```

## Embed the calculator widget

Need a free interactive SUS calculator inside a UX blog post, university syllabus, or Notion page? Embed the standalone widget hosted at [susmetrix.com/embed/](https://susmetrix.com/embed/):

```html
<iframe src="https://susmetrix.com/embed/" title="SUS Score Calculator by SUSMetrix" width="100%" height="820" style="border:1px solid #e2e8f0;border-radius:12px;max-width:100%;" loading="lazy"></iframe>
<p style="font-size:12px;color:#526071;margin:6px 0 0;">Powered by <a href="https://susmetrix.com/" target="_blank" rel="noopener">SUSMetrix SUS Score Calculator</a></p>
```

## Primary references

1. Brooke, J. (1996). SUS: A "quick and dirty" usability scale. In *Usability Evaluation in Industry*, pp. 189-194.
2. Bangor, A., Kortum, P. T., & Miller, J. T. (2008). An empirical evaluation of the System Usability Scale. *International Journal of Human-Computer Interaction*, 24(6), 574-594.
3. Bangor, A., Kortum, P., & Miller, J. (2009). Determining what individual SUS scores mean: Adding an adjective rating scale. *Journal of Usability Studies*, 4(3), 114-123.
4. Lewis, J. R., & Sauro, J. (2009). The factor structure of the System Usability Scale. *Proceedings of HCD 2009*, LNCS 5619, pp. 94-103.
5. Sauro, J., & Lewis, J. R. (2018). *Quantifying the User Experience: Practical Statistics for User Research* (2nd ed.). Morgan Kaufmann.

## License

MIT
