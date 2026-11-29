# Career Crew Engine

**English** | [한국어](README.ko.md)

![Career Crew: public engine and private scheduled approval pilot](docs/assets/hero.en.svg)

The open-source engine for a job-search agent that uses resume evidence to find relevant openings, prepare application materials, and track applications approved by the user. **The Python v0.1 remains a local review tool.** The dependency-free `cloud/` modules now retrieve configured public ATS feeds and screen them against resume evidence. Scheduling, storage, mobile approval, and credentials belong to a separately deployed private service; this repository does not submit applications.

The engine reuses AIHawk's resume-reading and job-site detection modules. It is not a fork that runs the complete AIHawk automatic application system. The code uses the MIT license, and examples contain fictional data only.

A separately deployed v0.2 private pilot has verified discovery and Slack delivery on AWS, with daily scheduling enabled. Its mobile inbox records permission to prepare materials; actual phone push delivery remains unverified. This public engine does not include the hosted server, accounts, or personal data.

## Current implementation and target capabilities

<details>
<summary>Compare current and planned capabilities</summary>

| Capability | Local v0.1 | v0.2 private pilot | Future |
| --- | --- | --- | --- |
| Profile | Resume text and evidence IDs | Versioned private resume, criteria, and history | Richer confirmed profile editing |
| Discovery | Supplied postings | Scheduled Ashby / Greenhouse / Lever feeds | More permitted sources |
| Matching | Word overlap and history | Explicit filters, exact excerpts, duplicates, and unknowns | Broader qualification review |
| Materials | Excerpts and review packets | Permission to prepare; no writing agent | Fact-checked tailored documents |
| Approval | Local document review | Owner Slack login and version-bound mobile inbox | Batch approvals and other channels |
| Submission | None | None | Approved submission and receipt verification |

</details>

The current score is not a hiring probability or eligibility determination. Compound conditions such as salary, location, and work authorization need manual review. The LLM integration has been tested with mock responses; live paid calls have not been verified.

## Agent roles

The names below describe **logical roles across the local app, cloud pilot, and future extensions**. They do not mean that seven independent LLM agents are currently running. Independent tasks can run in parallel, while verification, approval, and submission follow the required order and state transitions.

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/profile.svg" width="40" height="40" alt="" />
<h3>01 · Profile</h3>
<p><strong>Understand the resume</strong><br/>Turn confirmed experience into a profile with sources.</p>
<p><sub>PARTIAL · Resume reading and evidence IDs</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/discovery.svg" width="40" height="40" alt="" />
<h3>02 · Discovery</h3>
<p><strong>Find the opportunities</strong><br/>Collect relevant postings from permitted sources.</p>
<p><sub>v0.2 · Public feeds; private scheduler</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/match.svg" width="40" height="40" alt="" />
<h3>03 · Match</h3>
<p><strong>Explain the fit</strong><br/>Compare requirements, career evidence, and prior records.</p>
<p><sub>v0.2 · Explicit filters, evidence, and history</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/writer.svg" width="40" height="40" alt="" />
<h3>04 · Application Writer</h3>
<p><strong>Prepare the materials</strong><br/>Draft application content using confirmed career facts.</p>
<p><sub>PARTIAL · Source excerpts and review packets</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/verification.svg" width="40" height="40" alt="" />
<h3>05 · Verification</h3>
<p><strong>Check before approval</strong><br/>Compare drafts against source evidence and flag gaps.</p>
<p><sub>PARTIAL · Source-text consistency checks</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/approval.svg" width="40" height="40" alt="" />
<h3>YOU · Human approval</h3>
<p><strong>Make the decision</strong><br/>Review each posting and approve permission to prepare materials.</p>
<p><sub>v0.2 · Private inbox: permission to prepare</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/submission.svg" width="40" height="40" alt="" />
<h3>06 · Submission</h3>
<p><strong>Execute approved work</strong><br/>Submit only approved applications; pause on uncertainty.</p>
<p><sub>PLANNED · No current submission route</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/followup.svg" width="40" height="40" alt="" />
<h3>07 · Follow-up</h3>
<p><strong>Track what happened</strong><br/>Verify receipts, track status, and suggest next actions.</p>
<p><sub>PLANNED · External messages need approval</sub></p>
</td>
</tr>
</table>

### Current pilot and future extensions

![Planned: research → prepare → human approval → approved submission and follow-up](docs/assets/workflow.en.svg)

**v0.2 pilot:** profile → discovery / matching → Slack DM → private approval inbox. Approval records permission to prepare materials. The diagram includes future Writer / Submission / Follow-up automation; those steps are not running in the pilot.

<details>
<summary>Technical role map: inputs, outputs, and boundaries</summary>

| Role | Input → output | Target execution location | Current code / status |
| --- | --- | --- | --- |
| **Profile Agent** — career analysis | Resume and user answers → confirmed profile with sources and a version | Server research worker | Partially implemented in `vendor/aihawk.py:read_resume` and `core.py:evidence` |
| **Discovery Agent** — job discovery | Confirmed profile and search criteria → posting snapshots with URLs and collection times | Server research worker receiving scheduled jobs | `cloud/discovery.mjs`: configured public feeds; scheduler supplied privately |
| **Match Agent** — fit review | Profile, posting, and application history → evidence, mismatches, and clarification questions | Server research worker | `cloud/matching.mjs`: explicit filters, exact resume excerpts, unknowns, and duplicate checks; Python `core.py:compare` remains available |
| **Application Writer Agent** — application drafting | Confirmed experience and selected posting → draft documents and answers with evidence | Server research worker | Partially implemented in `create_draft`, `render_packet`, and optional `llm.select_evidence` |
| **Verification Agent** — fact checking | Draft, source, and posting → review results and pending approvals | Server research worker plus rule checks | `validate_draft` only checks consistency with the source text |
| **Submission Agent** — application execution | Valid approval for an individual application and the exact document version → receipt evidence or a hold | Isolated server browser worker | Not implemented; current site detection does not submit applications |
| **Follow-up Agent** — progress tracking | Receipt evidence and permitted reply information → status and suggested next actions | Server research worker | Not implemented; sending external messages requires separate approval |

