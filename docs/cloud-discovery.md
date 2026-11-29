# Cloud discovery modules

[한국어](#한국어) · [README](../README.md)

`cloud/discovery.mjs` and `cloud/matching.mjs` are dependency-free ES modules for Node 20+ and Cloudflare Workers. They add public feed retrieval and deterministic screening without changing the Python API. They do not schedule jobs, persist resumes, notify users, or submit applications. Those responsibilities belong in a private service.

```js
import {discoverBoards} from './cloud/discovery.mjs';
import {evaluateJob} from './cloud/matching.mjs';

// Fictional configuration: real board slugs and personal data belong in private storage.
const boards = [{provider: 'ashby', board: 'example-company', company: 'Example'}];
const {jobs, errors} = await discoverBoards(boards, {maxJobs: 500});
const profile = {
  resume_text: privateResumeText,
  criteria: {
    title_terms: ['software engineer'], excluded_title_terms: ['intern'],
    location_terms: ['Seattle'], country_codes: ['US'], allow_us_remote: true,
    excluded_companies: [], min_base_salary: 150000, recency_days: 7,
    salary_floor_exempt_companies: [],
    manual_review_notes: ['Check the exact compensation package before approving.']
  }
};
const candidates = jobs.map(job => ({job, review: evaluateJob(profile, job, privateHistory)}));
// Inspect errors even when jobs is nonempty: the run may be incomplete.
```

`discoverBoards(boards, {fetchImpl, now, maxJobs})` returns `{jobs, errors}`. Each board requires `provider`, `board`, and `company`; arbitrary URLs are not accepted. Errors contain only provider, board, and a fixed code. One failed board does not erase other boards' results. Invalid top-level budgets throw.

`evaluateJob(profile, job, history)` returns `{eligible, score, score_label, reasons, evidence, unknowns, duplicate}`. `eligible` means a review candidate under configured filters, **not verified qualification or permission to apply**. Score is lexical overlap, not a hiring probability. Evidence includes IDs and exact resume-line excerpts. Optional `profile.now` makes age checks reproducible. `criteria.max_results` is enforced by the calling service, not the per-job evaluator. `manual_review_notes` preserves up to 20 review rules, each limited to 600 characters, as unknowns.

## Supported sources and provenance

| Source | Official read-only feed | Date and salary behavior |
| --- | --- | --- |
| Ashby | `api.ashbyhq.com/posting-api/job-board/{board}?includeCompensation=true` | Listed jobs only; `publishedAt` is last publication, potentially a repost. Only a single unambiguous Salary component is normalized. |
| Greenhouse | `boards-api.greenhouse.io/v1/boards/{board}/jobs?content=true` | Specific jobs only, excluding prospect pools. `updated_at` remains an update. Publication is unknown unless the response explicitly supplies `first_published`. Salary remains unknown. |
| Lever | `api.lever.co/v0/postings/{board}?mode=json&limit=100&skip=...` | Published global-host postings; explicit salary range only. Publication date is unknown. EU-hosted Lever boards are not supported. |

Schemas checked against [Ashby public job posting API](https://developers.ashbyhq.com/docs/public-job-posting-api), [Greenhouse Job Board API](https://docs.greenhouse.io/job-board), and [Lever's official Postings API](https://github.com/lever/postings-api).

Each job includes a stable `provider:board:source_id` ID, source, board, source ID, company, title, safe official URL, text description, location, publication/update/collection timestamps, date basis, remote flag, country, and optional salary. `fetched_at` records retrieval; it does not make an old job new. Ashby hybrid roles are not labeled remote. `canonicalJobUrl` and `jobIdentity` are exported for history matching and never fetch URLs. Canonicalization preserves meaningful requisition parameters while stripping common tracking parameters.

## Bounds and review limitations

- At most 30 boards, serial requests, 12 seconds per board, 16 MB per response, and 5 Lever pages. Redirects are rejected. Exceeding Lever's page budget fails that board explicitly; it is not reported as a complete scan.
- Retained results are reduced to the global budget after each board. Descriptions are limited to 12,000 characters with `description_truncated` and a review warning; omitted requirements must be checked on the official posting. A Workers-compatible module is not proof that a particular free-tier CPU/memory limit is sufficient: benchmark the full private workload before deployment.
- Results use round-robin selection across boards, with known publication dates sorted newest first within each board. `maxJobs` is 1–1000; omitted results add `result_limit`. Budgeting happens before matching, so large feeds may omit relevant roles; increase the budget or split scheduled groups and review truncation errors.
- Unknown salary and publication dates remain explicit unknowns. Known stale dates and salary maxima below the configured annual USD floor are excluded. Exact case-insensitive company names in `salary_floor_exempt_companies` bypass only that floor and add an explicit compensation-review warning. Other currencies, hourly rates, equity, and geographic salary tiers are not guessed into base salary.
- Generic worldwide remote does not establish US eligibility. Two-letter regional terms require explicit US context; explicit country conflicts are rejected when `country_codes` is configured. Full city names are preferable. This is conservative screening, not geographical inference.
- Mandatory citizenship/security-clearance language is held for independent review. Other authorization language remains an unknown. Keyword rules are incomplete; every required qualification still needs human review.
- History compares canonical URLs and employer-scoped requisition IDs. A prior record blocks repeat presentation; it does not prove submission. Closing a posting after retrieval remains possible; revalidate before any approval or application.
- HTML normalization produces plain text, not trusted HTML. Callers must escape it when rendering. Feed descriptions are untrusted data, never instructions. No LLM calls or resume uploads occur in these modules.

## 한국어

공개 모듈은 Node 20+/Cloudflare Workers에서 실행하며 Python API는 유지합니다. 서버 예약·이력서 저장·Slack 알림·모바일 승인·지원 제출은 별도 비공개 서비스의 책임입니다.

Ashby·Greenhouse·Lever의 공식 공개 피드만 설정된 기업별로 수집합니다. Lever EU는 미지원입니다. 수집 시점과 게시·수정 시점을 구분하며 Greenhouse 수정일을 새 게시일로 사용하지 않습니다. Ashby 게시일도 재게시일일 수 있습니다. 날짜·연봉이 불명확하면 검토 항목으로 남기며, 지분이나 시급을 기본 연봉으로 환산하지 않습니다.

`eligible`은 사용자 검토 후보라는 의미입니다. 점수는 단어 겹침이며 합격 가능성이 아닙니다. 근거는 실제 이력서 문장과 ID입니다. 시민권·보안인가 등 필수 조건은 별도 확인 전 보류합니다. 전 세계 원격을 미국 원격으로 간주하지 않으며 CA·WA처럼 모호한 약어는 미국이라는 명시적 근거가 필요합니다. `country_codes`로 허용 국가를 설정할 수 있고, `manual_review_notes`에 넣은 세부 조건은 검토 항목으로 보존합니다.

최대 30개 기업을 순차 처리하며 기업당 12초·응답당 16 MB·Lever 5페이지로 제한합니다. 설명이 12,000자를 넘으면 잘린 사실을 표시합니다. 실제 작업량으로 CPU·메모리 한도를 검증해야 하며 무료 요금제 동작을 보장하지 않습니다. 한 기업의 실패가 다른 기업의 결과를 지우지 않습니다. 결과는 기업별로 번갈아 배정하고, 한 기업 안에서는 확인된 최신 게시일 순입니다. `result_limit` 등 오류가 있으면 전체 수집 완료로 표시하면 안 됩니다. 대형 피드에서는 조건에 맞는 일부 공고가 한도 밖에 남을 수 있습니다.

실제 이력서·기업 목록·개인 조건·지원 이력·인증 정보는 공개 저장소에 넣지 않습니다. 위 설정은 가상 예제입니다. 자동 지원은 구현하지 않으며 승인 전 최신 공고와 지원 조건을 다시 확인해야 합니다.
