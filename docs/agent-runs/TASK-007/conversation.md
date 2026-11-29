# TASK-007 — English and Korean READMEs

## Product → Development

The received task message is reproduced below with workspace-specific absolute paths replaced by repository identifiers to keep the handoff portable.

> Act as Development for Product handoff TASK-007. User requests English default README and full Korean alternate with reciprocal English | 한국어 links across own repos. You own ONLY public-engine and private-service. Both clean on codex/task-006-agent-architecture, latest architecture README must preserve. Read applicable AGENTS (parent supplied) and inspect docs. Create codex/task-007-bilingual-readme in BOTH from current TASK006 (stacked). Translate README.md fully to English; preserve original Korean as README.ko.md; reciprocal links at top. Preserve factual implementation vs plan distinctions, commands, evidence, legal/license, diagrams content (translate diagram labels in EN), no personal data. Fix any old repository owner URLs iamtaisoo to iamtaesoo when encountered in these READMEs only. Inventory own tracked READMEs and translate all first-party readmes if more than root, not vendored. Record exact Product instruction (this message), Development change/testing/limits in docs/agent-runs/TASK-007/conversation.md. No summary until QA accepted. Run static meaningful docs checks links/fences/content parity; do not add tests or repeat runtime suite docs-only. DO NOT push/commit yet. Send QA-ready handoff to me with paths, diff summary checks and limits. Other repos owned by others.

## Development → QA

Implemented on `codex/task-007-bilingual-readme`, based on `codex/task-006-agent-architecture`. `README.md` is now English, including diagram labels. `README.ko.md` preserves the original Korean content. Both documents provide reciprocal language links immediately below the title.

The tracked README inventory contained only the root `README.md`. No runtime code, settings, dependencies, or deployment files changed. The distinction between implemented local v0.1 behavior and planned cloud features, approval boundaries, commands, examples, source/license notices, and validation limits is retained.

Development validation passed:

- Original Korean preservation, with only the language navigation and documented repository-reference corrections.
- Reciprocal language links and existence of every relative Markdown link target.
- Balanced code fences and valid JSON examples.
- Identical shell and JSON examples across both languages.
- Matching heading counts, table row counts, and Mermaid graph topology.
- English body text in `README.md`, except the Korean language selector; no old owner URLs remain in these READMEs.
- `git diff --check` passed.

Limitations: static documentation checks only; Mermaid rendering and remote cross-repository links have not yet been verified. The TASK-007 cross-repository link requires both task branches to be published. Existing application tests were not rerun for this documentation-only change. The historical v0.1 test counts in the README remain historical evidence, not a claim of a new test run. No commit, push, merge, deployment, or repository deletion was performed by Development. Ready for independent QA.

## QA → Development

Accepted. Independently read both languages and compared them with the TASK-006 base. Korean source preservation passed after whitespace normalization and, for the private service, the documented owner/branch/language link migration. Both READMEs have working reciprocal local links, existing relative link targets, matching section and table-row counts, identical inline-code values/counts, unchanged shell and JSON examples, valid JSON, balanced fences, and two matching Mermaid graph topologies. Reviewed the translated planned/current distinction, approval boundaries, external model consent, privacy limits, source attribution, and historical test claims; no capability was promoted from planned to implemented. English prose and diagram labels contain no Korean beyond the language selector. git diff --check and the document/handoff privacy scan passed. The diff is limited to README.md, README.ko.md, and this task's handoff directory. No runtime suite was rerun. Mermaid visual rendering and published cross-repository branch links remain publication-time checks; no deployment, merge, or live-service validation is implied.

## Operations → Project owner

Accepted the independent QA result above and prepared summary.md for the pull request. Publish the task branch for review; keep merge and production deployment with the project owner. Validation evidence is limited to documentation checks until hosted checks and GitHub rendering are observed.
