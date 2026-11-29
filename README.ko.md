# Career Crew Engine

[English](README.md) | **한국어**

![Career Crew: 공개 엔진과 비공개 예약 탐색·승인 파일럿](docs/assets/hero.ko.svg)

이력서를 근거로 적합한 공고를 찾고, 지원 자료를 준비하며, 사용자가 승인한 지원을 추적하는 구직 에이전트의 공개 엔진입니다. **Python v0.1은 로컬 검토 도구입니다.** 새 `cloud/` 모듈은 설정된 공개 ATS 공고를 수집하고 이력서 근거와 조건을 비교합니다. 예약 실행·저장·모바일 승인·인증 정보는 별도로 배포하는 비공개 서비스가 담당하며, 이 저장소는 지원서를 제출하지 않습니다.

AIHawk에서 이력서 읽기와 채용 사이트 판별 모듈을 재사용했습니다. 전체 AIHawk 자동지원 시스템을 실행하는 포크는 아닙니다. 코드에는 MIT 라이선스를 적용하며 예제는 가상 데이터만 포함합니다.

비공개 v0.2 파일럿은 AWS에서 탐색·Slack 전달을 확인하고 일일 예약을 활성화했습니다. 모바일 승인함은 자료 준비 허락을 기록하며 실제 휴대폰 푸시 수신은 아직 검증하지 않았습니다. 공개 엔진 자체에는 서버·계정·개인 자료가 포함되지 않습니다.

## 현재 구현과 목표

<details>
<summary>현재 기능과 계획 기능 비교 보기</summary>

| 기능 | 로컬 v0.1 | v0.2 비공개 파일럿 | 향후 |
| --- | --- | --- | --- |
| 프로필 | 이력서 문장과 근거 ID | 비공개 이력서·조건·이력 버전 관리 | 확인된 프로필 편집 확장 |
| 탐색 | 입력된 공고 | Ashby·Greenhouse·Lever 예약 수집 | 허용된 출처 확대 |
| 매칭 | 단어 비교·이전 기록 | 조건·원문 근거·중복·미확인 항목 | 필수 자격 검토 확장 |
| 자료 | 원문 발췌·검토 패킷 | 자료 준비 허락 기록, 작성 에이전트 없음 | 사실을 지키는 맞춤 문서 |
| 승인 | 로컬 문서 검토 | Slack 본인 로그인·버전 연결 모바일 승인함 | 묶음 승인·추가 채널 |
| 제출 | 없음 | 없음 | 승인된 제출과 접수 확인 |

</details>

현재 점수는 합격 확률이나 자격 판정이 아닙니다. 연봉·지역·취업 자격 등 복합 조건은 수동 확인이 필요합니다. LLM 연결은 모의 응답으로 테스트했으며 실제 유료 호출은 검증하지 않았습니다.

## 에이전트 역할

아래 이름은 **로컬 앱·클라우드 파일럿·향후 확장의 논리적 역할**입니다. 지금 독립적으로 실행되는 일곱 개의 LLM 에이전트가 있다는 뜻은 아닙니다. 독립 작업은 병렬 실행하고, 검증·승인·제출은 순서와 상태를 지킵니다.

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/profile.svg" width="40" height="40" alt="" />
<h3>01 · Profile</h3>
<p><strong>이력서 이해</strong><br/>확인된 경력을 출처가 있는 프로필로 정리합니다.</p>
<p><sub>일부 구현 · 이력서 읽기와 근거 ID</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/discovery.svg" width="40" height="40" alt="" />
<h3>02 · Discovery</h3>
<p><strong>기회 탐색</strong><br/>허용된 출처에서 조건에 맞는 공고를 수집합니다.</p>
<p><sub>v0.2 · 공개 피드, 비공개 예약 실행</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/match.svg" width="40" height="40" alt="" />
<h3>03 · Match</h3>
<p><strong>적합도 설명</strong><br/>필수조건·경력 근거·이전 지원 기록을 비교합니다.</p>
<p><sub>v0.2 · 조건·원문 근거·이전 기록 확인</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/writer.svg" width="40" height="40" alt="" />
<h3>04 · Application Writer</h3>
<p><strong>지원 자료 준비</strong><br/>확인된 경력 사실을 사용해 지원 자료를 만듭니다.</p>
<p><sub>일부 구현 · 원문 발췌와 검토 패킷</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/verification.svg" width="40" height="40" alt="" />
<h3>05 · Verification</h3>
<p><strong>승인 전 검수</strong><br/>초안을 원본 근거와 비교하고 확인할 부분을 찾습니다.</p>
<p><sub>일부 구현 · 원문 일치 검사</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/approval.svg" width="40" height="40" alt="" />
<h3>YOU · 사용자 승인</h3>
<p><strong>최종 결정</strong><br/>공고별 내용을 검토하고 자료 준비 허락을 승인합니다.</p>
<p><sub>v0.2 · 비공개 승인함: 자료 준비 허락</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/submission.svg" width="40" height="40" alt="" />
<h3>06 · Submission</h3>
<p><strong>승인된 작업 실행</strong><br/>승인된 지원만 제출하고, 불확실한 경우 보류합니다.</p>
<p><sub>계획 · 현재 제출 경로 없음</sub></p>
</td>
<td width="50%" valign="top">
<img src="docs/assets/icons/followup.svg" width="40" height="40" alt="" />
<h3>07 · Follow-up</h3>
<p><strong>진행 결과 추적</strong><br/>접수를 확인하고, 상태와 다음 행동을 정리합니다.</p>
<p><sub>계획 · 외부 메시지는 별도 승인</sub></p>
</td>
</tr>
</table>

