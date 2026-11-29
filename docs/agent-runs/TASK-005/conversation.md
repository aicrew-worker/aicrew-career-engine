# TASK-005 role conversation

## Product → Development

Create a local job-search MVP that actually reuses AIHawk, then run one private pilot using the user's existing resume, preferences and application history. The source workspace is read-only; its path and contents are redacted from this record.

### Repository and publication boundary

- The public-engine and private-service projects are independent sibling Git repositories, each on `codex/task-005-job-agent-mvp`. Never publish their parent workspace.
- Public scope: matching, evidence handling, draft and review state models, AIHawk integration, fictional fixtures, tests and setup instructions.
- Private scope: Korean web interface and personal workflow, document and run management, depending on the public engine.
- Resumes, contact details, application history, imported posting snapshots, generated results, screenshots, private logs and keys stay in ignored runtime storage. Do not commit them to either repository.
- Record the pinned upstream revision and reused files/functions. Retain applicable license and notices. Do not redistribute the upstream jobs database as though its data were MIT licensed.

### User flow

1. Open the local Korean web interface and inspect the imported resume/preferences, provenance and confirmation status.
2. Paste or import job postings; preserve source URL, import time and whether current availability has been checked.
3. Compare job requirements against resume evidence. Show recommendation reasons, missing requirements and prior-application warnings.
4. Generate a job-specific draft using traceable resume evidence. Unknown facts and unanswered application questions remain explicit questions.
5. Review/edit the draft and approve that exact version; editing invalidates approval.
6. Download the draft or open the original posting. This MVP does not submit applications externally.

### Acceptance criteria

- A pinned AIHawk component is invoked by the actual execution path; documenting inspiration alone does not satisfy reuse.
- The public engine runs with fictional fixtures from a clean environment. The private service documents installation and its engine dependency.
- The pilot identifies its authoritative resume source without treating the highest draft version as a new factual baseline. Existing source files remain unchanged.
- Compare at least three postings. Old or unverified postings are labelled accordingly, not advertised as currently open.
- Do not invent employers, degrees, technologies, experience duration or work authorization. Show evidence separately from missing requirements.
- Test duplicate detection, unsupported resume claims, approval invalidation and prevention of completion without submission evidence.
- Use draft, reviewed and approved states. Approval, a click or document generation cannot establish submitted_verified. Submission requires separate real receipt evidence; the UI states that submission is unavailable in this MVP.
- Safely render imported text, bind the local server to loopback by default and avoid sending personal content to external models without configured scope.
- A no-key fallback is labelled evidence-extraction mode; do not portray deterministic output as a live model result.
- Verify posting selection, evidence inspection, draft review, approval and download at mobile and desktop widths.
- Check tracked files, Git history and distributable artifacts for personal data before publication.

### Scope exclusions and handoff requirements

Automatic submission, CAPTCHA bypass, LinkedIn collection, voice, mailbox/calendar connections, payments, multi-tenant operation and production deployment are outside this first version. Report these as limitations.

Development passes changed repository-relative paths, upstream reuse evidence, commands/results, fictional-fixture reproduction steps, a non-identifying pilot summary and limitations to QA. QA reviews and tests independently, sends blockers back and records follow-up verification. Operations writes `docs/agent-runs/TASK-005/summary.md` only after accepted QA. Append actual role-to-role messages to this file without private runtime data.


## Development → QA: implementation and validation handoff

Implemented in separate repositories:

- Public engine: evidence matching, source-locked claims, review/approval transitions, ATS deduplication, printable review packet and optional consent-only LLM evidence selection.
- Private service: Korean responsive local interface, job import, source/criteria inspection, draft editing, approval, downloads and persisted local state.
- AIHawk `read_resume` and `Plugin` run in the implementation. Upstream revision is `3cccf37c1a0567091d360b76e0c46366bc71e8e7`; license and provenance are retained.
- Runtime must reside outside both repositories. The service uses loopback binding, Host/Origin/CSRF checks and escaped content, with no submission endpoint.

