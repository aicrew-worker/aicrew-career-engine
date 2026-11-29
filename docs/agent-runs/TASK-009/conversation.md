# TASK-009 — Scheduled discovery building blocks

## Product → Development

Deliver reusable public-feed discovery and resume-evidence screening for a private scheduled service. The private service owns scheduling, personal profiles, history, notification routing, and mobile approvals so the user's computer can remain off. Public code must contain no real personal profile, live credentials, user-specific board list, or private operational logs.

Acceptance: dependency-free Workers/Node ES modules; only explicit official Ashby/Greenhouse/Lever feed configurations; bounded requests and response sizes; failures isolated per board; stable identities and truthful timestamp provenance; exact source resume excerpts; conservative region/legal/salary checks and explicit unknowns; no application submission; retain Python compatibility. Global result bounds must fairly include multiple employers and disclose truncation.

## Development → QA

Implemented `cloud/discovery.mjs`, `cloud/matching.mjs`, targeted tests in `tests/cloud/`, bilingual README updates, and `docs/cloud-discovery.md`. Contract returns `{jobs, errors}` and per-job `{eligible, score, score_label, reasons, evidence, unknowns, duplicate}`. Optional `country_codes` rejects explicit country conflicts; ambiguous two-letter region terms need explicit US context. Bounded `manual_review_notes` are retained as unknowns.

Validation: `node --test tests/cloud/*.test.mjs` — 32 passed; independent QA revalidation pending after larger-feed resource changes; `python3 -m unittest discover -s tests -v` — 13 passed. Official provider documentation verified; fixture-only tests avoid personal information and external writes. No Python behavior changes, credentials, scheduling deployment, Slack delivery, or application submission are included in this public change.

Known limits: employer-specific configured boards only; Lever global host only and 5-page budget; unknown posting dates for most Greenhouse/Lever jobs; compensation inference deliberately restricted; lexical screening is not qualification verification; global limits can omit relevant roles before matching and must be reported by the private service. Independent QA owns acceptance and its own regression fixtures.

## Independent QA → Operations

Code accepted for review on 2026-11-29. Independently ran `node --test tests/cloud/*.test.mjs cloud/tests/qa-regressions.test.mjs`: 40 passed (32 Development and 8 independently authored QA cases). Independently ran the existing Python suite: 13 passed. Added fictional fixtures only in `cloud/tests/qa-regressions.test.mjs`.

QA initially reproduced a region false positive: Canadian and Australian locations could satisfy ambiguous US state abbreviations. Development corrected country/region handling; independent regressions now pass. Verified exact seven-day timestamp boundary, missing salary/date disclosure, crossing salary ranges, URL/history deduplication, verbatim resume evidence, official-feed host guards, sanitized per-source failure, response size bounds, and the revised large-feed/fair-retention tests.

Acceptance is code-level only. No real resume, secret, Slack message, live deployment, or application submission was used by QA. Local synthetic screening of 500 jobs against 526 history entries consumed approximately 541–567 ms of CPU; this is not a Cloudflare runtime measurement and does not establish compatibility with a free CPU allowance. Scheduling must remain disabled until the chosen remote runtime budget and authenticated deployment are verified. Employer coverage, date uncertainty, truncated descriptions/results, and lexical rather than semantic qualification remain documented limitations.

## Development follow-up → QA

Real feed verification exposed the original response-size limit as too restrictive. Raised the bounded ceiling to 16 MB, serialized board retrieval, and retained at most the global job budget between boards. Descriptions are limited to 12,000 characters with explicit truncation metadata and a review warning. Added >4 MB fixture coverage, incremental fairness coverage, and exact company salary-floor exceptions. Do not claim free-tier deployment compatibility from ES-module compatibility: the full private workload needs CPU/memory validation.

## Operations draft → QA

Prepared `summary.md` from accepted implementation and test evidence. Added `.github/workflows/ci.yml`: branch pushes and PRs run Python 3.11 and Node 22 suites, read-only contents permission, no persisted checkout credentials, ten-minute timeout, and a job-summary rendering of the proposed PR body. No PR publication, comments, auto-merge, or deployment. Independent QA should verify this workflow before the parent publishes the branch.

QA also reviewed `.github/workflows/ci.yml`: the branch/PR workflow runs both Python and Node suites, uses read-only repository permissions and non-persistent checkout credentials, and displays the fixed Operations summary as job output. It performs no comments, merge, or deployment. Workflow configuration is accepted for review; a remote Actions result has not yet been observed.

## Independent QA — final operations documentation

Accepted the documentation-only update after checking both README languages and the hero SVG labels. Current capability tables distinguish local v0.1, the separate private v0.2 pilot, and future writing/submission/follow-up work. Approval semantics are explicitly different between v0.1 reviewed materials and v0.2 permission to prepare. Scheduler wording reflects daily run records, leases, deduplication, delivery state, and explicit recovery rather than unimplemented general work queues.

The public engine remains described as a library without hosted accounts or personal data. The private pilot's deployment and enabled schedule are attributed to Operations evidence; actual phone push receipt and real-device approval remain unverified, and no application submission is claimed. This review changed no runtime code and required no repeat runtime test run. No private deployment addresses or personal runtime data were introduced in the reviewed documentation.
