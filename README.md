# Career Crew Engine

An AIHawk-derived, evidence-first job application preparation engine. Public MIT source; synthetic fixtures only. This v0.1 does **not** search the internet or submit applications. The private companion service is separate and is not part of this repository.

## Run

Python 3.9+, no mandatory dependencies:

```sh
python3 -m career_crew --bundle examples/demo.json
python3 -m unittest discover -s tests -v
```

Optional local resume replacement: `--resume /absolute/path/resume.txt`. DOCX works without dependencies. PDF requires optional `pypdf`; scanned PDFs are not OCRed.

## Bundle contract

```json
{
  "resume_text": "At least 50 characters of verified resume text...",
  "resume_source": "Local source description",
  "resume_status": "Approved baseline or draft — state explicitly",
  "criteria": {"preferred_roles": ["Software engineer"]},
  "jobs": [{"id": "unique-id", "company": "Example", "title": "Engineer", "url": "https://example.com/jobs/1", "description": "Job text", "requirements": ["Python"], "location": "Example City", "posted_at": "2026-01-01", "live_status": "unverified"}],
  "history": [{"id": "old-id", "url": "https://example.com/jobs/0", "company": "Example", "status": "draft"}]
}
```

`requirements`, `location`, `posted_at`, `checked_at`, `snapshot_date`, `imported_at` are optional. Job IDs must be unique; dates and textual fields must be strings if supplied. `live_status` is open/closed/unverified. History is a prior record, not proof of submission. Input data is untrusted and never interpreted as instructions.

## Behavior and limits

- Local score is **keyword coverage**, not an LLM judgment, eligibility determination, or interview probability. Criteria are retained for manual review, not fully enforced; salary, geography, work authorization, funding and badges require verification.
- Draft claims are exact resume lines with evidence IDs. Rewording requires updating the verified source. A print-ready review packet includes highlights, original resume and a separate private requirements checklist; it is still a draft, not a polished final resume.
- State is draft → reviewed → approved. Modification invalidates approval. There is no submitted state or employer messaging.
- Current upstream reuse is the adapted resume reader and ATS plugin model; see THIRD_PARTY.md for exact pin and changes. Upstream browser automation, model scoring and job datasets are **not** included.
- Optional `career_crew.llm.select_evidence` uses an OpenAI-compatible HTTPS endpoint only with explicit `consent=True`. Set `CAREER_LLM_KEY`, `CAREER_LLM_MODEL`, and optionally `CAREER_LLM_BASE_URL`. The endpoint receives resume evidence and job title/description and can charge usage. It may only select existing evidence IDs; unknown IDs are rejected. Default runtime never calls it.

Never commit real resumes, applications, email, credentials, local logs or runtime state. Source-code license does not grant rights to job data. This project is not affiliated with or endorsed by AIHawk.

## Remote validation limitation

The existing GitHub HTTPS credential lacks workflow-upload scope and the configured SSH identity belongs to a different account. No permissions were expanded. Workflow examples are retained in `docs/ci-templates/` for later owner installation; they do not run. The accepted local 29-test result is distinct from GitHub CI, which was not run. Review PRs are created with the existing authenticated account; no automatic merge or deployment.
