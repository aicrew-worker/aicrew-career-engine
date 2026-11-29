# Add an evidence-based career preparation engine

Job seekers need traceable, reviewable application preparation without inventing career facts or confusing a prepared draft with a submitted application. This change adds local matching, source-backed claim selection, draft review states and duplicate checks in a separately publishable engine.

AIHawk reuse is pinned in `THIRD_PARTY.md` and attributed in `LICENSE` and `UPSTREAM_NOTICE`. The repository includes fictional examples and tests; it excludes the upstream jobs database and candidate runtime data. A separate private service consumes the engine for its user interface and workflow.

## Validation

- Independent QA accepted 29 tests: 13 engine tests and 16 service tests, including 9 separately written regressions.
- Clean copied repositories ran the fictional 3-posting CLI example and service state with an explicit engine path.
- QA checked evidence integrity, approval invalidation, duplicate identity, persistence across restarts, malformed history, local request protections and absence of a submission route.
- The local private pilot loaded 6 posting snapshots and 227 application-history records. Browser review verified draft creation and saved notes at 390 px and 1280 px with no horizontal overflow. No approval was recorded on the user's behalf.
- The parent verified an 8,350-byte HTML packet over HTTP with the source resume and draft label, and the local launcher passed `sh -n`. Browser download completion remains unverified after a waiting-tool timeout. The final staged-file/Git-history audit remains a release follow-up item.

## Limits

This is a focused AIHawk derivative, not its complete scoring/search/auto-apply stack. It reuses the pinned reader and ATS plugin model; default matching measures local keyword coverage. Optional LLM evidence selection was tested with mocks only. Posting snapshots are not proof of current availability. Generated packets are review drafts, not submitted applications. No external application, merge or production deployment occurred.

The public code and private service are separate repositories. Personal runtime data is excluded from both. Repository-default Actions permissions remain unchanged; a proposal to expand bot PR permissions was automatically rejected. If the bot cannot open the review PR, the existing authorized account will do so without changing those defaults.

## Remote validation limitation

The existing GitHub HTTPS credential lacks workflow-upload scope and the configured SSH identity belongs to a different account. No permissions were expanded. Workflow examples are retained in `docs/ci-templates/` for later owner installation; they do not run. The accepted local 29-test result is distinct from GitHub CI, which was not run. Review PRs are created with the existing authenticated account; no automatic merge or deployment.
