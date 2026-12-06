# Trade Signals

**Customer feedback → supported insights → a clearer quote.**

Two bilingual tools for independent trade businesses, built by [Raman Chakraborty](https://github.com/ramanschakra). This project explores useful, AI-assisted first interactions for small businesses without tying the experience to a particular software vendor.

- **Customer Radar:** turns a bounded review sample into praise, complaints, and practical actions, with clickable evidence IDs.
- **Quote Builder:** drafts service groups and line items, then exports a Word-compatible `.doc` or opens the browser's print-to-PDF flow.

The public portfolio version uses **clearly labelled fictional examples**, requires no login or email address, and makes no paid provider calls. Live AI and Google Places integrations are included for opt-in self-hosting.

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
| Review analysis | Server-side provider call; JSON validation; evidence-ID filtering and count recomputation |
| Review retrieval | Optional Google Places API (New), up to 12 businesses and 5 relevance-selected reviews each |
| Quote generation | Structured JSON generation; prices/quantities left to the user; fixed general note blocks |
| Exports | Client-side Word-compatible HTML `.doc`; browser print-to-PDF |
| Hosting | Vercel static assets and Node.js serverless functions |
| Persistence | No database, email collection, newsletter, or stored report history |
| Public examples | Authored, fictional fixtures; no model or Places request |

Review author/business names are removed from the AI prompt, while source attribution is retained in live reports. Invalid evidence IDs are discarded and theme counts are recomputed by the server. Evidence links show which texts support a claim; they do not prove that the reviewer is correct.

## Optional live mode

Copy `.env.example` to `.env.local` for local use. Keep it out of Git. The server requires **`ENABLE_LIVE_AI=true`**, as well as credentials; setting a provider key alone does not enable paid requests.

| Variable | Purpose |
| --- | --- |
| `ENABLE_LIVE_AI` | Explicit opt-in; defaults to disabled |
| `OPENAI_API_KEY` | Server-side AI key; preferred provider |
| `OPENAI_MODEL` | Model available in your account |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Optional alternative provider |
| `GOOGLE_PLACES_API_KEY` | Needed for automatic local review retrieval |
| `ANALYTICS_ENABLED` | Optional allowlisted event names in server logs; off by default |

The public demo has no provider credentials. Self-hosted live mode can incur provider charges. The review endpoint has an instance-local request backstop; it is not a distributed spending cap. Set provider quotas and hosting controls before enabling a public live deployment.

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
tests/                  Provider-mocked behavior and demo-mode checks
dev.mjs                 Minimal local server
```

## Development decisions

The original implementation started as an application exercise. This independent edition keeps the useful workflows, replaces company-specific branding and promotions, removes unused lead capture, and makes examples the reliable public entry point. The original workspace is kept separate.