Development validation: 13 public-engine tests and 16 private-service tests passed; JavaScript syntax and Python compilation checks passed. Follow-up corrections cover restart persistence, imported-job retention, nullable inputs, ATS URL identity and approval blocking for unsaved edits.

Limits: matching is lexical, not LLM ranking or eligibility verification. Optional LLM selection was mocked; no live model calls occurred. Automatic job search/submission, mailbox integration, billing and production are excluded. The HTML packet contains the original resume, verbatim highlights and a private checklist and requires review. The parent must restart the service with the latest backend and regenerate any early drafts. Development did not commit or publish.

## QA → Development: blockers and independent follow-up

Initial independent checks found that equivalent ATS posting/application URLs were not deduplicated and a nullable history company passed validation then crashed comparison. Further checks found that adding a job deleted existing drafts and that changing the original input followed by two restarts restored an older saved bundle. UI review found that unsaved claim or note changes could leave approval actions enabled for an older saved draft.

Development corrected URL normalization while retaining identity query parameters, rejected invalid optional/history values, wrote the current bundle on save, preserved existing claim selections and notes when adding a job while invalidating approvals, and disabled review/approval/download actions while edits are unsaved. Snapshot dates are displayed separately from live checks.

## QA → Operations: accepted code and HTTP result

Independent verification after these fixes:

- Public engine: `python3 -m unittest discover -s tests -v` — 13 passed.
- Private service: `python3 -m unittest discover -s tests -v` — 16 passed, including 9 independent regressions retained in `tests/test_qa_regressions.py` of the private repository.
- Public CLI with `examples/demo.json` produced 3 synthetic comparisons.
- Clean copied repositories with different folder names ran the CLI and private State using `CAREER_ENGINE_PATH`, without private runtime files or mandatory third-party packages.
- `node --check static/app.js` in the private service passed. UI source uses textContent and safe URL handling; HTML packet escapes candidate and job text.
- Regression coverage includes fabricated career claims, changed-source invalidation, review-before-approval, edit invalidation, ATS duplicates, query identity, malformed history, added-job preservation, two consecutive restarts after source changes, Host/Origin/CSRF rejection, and absence of a submission route.
- Source scan found no real candidate name/contact, local absolute paths, or tested credential patterns in either code repository. Runtime is outside both repositories; the server enforces that boundary and restrictive local file permissions.

Decision: code and HTTP checks accepted. Parent owns final desktop/mobile browser verification and final staged-file/Git-history audit before publication. No actual LLM network call, external application submission, or production deployment was tested or performed. The implementation reuses AIHawk's reader and ATS plugin model; scoring is local keyword coverage, optional LLM support only selects existing evidence, and the downloadable packet remains a review draft.

## Operations → Project owner: proposed review package

QA accepted 29 tests after its independently discovered blockers were corrected. The parent completed a private local pilot with 6 posting snapshots and 227 history records, and verified draft creation, saved notes and responsive layouts at 390 px and 1280 px. No user approval was made. Browser download completion was not verified because the waiting tool timed out; the parent owns the packet HTTP follow-up and final staged-file/history audit.

Prepared `docs/agent-runs/TASK-005/summary.md` for the proposed PR. It describes focused AIHawk reader/ATS reuse, local keyword matching, mocked-only optional LLM checks, separate public/private repositories and excluded personal runtime. Existing Actions permissions are unchanged after automatic review rejected the proposed permission expansion. The parent will use the current authorized account for review PR creation if the bot is restricted. No merge or production deployment is part of this handoff.

## Project owner coordinator → Operations: final local verification

The parent verified the packet over HTTP: an 8,350-byte HTML response containing the source resume and draft label. Browser download completion remains unverified. The local launcher passed `sh -n`. These checks do not constitute a submission or user approval.

### Operations follow-up → Owner

## Remote validation limitation

The existing GitHub HTTPS credential lacks workflow-upload scope and the configured SSH identity belongs to a different account. No permissions were expanded. Workflow examples are retained in `docs/ci-templates/` for later owner installation; they do not run. The accepted local 29-test result is distinct from GitHub CI, which was not run. Review PRs are created with the existing authenticated account; no automatic merge or deployment.