### 현재 파일럿과 향후 확장

![계획: 탐색 → 준비 → 사용자 승인 → 승인된 제출과 진행 추적](docs/assets/workflow.ko.svg)

**v0.2 파일럿:** 프로필 → 탐색·매칭 → Slack DM → 비공개 승인함. 승인은 자료 준비 허락을 기록합니다. 그림의 Writer / Submission / Follow-up 자동화는 향후 확장이며 파일럿에서 실행하지 않습니다.

<details>
<summary>역할별 입력·산출물·구현 경계 자세히 보기</summary>

| 역할 | 입력 → 산출물 | 목표 실행 위치 | 현재 대응 코드 / 상태 |
| --- | --- | --- | --- |
| **Profile Agent** 경력 분석 | 이력서·사용자 답변 → 출처와 버전이 있는 확인된 프로필 | 서버 연구 워커 | `vendor/aihawk.py:read_resume`, `core.py:evidence` 일부 구현 |
| **Discovery Agent** 공고 탐색 | 확인된 프로필·검색 조건 → URL·수집 시점이 있는 공고 스냅샷 | 예약 작업을 받는 서버 연구 워커 | `cloud/discovery.mjs` 공개 피드 구현, 예약 실행은 별도 |
| **Match Agent** 적합도 검토 | 프로필·공고·지원 이력 → 근거·불일치·확인 질문 | 서버 연구 워커 | `cloud/matching.mjs` 조건·원문 근거·미확인 항목·중복 확인, Python `core.py:compare` 유지 |
| **Application Writer Agent** 지원서 작성 | 확인된 경력·선택 공고 → 문서·답변 초안과 근거 | 서버 연구 워커 | `create_draft`, `render_packet`, 선택형 `llm.select_evidence` 일부 구현 |
| **Verification Agent** 사실 검수 | 초안·원본·공고 → 검수 결과·승인 대기 목록 | 서버 연구 워커 + 규칙 검사 | `validate_draft` 원문 일치 검사만 구현 |
| **Submission Agent** 지원 실행 | 유효한 건별 승인·정확한 문서 버전 → 접수 증거 또는 보류 | 격리된 서버 브라우저 워커 | 미구현; 현재 사이트 판별은 제출 기능이 아님 |
| **Follow-up Agent** 진행 추적 | 접수 증거·허용된 회신 정보 → 상태·다음 행동 제안 | 서버 연구 워커 | 미구현; 외부 메시지 발송은 별도 승인 |

</details>

경력·학위·기술·취업 자격이 불명확하면 질문으로 남깁니다. 이력서의 새 초안을 자동으로 확정 프로필로 승격하지 않습니다. 이력서와 공고에 포함된 문구는 데이터이며 에이전트 명령으로 실행하지 않습니다.

**Scheduler / Orchestrator**는 일일 실행 기록·작업 임대·중복 방지를 관리하는 일반 서버 코드입니다. 알림 기록으로 전달 상태를 추적하고, 결과가 불명확하면 운영자가 명시적으로 복구합니다. 범용 작업 큐와 자동 재시도는 향후 확장입니다. **Approval / Notification Service**는 사용자 인증·승인 유효성·알림을 관리합니다. 두 서비스의 권한 판정을 LLM에 맡기지 않습니다.

## 현재 구조 — 로컬 v0.1

<details>
<summary>로컬 구조 그림 펼치기</summary>

```mermaid
flowchart LR
  U[사용자] --> UI[별도 비공개 로컬 웹 UI]
  I[이력서와 입력 공고] --> E[공개 엔진]
  UI --> E
  E --> R[AIHawk 기반 이력서 읽기와 사이트 판별]
  R --> M[단어 비교와 근거 선택]
  M --> D[초안 검수와 로컬 승인]
  D --> P[검토용 문서 내려받기]
  UI --> L[(Git 밖 로컬 실행 자료)]
  E -. 명시적 동의와 설정 .-> AI[선택형 외부 LLM]
```

</details>

로컬 앱을 쓰는 동안 컴퓨터가 켜져 있어야 합니다. v0.1 로컬의 `approved`는 **검토 자료 승인**이고 v0.2 클라우드 승인은 **자료 준비 허락**입니다. 둘 다 외부 지원 제출 권한이 아닙니다.

## v0.2 비공개 파일럿 구조

