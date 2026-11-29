# Career Crew Engine

**English** | [한국어](README.ko.md)

![Career Crew: local review today; server agents and mobile approval planned](docs/assets/hero.en.svg)

The open-source engine for a job-search agent that uses resume evidence to find relevant openings, prepare application materials, and track applications approved by the user. **The Python v0.1 remains a local review tool.** The dependency-free `cloud/` modules now retrieve configured public ATS feeds and screen them against resume evidence. Scheduling, storage, mobile approval, and credentials belong to a separately deployed private service; this repository does not submit applications.

The engine reuses AIHawk's resume-reading and job-site detection modules. It is not a fork that runs the complete AIHawk automatic application system. The code uses the MIT license, and examples contain fictional data only.

## Current implementation and target capabilities

<details>
<summary>Compare current and planned capabilities</summary>

| Capability | Current v0.1 | Next implementation |
| --- | --- | --- |
| Resume analysis | Read text and extract evidence sentence IDs | Career and preference profiles confirmed by the user |
| Job discovery | Public Ashby, Greenhouse, and Lever feed modules; supplied-posting review | Scheduled execution in a private server service |
| Matching | Word overlap, evidence links, and prior-record checks | Required-qualification checks and evidence-based recommendations |
| Application writing | Original career excerpts and review packets | Fact-checked, tailored resumes and answers |
| Review and approval | Local draft review and approval; edits revoke approval | Batch approval of selected applications on mobile |
| Submission and tracking | Not implemented | Submission to supported, permitted job sites and receipt verification |
| LLM | Select existing evidence IDs after explicit consent | Verifiable outputs from analysis and writing agents |

</details>

The current score is not a hiring probability or eligibility determination. Compound conditions such as salary, location, and work authorization need manual review. The LLM integration has been tested with mock responses; live paid calls have not been verified.

## Agent roles

The names below describe **logical roles in the target system**. They do not mean that seven independent LLM agents are currently running. Independent tasks can run in parallel, while verification, approval, and submission follow the required order and state transitions.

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
<p><sub>PARTIAL · Public feeds; private scheduling</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/match.svg" width="40" height="40" alt="" />
<h3>03 · Match</h3>
<p><strong>Explain the fit</strong><br/>Compare requirements, career evidence, and prior records.</p>
<p><sub>PARTIAL · Word overlap and history checks</sub></p>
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
<p><strong>Make the decision</strong><br/>Approve selected items and exact versions before submission.</p>
<p><sub>TODAY · Document review; mobile gate planned</sub></p>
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

### How the planned crew works together

![Planned: research → prepare → human approval → approved submission and follow-up](docs/assets/workflow.en.svg)

**Planned flow:** Profile / Discovery / Match → Writer / Verification → **you approve selected versions** → Submission / Follow-up. This is a design summary, not an operational service.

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

The **Scheduler / Orchestrator** is ordinary server code that manages schedules, work distribution, retries, and state. The **Approval / Notification Service** manages user authentication, approval validity, and notifications. Neither service delegates authorization decisions to an LLM.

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

The computer must remain on while using the local app. The current `approved` state means **approval of review materials**, not permission to submit an external application.

## Target architecture — a service that runs while the computer is off

<details>
<summary>View the target server architecture diagram</summary>

```mermaid
flowchart TB
  PHONE[Mobile web approval inbox / future PWA] --> API
  subgraph PRIVATE[Private server service - planned]
    API[Authenticated service API] --> DB[(Profile versions and task state DB)]
    API --> Q
    CLOCK[Scheduler] --> Q[Durable task queue]
    Q --> RW[Research workers: Profile / Discovery / Match / Writer / Verification]
    RW --> INBOX[Pending approval inbox]
    INBOX --> N[Notification service]
    API --> GATE[Per-application approval validation]
    GATE --> SQ[Submission queue]
    SQ --> BW[Isolated browser worker: Submission]
    BW --> F[Receipt verification and Follow-up]
    F --> DB
    F --> N
    RW --> DB
    API --> STORE[(Private document storage)]
    BW --> STORE
    subgraph LIB[MIT open-source code - running inside the private server]
      CORE[Evidence model / matching / draft checks / extension contracts]
    end
    RW --> CORE
  end
  BW --> ATS[Permitted company job sites]
  N --> CHANNEL[User choice: Telegram / Slack / email / Web Push]
  CHANNEL --> PHONE
```

</details>

Here, an open-source engine refers to **the scope of source-code publication**, not a public API or public data server. The library runs inside private workers, and personal data resides in private storage outside Git.

The server owns tasks and browser sessions, so operation does not depend on the user's PC being on or their desktop session remaining active. This is the intended behavior after deployment; no cloud service is currently operating. Installing the open-source engine alone does not provide a server, notifications, or automatic application service.

## Recommended mobile approval flow

The proposal is to **use a mobile web approval inbox as the main screen and connect personal Telegram notifications first**. Workplace Slack and email can link to the same inbox. A native app is not required initially; PWA notifications can follow later.

- Send a daily batch of candidates at a configured time. After reviewing documents and answers, the user approves **only the five selected applications** in one action. The count and time are configurable.
- Bind approval to the user, posting, profile, document version, and expiration time. Changes require new approval; silence is not consent.
- Send only a minimal summary and a link to the authenticated inbox through messaging channels. Tapping a notification or opening a link does not approve anything.
- If a CAPTCHA, new login, or required declaration is needed, provide a handoff the user can complete on mobile, or place the task on hold. Unattended submission is not guaranteed for every site.
- Tasks remain in the approval inbox even if notification delivery fails. Phone notifications do not execute server tasks.

[Full approval and operations design (Korean)](docs/architecture.md) · [Telegram buttons](https://core.telegram.org/bots/features) · [Slack interactions](https://docs.slack.dev/interactivity/handling-user-interaction/) · [iOS Home Screen web app notification requirements](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)

## Public and private boundaries

| Open-source engine | Separate private service | Runtime data excluded from Git |
| --- | --- | --- |
| Current evidence model, comparison, draft checks, and fictional tests | Current local UI and state persistence | Resumes, contact details, application history, and generated documents |
| Future general-purpose agents and integration interfaces | Future accounts, server scheduling, approval, notifications, billing, and operations | Sessions, keys, receipt screens, and personal logs |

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

## Implementation sequence and validation

1. Server-side profile and criteria management, scheduled discovery from permitted sources, and duplicate checks.
2. Mobile approval inbox, batch notifications, and per-application version approvals.
3. Approved submission, receipt verification, and failure handoffs, starting with a limited set of job sites.
4. Extensions for replies, interview preparation, and follow-up management.

Public engine verification: `node --test tests/cloud/*.test.mjs cloud/tests/*.test.mjs` and `python3 -m unittest discover -s tests -v`. These are local checks; they do not establish a deployed scheduler or a submitted application. `.github/workflows/ci.yml` runs Python and Node checks and displays the proposed PR description on branch pushes and PRs. It does not merge or deploy. `docs/ci-templates/` remains inactive reference material.

[AIHawk attribution and modification scope](THIRD_PARTY.md) · [MIT license](LICENSE) · [Upstream notice](UPSTREAM_NOTICE). AIHawk's browser execution, remote matching, and job database are not included. This is not an official service of that project.
