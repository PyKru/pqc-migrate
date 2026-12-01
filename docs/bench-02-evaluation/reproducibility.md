# BENCH-02 Reproducibility

## 1. Environment freeze

Recorded in `environment.json` before evaluation:

| Field | Value |
|---|---|
| Assignment | CRI-BENCH-02 |
| Baseline commit | `944612e66ba69ae9fc86ec8150266f7699b35a7b` |
| Working tree at record | `f6ead7f9eeb987ee41a7cac62ece67ce9db4dfea` (docs/fixes may advance tip; product baseline pinned) |
| Schema | `cri-srm-1.6.0` |
| ENG-16 verdict context | VERIFIED_WITH_LIMITATIONS |
| Baseline tests at lineage | CRI 97/97; CVR 144/144 |
| Runtime | Node v22.23.4 / npm 10.9.9 |
| OS | Linux 6.12.113+ x86_64 |
| Worktree | `/tmp/cri-bench02-944612e` |
| Product code changed | **false** |

## 2. Artifact hashes (corpus freeze)

Primary hashes (must match `case-results.json` / `metrics.json`):

| Artifact | SHA-256 |
|---|---|
| `corpus/cases.json` | `0cf7bfe64e68322a3ab5aa5b8d398e633d19e1fab82916c833ce074ba0e2371d` |
| `corpus/gold-labels.json` | `a37b12ae0ec3e5b7ab8da2081c735c805efe263a745b1878aa7e1a80ab61432c` |

Full file manifest: `corpus/SHA256SUMS.json` (updated to include report hashes at publication).

## 3. Reproduce evaluation

```bash
# Detached baseline worktree (do not evaluate against newer product commits)
git worktree add /tmp/cri-bench02-944612e 944612e66ba69ae9fc86ec8150266f7699b35a7b

# From repository root containing docs/bench-02-evaluation harness
export CRI_BENCH02_BASELINE=/tmp/cri-bench02-944612e
npx tsx docs/bench-02-evaluation/harness/generate-and-evaluate.ts

# Verify hashes
node -e "const c=require('crypto'),fs=require('fs');
 const h=f=>c.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
 console.log(h('docs/bench-02-evaluation/corpus/cases.json'));
 console.log(h('docs/bench-02-evaluation/corpus/gold-labels.json'));"
```

**Note:** Re-running the generator regenerates gold timestamps inside labeler records, which **changes** `gold-labels.json` SHA. For bit-identical gold, use the frozen files in this directory rather than regenerating. Evaluation results are tied to the frozen hashes recorded in `case-results.json`.

Optional: after a frozen-corpus eval-only path is added, prefer loading existing `cases.json`/`gold-labels.json` without rewrite. v1.0.0 harness regenerates; treat published JSON as authoritative.

## 4. Traceability

- Every score in `metrics.json` aggregates rows in `case-results.json`.
- Every `caseId` maps to one case + one gold label + one result row.
- Ablations in `metrics.json` are offline comparators on the same gold; not alternate binaries.
- Adversarial input classes covered: duplicate-like asymptotic variants, reordered category construction, missing metadata, contradictions, mutations, integrity tamper.

## 5. Separation guarantees

| Layer | File | Independent of platform output? |
|---|---|---|
| Cases | `corpus/cases.json` | Yes |
| Gold | `corpus/gold-labels.json` | Yes (pre-eval) |
| Raw/normalized results | `case-results.json` | No (is the run) |
| Metrics | `metrics.json` | Derived from results + offline ablations |

No result is labeled “independently verified” merely because the platform emitted it. Confirmed gold requires elevated independent epistemic mode in the **scenario design**, not platform self-description.

## 6. Adversarial validation checklist

| Stress | Covered? |
|---|---|
| Duplicate / near-duplicate theory variants | Yes (pad cases) |
| Category reorder independence | Cases identified by stable IDs; metrics regroup by category |
| Missing metadata | Yes (`MISSING` PS) |
| Contradictory evidence | Yes |
| Mutated inputs | Yes (decision / presentation / OOB) |
| Integrity tamper | Yes |
| Headline / secondary overstatement | Yes |

## 7. Authorization boundary compliance

- Benchmark fixtures, harness, and docs only under `docs/bench-02-evaluation/`
- No production product-code modifications for this assignment
- No changes to historical assurance verdicts or CRI-00 holds
- Stop: do not begin BENCH-03 / BENCH-04 without explicit authorization