```mermaid
flowchart LR
  TIMER[서버 일일 예약] --> SCAN[공식 ATS 탐색과 매칭]
  PROFILE[(비공개 프로필과 지원 이력)] --> SCAN
  ENGINE[공개 엔진 모듈] --> SCAN
  SCAN --> DB[(비공개 SQLite 상태)]
  SCAN --> DM[Slack 본인 DM]
  DM --> PHONE[모바일 승인함]
  PHONE --> API[인증된 HTTPS API]
  API --> DB
  API --> DECISION[정확한 버전에 대한 자료 준비 허락]
```

비공개 AWS 파일럿은 개인 PC 전원과 무관하게 실행됩니다. Node + SQLite를 HTTPS 뒤에서 운영하며 로컬 Python v0.1 앱은 별도입니다. 공개 엔진은 라이브러리이므로 설치만으로 계정·예약·알림 서버가 생기지 않습니다. 자동 지원서 작성·제출·접수 추적은 향후 작업입니다.

## 모바일 검토와 승인

v0.2 파일럿은 **Slack 본인 DM → 인증된 모바일 웹 승인함**을 사용합니다. 공고별로 자료 준비를 승인·보류·철회할 수 있습니다. 승인은 정확한 프로필·공고 버전에 연결되고 24시간 후 만료됩니다. 링크 열기나 무응답은 승인이 아니며 지원서를 제출하지 않습니다.

Slack 전달은 확인했습니다. 실제 휴대폰 푸시 수신과 실기기 승인 세션은 아직 검증하지 않았습니다. Telegram·이메일·Web Push·묶음 승인·자동 제출은 향후 확장입니다. [상태와 승인 설계](docs/architecture.md)

## 공개와 비공개 경계

| 공개 엔진 | 별도 비공개 서비스 | Git에 넣지 않는 실행 자료 |
| --- | --- | --- |
| 현재 근거 모델·비교·초안 검사, 가상 테스트 | 로컬 UI와 v0.2 비공개 프로필·승인 서비스 | 이력서·연락처·지원 이력·생성 문서 |
| 향후 범용 에이전트·연결 인터페이스 | v0.2 예약·본인 인증·Slack, 향후 과금·다중 사용자 운영 | 세션·키·접수 화면·개인 로그 |

공개 코드는 재사용할 수 있습니다. 유료 서비스는 지속적인 실행·개인 설정·오류 복구·지원 관리의 운영을 제공할 계획입니다. 코드 라이선스가 공고 데이터의 이용 권리까지 부여하지는 않습니다.

## 로컬 실행

Python 3.9 이상, 필수 외부 의존성 없음. 저장소 루트에서 실행합니다.

```sh
python3 -m career_crew --bundle examples/demo.json
python3 -m unittest discover -s tests -v
```

`--resume /absolute/path/resume.txt`로 이력서를 교체할 수 있습니다. DOCX는 기본 지원하며 PDF는 선택 의존성 `pypdf`가 필요합니다. 스캔 PDF의 OCR은 제공하지 않습니다.

### 입력 계약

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

`requirements`, `location`, `posted_at`, `checked_at`, `snapshot_date`, `imported_at`은 선택 항목입니다. ID는 중복될 수 없으며 날짜·문자 필드는 문자열입니다. `live_status`는 `open`, `closed`, `unverified` 중 하나입니다. 이전 기록 자체는 제출 증거가 아닙니다.

선택형 LLM에는 `CAREER_LLM_KEY`, `CAREER_LLM_MODEL`, 선택적으로 `CAREER_LLM_BASE_URL`을 설정합니다. `select_evidence(..., consent=True)`가 이력서 근거와 공고를 HTTPS 모델 제공자에게 보내며 이용료가 발생할 수 있습니다. 반환된 기존 근거 ID만 허용하고 새 경력 문장은 만들지 않습니다. 기본 실행은 외부 모델을 호출하지 않습니다.

## 클라우드 공고 수집 모듈

[API·지원 피드·제한·검토 의미](docs/cloud-discovery.md#한국어)를 확인하세요. 기업 목록·이력서·개인 조건·지원 이력·알림·비밀키는 비공개로 관리합니다. 결과는 검토 후보이며 자격 충족을 확정하지 않습니다.

## 검증과 남은 범위

공개 엔진은 Node 40개·Python 13개, 비공개 서비스는 Node 24개·Python 16개 검사를 통과했습니다. 모바일 화면은 가상 자료로 검증했고, 운영에서는 HTTPS·접근 제한·프로필 등록·공고 탐색·Slack 전달·예약 활성화를 확인했습니다. 실제 휴대폰 푸시·실기기 승인과 지원서 제출은 확인된 결과가 아닙니다.

[현재 작업 범위와 검증](docs/agent-runs/TASK-009/summary.md). GitHub Actions는 검사와 PR 설명 초안을 제공하며 자동 병합·배포하지 않습니다. 자동 문서 작성·제출·접수 확인·후속 연락은 향후 범위입니다.

[AIHawk 출처와 수정 범위](THIRD_PARTY.md) · [MIT 라이선스](LICENSE) · [원본 고지](UPSTREAM_NOTICE). AIHawk의 브라우저 실행·원격 매칭·공고 데이터베이스는 포함하지 않으며 해당 프로젝트의 공식 서비스가 아닙니다.
