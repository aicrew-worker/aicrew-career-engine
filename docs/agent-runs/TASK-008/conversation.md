# TASK-008 — Visual agent README

## Product → Development

Improve the Career Crew README presentation with a restrained navy/teal visual identity, original role icons, readable agent cards, and an illustrated target workflow. Keep English as the default and a full Korean alternate. Show the seven logical agent roles and the user's approval boundary, distinguish partial local functionality from planned server capabilities, and do not imply autonomous agents or submission are already running. Preserve all existing source mappings, architecture diagrams, commands, examples, attribution, and limitations. Dense implementation references may use native disclosure sections. Assets must be self-contained, accessible, and contain no personal or runtime data. Work on codex/task-008-visual-readme based on the bilingual documentation branch; do not merge or deploy. Acceptance includes content preservation, working language/asset links, valid safe SVGs, and visual review before publication.


## Development → QA

### Changes and scope

- Updated `README.md` and `README.ko.md` with localized hero illustrations, eight icon cards (seven planned agent roles plus human approval), and a four-stage illustrated target workflow that places approval before submission.
- Kept the current local-tool limitations visible. Cards distinguish partial implementations, planned functions, and current document review from future submission approval.
- Retained every original nonblank README line in its original order, including source mapping, architecture, setup commands, examples, licensing, and implementation limitations. Dense capability/role tables and both architecture diagrams use native disclosure sections.
- Added self-contained assets: `docs/assets/hero.en.svg`, `docs/assets/hero.ko.svg`, `docs/assets/workflow.en.svg`, `docs/assets/workflow.ko.svg`, and eight role icons under `docs/assets/icons/`. Total asset size is 17,733 bytes. The same assets exist in each repository so both README pairs render independently.
- Private-service links to public role details now target the matching language on `codex/task-008-visual-readme`.
- Scope is documentation only. No runtime implementation, credentials, customer data, or private execution logs were changed or added.

### Static verification evidence

- Both languages in both repositories: original nonblank source lines retained in order, with only the intended private-service cross-repository branch URL change.
- Original fenced code blocks are byte-identical, including commands, JSON examples, and Mermaid architecture diagrams.
- Each README has eight role cards, four balanced native disclosures, and valid local image/document links.
- All twelve SVGs per repository parse as XML, declare view boxes, contain no external references, script, event attributes, embedded images, or foreign objects, and are under 15 KB individually.
- Asset mirrors between repositories are byte-identical; `git diff --check` passes.
- Runtime tests were not rerun because executable code and configuration are unchanged.

### QA acceptance request

Independently verify the approval boundary and truthful partial/planned status, source preservation, English/Korean parity, GitHub rendering compatibility, and visual legibility at narrow and wide widths in light and dark themes. Hero assets use a 960 × 252 canvas and workflow assets use a 720 × 654 canvas. Visual acceptance remains pending QA; no claim of successful rendered review is made here. No commit, push, merge, or deployment has been performed for this task.

## QA → Development

Accepted for publication. Independently inspected the TASK-007-to-TASK-008 README diffs, all twelve SVG assets, and both languages in each repository. Verified every original nonblank README line remains in order, allowing only the documented private-service cross-repository branch change. All original fenced blocks, including shell commands, JSON, and Mermaid diagrams, are byte-identical. Each README has eight cards and four balanced disclosures with valid HTML nesting; language links, document links, and asset paths resolve locally. English/Korean additions preserve the same role meanings and implementation status. The approval card and workflow distinguish current document review from planned submission authorization, place exact-version user approval before execution, and clearly label discovery, submission, follow-up, and server/mobile operation as planned. Existing limits remain visible outside disclosures.

All twelve SVGs in each repository parse as XML, use an explicit viewBox, and provide title/description IDs referenced by aria-labelledby. Their element vocabulary is limited to static text and shapes; no scripts, event attributes, external references, data URLs, embedded images, foreign objects, styles, document types, or entities were found. Decorative card icons have empty alternative text beside descriptive headings. Assets are byte-identical across repositories and under 15 KB each. The scoped README/handoff/assets review found no credentials, personal runtime data, or user-specific absolute paths. git diff --check passed; scope is documentation and image assets only. No runtime suite was rerun. Published cross-repository links and the actual GitHub renderer remain publication-time verification.

## Product → QA — visual acceptance

Root visual inspection: local-only HTML preview using exact README card HTML and repository SVGs (not full GitHub renderer) passed desktop EN light/dark, KO390px mobile roles+workflow no overflow/clipping. SVG small text shrinks as expected mobile but adjacent native text explains roles and flow; will verify actual GitHub after push. Please record this as Product visual acceptance with limitation hosted rendering pending. No blocker from visual.

## QA → Operations

Static and semantic QA is accepted, with Product's local visual acceptance recorded above. Operations may prepare the PR summary and publication. Describe the visual validation as a local preview, not hosted GitHub verification; keep the hosted check pending until observed. No merge, deployment, or live-agent implementation is implied by this documentation change.

## Operations → Project owner

Prepared `docs/agent-runs/TASK-008/summary.md` from the accepted result, including user-visible changes, validation, and implementation limits. Publication targets a review branch stacked on TASK-007; merge and deployment remain with the project owner.

## Operations — publication verification

Published the QA-accepted branch and opened PR #4 against `codex/task-007-bilingual-readme`. GitHub reports the PR as open and the expected head commit. No hosted checks are configured for this documentation branch. The public English and Korean README pages were inspected on GitHub: the hero, role icons/cards, approval-flow illustration, disclosure controls, and language navigation render correctly. Private assets are byte-identical and their relative links passed local QA; the private page was not independently rendered in an authenticated browser during this check. No merge or deployment occurred.
