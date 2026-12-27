# Review interpretation evaluation — contract v2

This kit exercises the same claim proposal → full-source AI audit → accepted findings pipeline as the application. It separates checks of software contracts from evidence about model quality.

## Offline checks

```sh
npm test
npm run evaluate
node evaluation/run.mjs --input evaluation/reference-pairs.json
```

- The test suite reproduces reversed meanings, invented excerpts, missing audit coverage, hidden opposing evidence, stale support and malformed quote data.
- `npm run evaluate` rejects a deliberately wrong legacy candidate. This is a rubric demonstration, not a live accuracy result.
- `reference-pairs.json` contains **authored candidate/audit pairs constructed from authored gold labels**. They let anyone test the complete scorer without credentials. A perfect result on these reference fixtures does not establish model accuracy or independent agreement.

## Shared contracts and real candidate outputs

`lib/contracts.js` defines the versioned schemas used in generation prompts, runtime validation and evaluation. The model proposes claims, not action objects. The runtime derives typed actions from accepted negative findings; this removes the previous action-topic mismatch.

Save candidate/audit pairs keyed by case ID:

```json
{
  "clear-quote-friction": {
    "candidate": {"schemaVersion":"2","claims":[]},
    "audit": {"schemaVersion":"2","claims":[]}
  }
}
```

The empty pair above illustrates the shape, not a correct answer to that case. Use the complete schemas or reference fixtures for the claim and review-row fields.

```sh
npm run evaluate -- --input /absolute/path/candidates.json
```

Every audit must classify every retained review exactly once for each proposed claim. The audit prompt deliberately omits the proposer's selected evidence. Supporting and opposing passages must be exact source substrings. Unknown source IDs, invented excerpts, contradictory verdicts, schema errors and incomplete coverage fail closed or withhold the affected claim.

The scorer checks complaint source/topic precision and recall, opposing evidence coverage, known positive source labels, inappropriate actions, and the constrained summary/finding text contract. A fabricated summary fails even when valid source IDs are used. Missing cases and pipeline errors count as failures. It does not evaluate arbitrary natural-language entailment or reviewer truthfulness.

## Optional live run

Live evaluation uses the application adapter and may make **two paid calls per case**. It is off by default. Configure a provider key in the process environment and `ENABLE_EVALUATION_LIVE=true` before running:

```sh
npm run evaluate -- --live
```

The runner does not load application `.env.local` automatically. It preserves proposal responses, audit responses and derived reports in its JSON output for manual review. Evaluation failures do not enable public live mode. `releaseReady` remains false even when all automated checks pass.

## Human review is still required

The proposal and audit use separate calls to the same configured model by default. They can share mistakes; this is not independent human validation or proof of semantic correctness. Review the raw artifacts, including claims the pipeline rejected.

Have two reviewers independently mark **pass / revise / fail**, record source IDs and reasons, then reconcile disagreements:

| Criterion | Question |
| --- | --- |
| Meaning | Do the cited passages support the whole claim, including negation and qualifications? |
| Opposing evidence | Did the full-source audit find relevant opposite experiences? |
| Scope | Does the observation stay within the sample rather than making market-wide or causal claims? |
| Relevance | Does the next step fit the observed friction and the owner's actual process? |
| Abstention | Is withholding justified, rather than inventing a problem or suppressing all useful findings? |
| Truth and authenticity | Are source authenticity and factual truth distinguished from what a text says? |

The eight bilingual cases and their positive/negative source labels are authored, not independently annotated. Broader held-out cases, repeated live runs, human review and owner sessions remain necessary before making quality claims. No live-model performance or customer-validation results are claimed by this release.
