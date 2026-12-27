# Trade Signals

**Customer feedback → supported insights → a clearer quote.**

Two bilingual tools for independent trade businesses, built by [Raman Chakraborty](https://github.com/ramanschakra). This project explores useful, AI-assisted first interactions for small businesses without tying the experience to a particular software vendor.

- **Customer Radar:** turns a bounded review sample into praise, complaints, and practical actions, with clickable evidence IDs.
- **Quote Builder:** drafts service groups and line items, then exports a Word-compatible `.doc` or opens the browser's print-to-PDF flow.

The tools include **clearly labelled fictional examples** and require no login or email address. Live analysis is separately configurable; check the search form or `/api/radar` for the deployment’s current mode. Enabled live searches call Google Places and the configured AI provider and can incur charges.

## Try it

**[Open the live demo](https://trade-signals-seven.vercel.app/)** · [Customer Radar](https://trade-signals-seven.vercel.app/radar/) · [Quote Builder](https://trade-signals-seven.vercel.app/vorlage/)

The project hub links to both tools. On each tool, select **Open example** to explore the full result without signing up. Customer Radar's evidence links open the source texts. Quote Builder's example can be exported; prices and quantities are deliberately left blank.

## Run locally

Requirements: Node.js 22 or newer. No runtime packages or frontend build step.

```sh
git clone https://github.com/ramanschakra/trade-signals.git
cd trade-signals
npm run dev
```

Open `http://127.0.0.1:4173/`. Examples work without any environment file. Run `npm test` for provider-mocked checks.

## Why these two tools?

A trade business owner rarely starts by asking for another software subscription. They may first want to understand customer expectations or prepare a quote. These tools explore how a focused useful result can lead to a relevant next task. The portfolio version connects the tools to each other; it does not advertise an external vendor.

This is an implementation and product-design exploration. It is not evidence of product-market fit, customer acquisition, revenue impact, or production adoption.

## Architecture

| Layer | Implementation |
| --- | --- |
| Interface | HTML, CSS and browser JavaScript; authored English/German copy |
| Review analysis | Claim proposal and full-source audit calls; shared schema and exact-excerpt checks; constrained summaries |
| Review retrieval | Optional Google Places API (New), up to 12 businesses and 5 relevance-selected reviews each |
| Quote generation | Structured JSON generation; prices/quantities left to the user; fixed general note blocks |
| Exports | Client-side Word-compatible HTML `.doc`; browser print-to-PDF |
| Hosting | Vercel static assets and Node.js serverless functions |
| Persistence | No database, email collection, newsletter, or stored report history |
| Public examples | Authored, fictional fixtures; no model or Places request |

Review author/business names are removed from the AI prompt, while source attribution is retained in live reports. The live path validates source references and exact excerpts, rejects incomplete audits, and recomputes theme counts from accepted evidence. Evidence links show which texts support a claim; they do not prove that the reviewer is correct.

## Optional live mode

Copy `.env.example` to `.env.local` for local use. Keep it out of Git. The server requires **`ENABLE_LIVE_AI=true`**, as well as credentials; setting a provider key alone does not enable paid requests.

| Variable | Purpose |
| --- | --- |
| `ENABLE_LIVE_AI` | Explicit opt-in; defaults to disabled |
| `ENABLE_LIVE_QUOTES` | Set `false` to keep paid quote generation off while enabling Customer Radar |
| `OPENAI_API_KEY` | Server-side AI key; preferred provider |
| `OPENAI_MODEL` | Model available in your account |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Optional alternative provider |
| `GOOGLE_PLACES_API_KEY` | Needed for automatic local review retrieval |
| `ANALYTICS_ENABLED` | Optional allowlisted event names in server logs; off by default |

Live generation is off by default. Credentials and the live flag must be configured for a production deployment. Self-hosted live mode can incur provider charges. The review endpoint has an instance-local request backstop; it is not a distributed spending cap. Set provider quotas and hosting controls before enabling a public live deployment.

Live Customer Radar requires an AI provider and Places key from the UI; its API also supports a supplied anonymized review sample. Quote Builder requires only an AI provider. Live output depends on the configured provider and model; tests use mocked responses.

## Deploy your own

Import the repository into Vercel using framework preset **Other**, repository root, and no build/install command. Keep the output directory unset so `/api` functions are included. Deploy with no keys for the portfolio example experience, or configure the server-side variables above for opt-in live use. Local CLI alternative: `vercel --prod` from this directory.

## Scope and limitations

- The tools focus on trade/service businesses, with German trade categories and Germany-specific quote fields; English is an interface option, not international tax support.
- The example reports and quote are fictional fixed fixtures. They do not use the submitted trade/location as if a search had occurred.
- Live Places samples are small and relevance-selected, not representative market research. Google-derived review exports are disabled.
- Quote outputs are drafts. Word export is HTML in a `.doc` container, not native `.docx`; PDF uses the browser print dialog.
- Quote notes and tax fields are general draft text, not legal/tax advice or a claim of current compliance. Review and adapt them before use.
- There is no email delivery, contact capture, or active newsletter workflow.
- Google data use, provider terms, operator information and privacy details require deployment-specific review before using live mode as a public business service.

## Project structure

```text
index.html, home.css    Portfolio hub and independent visual identity
radar/                  Review UI, bilingual copy, fictional review fixtures
vorlage/                Quote UI and bilingual fictional quote fixture
api/                    Opt-in live generation/retrieval and optional event handler
lib/                    Review parser, evidence validation and provider adapters
tests/                  Provider-mocked behavior and decision-rule checks
evaluation/             Authored semantic-label cases, scorer and human rubric
docs/                   User-testing protocol
dev.mjs                 Minimal local server
```

## Development decisions

The original implementation started as an application exercise. This independent edition keeps the useful workflows, replaces company-specific branding and promotions, removes unused lead capture, and makes examples the reliable public entry point. The original workspace is kept separate.

## Review-to-action edition

Customer Radar is now the primary workflow: inspect the sample → examine a proposed finding and its limits → choose one investigation or reversible experiment → download a plan with a baseline and review point. Quote Builder appears inside the selected plan only when complaint evidence concerns quote clarity; its local included/excluded scope fields support that task.

Eight fictional practice scenarios expose sparse data, business concentration, contrasting experiences, old reviews, positive-only feedback, duplicates and missing metadata. Business and source filters recalculate counts and guardrails. They do not rerun AI; filtered views hide the full-sample narrative. “Own business” is a user-selected perspective, not verified ownership.

Screening uses explicit design rules: at least five distinct retained reviews and two supporting references for an action; other-business signals need two identified businesses to reach “small experiment.” Contrasting, old or untraceable supporting evidence prompts investigation. These thresholds are heuristics, not statistical confidence or semantic truth verification. The live server also normalizes duplicates and returns screening flags. Natural-language meaning still requires review.

- [AI evaluation kit](evaluation/README.md): eight authored semantic-label cases, a candidate-output scorer, an opt-in live runner, and a human review rubric. No live model was evaluated for this release.
- [User-testing protocol](docs/USER_TESTING.md): recruitment profile, tasks, note template and preliminary iteration criteria. No user interviews or acquisition results are claimed.
- Optional engagement events focus on evidence inspection and action selection. Analytics remains off publicly; aggregate counts without identifiers cannot establish unique-user conversion.

## Validation changes (contract v2)

The optional live path now proposes bounded atomic claims with exact review excerpts, then makes a separate full-source audit call. The audit classifies every retained review for every proposed claim; it does not receive the proposer's selected references. Unsupported/uncertain claims and excerpt mismatches are withheld; incomplete audit coverage rejects the response. Accepted findings, summaries and action categories use constrained templates, so unreviewed model summaries and promises are never displayed. Legacy fixture normalization is not used as the live acceptance gate.

This is an AI evidence review, not independent human verification. Both calls use the configured model by default and can share semantic mistakes. Exact excerpts establish traceability, not truth. Broader live benchmarking and human review have not been performed.

Screening now also prevents filtering out known opposing sources from upgrading a decision. A competitor sample dominated by one business prompts investigation. Experiments require at least two supporting reviews within 365 days and fewer than half of supporting reviews older than that; these remain conservative design choices, not statistical guarantees. Unreviewed live-style reports cannot qualify for experiments.

Quote generation validates a shared strict contract (3–4 groups, 8–14 total items, bounded fields and allowed units), rejects extra price/quantity fields and common currency/legal/guarantee assertions, and attempts at most one repair after an invalid structure. The frontend keeps the current preview on malformed responses. Quote requests have input bounds, same-origin checks, an instance-local rate backstop and provider timeouts. Structural validation does not establish that a quote is complete, legally suitable, or factually correct for a specific job.

See the [evaluation guide](evaluation/README.md) for reproducible authored reference checks, two-stage live runs and the human-review rubric. The public deployment remains example-only with live generation disabled.

## Geographic scope

Live Places retrieval now accepts one five-digit German postcode rather than an ambiguous city name. Google text search is candidate discovery, not a geographic boundary: each candidate must have exactly one structured postal-code component matching an explicitly allowed postcode and a country component of `DE`. Out-of-area and unverifiable addresses are excluded, with counts disclosed. A formatted-address string or relevance ranking is never sufficient. This can omit service-area businesses with hidden addresses and is not an exhaustive directory.

There is no automatic radius expansion or fallback search. Below five distinct eligible reviews, the available sources are returned without an AI call or recommendations. The user may then enter and confirm at most two additional postcodes. They are explicitly selected areas, not automatically verified neighbours. Every search remains bounded to 12 business details and 60 retrieved reviews across all selected postcodes; the original sample is retained during expansion and only remaining capacity is used for added postcodes. Small samples and API failures never trigger a wider query.

Reports and plan exports disclose the original postcode, allowed postcodes, expansion state, per-postcode retrieved counts and exclusions. Source rows retain business postcode/address information. The user can return to the original postcode with a new strict search; filtering sources is separate from changing the search area. Supplied review samples have unverified geography. Postcodes describe business addresses, not reviewer residence or work locations. The public fictional expanded-area scenario demonstrates the disclosure and return flow without paid calls.

Regression tests cover cross-postcode and foreign results, missing structured addresses, leading-zero postcodes, explicit expansion consent, bounded requests and sparse responses that never invoke AI. Live Google retrieval remains disabled in the public deployment; provider behaviour has not been validated with paid production calls for this change.

## State and deadline fixes

Language switching preserves report filters, selected actions and the cleared original-area example. Quote edits update the preview immediately; preview and downloads share the same fixed-note rules and current customer/small-business settings.

Expanded live requests require the original sample token returned by the first search. The signed, purpose-bound token expires after 15 minutes, uses the configured Places key for authentication through Node HMAC, and is held by the browser only. It retains the original reviews verbatim; original businesses are not re-queried. Expired, altered, wrong-trade or wrong-postcode tokens require a fresh strict search. No database or report history is introduced. Results still total at most 12 businesses and 60 retrieved reviews, so expansion cannot add businesses when that capacity is full. Added-area discovery may return duplicates or no eligible results. Reports disclose the original retrieval time separately.

A shared 110-second budget cancels Places and model requests for each analysis before the 120-second hosting limit. Quote requests share a 90-second budget across generation and repair. Regression coverage includes actual quote input handlers and the Word formatter, language remounts, original sample retention, token expiry and cancellation. Public live generation stays disabled.

## Enabling live Customer Radar

Configure `OPENAI_API_KEY` (or an existing supported provider key), `OPENAI_MODEL`, and `GOOGLE_PLACES_API_KEY` as server-side production variables. Set `ENABLE_LIVE_AI=true` and `ENABLE_LIVE_QUOTES=false` for review analysis only, then deploy. GET `/api/radar` exposes configuration readiness, not proof of working credentials; verify an actual search after deployment. An enabled search form is expanded and explicitly labelled live. Fictional reports remain separately labelled and are never substituted when live analysis fails.

Each initial search is bounded to 12 business-detail calls, up to 60 returned reviews and at most two model calls. The request limiter is instance-local and is not an account-wide spending cap. Provider quotas and billing controls are separate. A real request must verify key access, Google billing/API activation, model compatibility, source attribution and the semantic result. Enabling configuration does not establish model accuracy or customer usefulness. No successful live verification is claimed until that request completes.

## Live output formatting

OpenAI requests use strict JSON Schema output derived from the runtime contracts. Claim references are restricted to the supplied source IDs; audit responses have the required claim and review-row counts, with short excerpts to limit output size. Runtime checks still reject duplicate/missing source assignments, mismatched excerpts and unsupported claims. Truncation, refusal, unreadable JSON and schema failures have separate error codes; server diagnostics record only the pipeline stage and schema path, without provider output or review text. These changes do not replace semantic validation or establish model accuracy.
