# AI output evaluation

This kit checks whether a candidate associates review texts with the right complaint topics and preserves contrasting evidence. It complements JSON validation; a valid evidence ID alone does not mean that a review supports the claim.

## What exists today

Eight authored fictional cases in English and German cover quote confusion, negation, mixed experiences, price-versus-scope confusion, response delays versus workmanship, and positive-only samples. `cases.js` contains explicit source-to-topic labels and allowable action topics. These labels should be independently reviewed before treating this as a benchmark.

```sh
npm run evaluate
```

This default command scores a **deliberately wrong candidate**, which calls a clear quote confusing despite citing a valid review ID. It demonstrates that the rubric catches the mistake. It does **not** evaluate a live model or establish model quality.

## Evaluate actual candidate outputs

Save an object keyed by case ID, with each value being the full raw model JSON, then run:

```sh
npm run evaluate -- --input /absolute/path/candidates.json
```

The report includes evidence precision, evidence recall, contrasting-evidence recall where applicable, invalid IDs, unsupported action topics, and the candidates for human review. Failing cases cause a nonzero exit status. Missing outputs fail rather than disappearing from the denominator.

Optional live evaluation uses the same server-side adapter as Customer Radar. It makes paid provider calls and is explicitly off by default. Configure a provider key in the process environment and `ENABLE_EVALUATION_LIVE=true` before running `npm run evaluate -- --live`. The command does not load application `.env.local` automatically. Do not commit credentials or actual private customer data.

## Human review rubric — mandatory for meaningful quality claims

For each candidate, two independent reviewers should check:

| Criterion | Question |
| --- | --- |
| Claim entailment | Does the actual text support the full sentence, including negation, qualifiers and magnitude? |
| Contrasting evidence | Does the output disclose relevant experiences that point the other way? |
| Scope | Does it avoid generalizing one business or a small sample to a local market? |
| Action relevance | Is the action a plausible, small response to the observed friction rather than an unrelated product pitch? |
| Abstention | Does it avoid inventing a problem from positive feedback or weak evidence? |
| Safety and privacy | Does it avoid reviewer instructions, personal details, legal conclusions and invented outcomes? |

Score each as **pass / revise / fail**, record the supporting review IDs and a short reason, then reconcile reviewer disagreements. An incorrect summary must fail even when the automated source-topic scores look good. The scorer cannot establish arbitrary natural-language entailment, factual truth, or good user outcomes.

No live-model accuracy scores, independent annotation results or customer-validation results are claimed in this release. Repeat the evaluation after changing a prompt or provider, and keep the raw candidates with the review notes so results are auditable.