</details>

Unclear experience, degrees, skills, or work authorization remain questions for the user. A new resume draft is not automatically promoted to a confirmed profile. Text within resumes and job postings is data, not executable agent instructions.

The **Scheduler / Orchestrator** is ordinary server code that manages daily run records, leases, and deduplication. Notification records track delivery state; uncertain outcomes require explicit operator recovery. General work queues and automatic retries remain future extensions. The **Approval / Notification Service** manages user authentication, approval validity, and notifications. Neither service delegates authorization decisions to an LLM.

## Current architecture — local v0.1

<details>
<summary>View the local architecture diagram</summary>

```mermaid
flowchart LR
  U[User] --> UI[Separate private local web UI]
  I[Resume and supplied job postings] --> E[Open-source engine]
  UI --> E
  E --> R[AIHawk-based resume reading and site detection]
  R --> M[Word comparison and evidence selection]
  M --> D[Draft verification and local approval]
  D --> P[Download review documents]
  UI --> L[(Local runtime data outside Git)]
  E -. Explicit consent and configuration .-> AI[Optional external LLM]
```

</details>

The computer must remain on while using the local app. The v0.1 local `approved` state means **approval of review materials**. The v0.2 private pilot records **permission to prepare materials**. Neither authorizes external submission.

## v0.2 private pilot architecture

```mermaid
flowchart LR
  TIMER[Daily server schedule] --> SCAN[Official ATS discovery and matching]
  PROFILE[(Private profile and history)] --> SCAN
  ENGINE[Public engine modules] --> SCAN
  SCAN --> DB[(Private SQLite state)]
  SCAN --> DM[Slack owner DM]
  DM --> PHONE[Mobile approval inbox]
  PHONE --> API[Authenticated HTTPS API]
  API --> DB
  API --> DECISION[Version-bound permission to prepare]
```

The private AWS pilot runs independently of the user's PC. Node + SQLite operates behind HTTPS; the local Python v0.1 app remains separate. The public engine is a library, not a hosted server. Installing it alone does not create accounts, scheduling, or notifications. Application writing, submission, and receipt tracking remain future work.

## Mobile review and approval

The v0.2 pilot uses **Slack owner DM → authenticated mobile web inbox**. The owner reviews each candidate and approves, holds, or revokes permission to prepare materials. Approval expires after 24 hours and is tied to the exact profile and posting versions. Opening a link or remaining silent is not approval; no application is submitted.

Slack delivery has been verified. Actual phone push delivery and a real-device approval session have not been verified. Telegram, email, Web Push, batch approval, and automated submission are future extensions. [Private state and approval design](docs/architecture.md)

## Public and private boundaries

| Open-source engine | Separate private service | Runtime data excluded from Git |
| --- | --- | --- |
| Current evidence model, comparison, draft checks, and fictional tests | Private local UI; deployed v0.2 profile and approval service | Resumes, contact details, application history, and generated documents |
| Future general-purpose agents and integration interfaces | v0.2 scheduling, owner authentication, and Slack; billing and multi-user operation remain future | Sessions, keys, receipt screens, and personal logs |

The public code can be reused. The paid service is planned to provide ongoing execution, personal configuration, error recovery, and application management. The code license does not grant rights to use job-posting data.

## Run locally

Python 3.9 or later is required, with no mandatory external dependencies. Run from the repository root:

```sh
python3 -m career_crew --bundle examples/demo.json
python3 -m unittest discover -s tests -v
```

Use `--resume /absolute/path/resume.txt` to replace the resume. DOCX is supported by default; PDF requires the optional `pypdf` dependency. OCR for scanned PDFs is not provided.

### Input contract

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

`requirements`, `location`, `posted_at`, `checked_at`, `snapshot_date`, and `imported_at` are optional. IDs must be unique, and date/text fields are strings. `live_status` must be `open`, `closed`, or `unverified`. A prior record alone is not proof of submission.

For the optional LLM integration, set `CAREER_LLM_KEY`, `CAREER_LLM_MODEL`, and optionally `CAREER_LLM_BASE_URL`. `select_evidence(..., consent=True)` sends resume evidence and a posting to an HTTPS model provider and may incur charges. Only returned IDs from existing evidence are accepted; no new career statements are generated. The default run does not call an external model.

## Cloud discovery modules

See the [API, supported feeds, limits, and review semantics](docs/cloud-discovery.md). Board lists, resume text, search preferences, history, notifications, and secrets remain private. Results are candidates for human review, not verified qualifications.

## Validation and remaining scope

The public engine passed 40 Node and 13 Python tests; the private service passed 24 Node and 16 Python tests. Mobile layout was checked with fictional data. Operations verified HTTPS, access restrictions, profile import, discovery, Slack delivery, and schedule activation. Actual phone push, real-device approval, and application submission are not verified outcomes.

[Current scope and evidence](docs/agent-runs/TASK-009/summary.md). GitHub Actions runs checks and displays proposed PR text; it does not merge or deploy. Automated writing, submission, receipt verification, and follow-up remain future work.

[AIHawk attribution and modification scope](THIRD_PARTY.md) · [MIT license](LICENSE) · [Upstream notice](UPSTREAM_NOTICE). AIHawk's browser execution, remote matching, and job database are not included. This is not an official service of that project.
