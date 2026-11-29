# Career Crew Engine

[English](README.md) | **한국어**

![Career Crew: 현재는 로컬 검토, 서버 에이전트와 모바일 승인은 계획](docs/assets/hero.ko.svg)

이력서를 근거로 적합한 공고를 찾고, 지원 자료를 준비하며, 사용자가 승인한 지원을 추적하는 구직 에이전트의 공개 엔진입니다. **Python v0.1은 로컬 검토 도구입니다.** 새 `cloud/` 모듈은 설정된 공개 ATS 공고를 수집하고 이력서 근거와 조건을 비교합니다. 예약 실행·저장·모바일 승인·인증 정보는 별도로 배포하는 비공개 서비스가 담당하며, 이 저장소는 지원서를 제출하지 않습니다.

AIHawk에서 이력서 읽기와 채용 사이트 판별 모듈을 재사용했습니다. 전체 AIHawk 자동지원 시스템을 실행하는 포크는 아닙니다. 코드에는 MIT 라이선스를 적용하며 예제는 가상 데이터만 포함합니다.

## 현재 구현과 목표

<details>
<summary>현재 기능과 계획 기능 비교 보기</summary>

| 기능 | 현재 v0.1 | 다음 구현 |
| --- | --- | --- |
| 이력서 분석 | 텍스트 읽기, 근거 문장 ID 추출 | 사용자 확인을 거친 경력·조건 프로필 |
| 공고 탐색 | Ashby·Greenhouse·Lever 공개 피드 모듈, 입력 공고 비교 | 비공개 서버 서비스의 주기적 실행 |
| 매칭 | 단어 일치율, 근거 연결, 이전 기록 확인 | 필수조건 판별과 근거 기반 추천 |
| 지원서 작성 | 원문 경력 발췌와 검토 패킷 | 사실 검증을 거친 맞춤 이력서·답변 |
| 검토·승인 | 로컬 초안 검토·승인, 수정 시 승인 해제 | 모바일에서 선택한 지원 건 일괄 승인 |
| 제출·추적 | 미구현 | 허용된 채용 사이트 제출과 접수 확인 |
| LLM | 명시적 동의 후 기존 근거 ID 선택 기능 | 분석·작성 에이전트의 검증 가능한 출력 |

</details>

현재 점수는 합격 확률이나 자격 판정이 아닙니다. 연봉·지역·취업 자격 등 복합 조건은 수동 확인이 필요합니다. LLM 연결은 모의 응답으로 테스트했으며 실제 유료 호출은 검증하지 않았습니다.

## 에이전트 역할

아래 이름은 **목표 시스템의 논리적 역할**입니다. 지금 독립적으로 실행되는 일곱 개의 LLM 에이전트가 있다는 뜻은 아닙니다. 독립 작업은 병렬 실행하고, 검증·승인·제출은 순서와 상태를 지킵니다.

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
<p><sub>부분 구현 · 공개 피드, 예약 실행은 비공개 서비스</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/icons/match.svg" width="40" height="40" alt="" />
<h3>03 · Match</h3>
<p><strong>적합도 설명</strong><br/>필수조건·경력 근거·이전 지원 기록을 비교합니다.</p>
<p><sub>일부 구현 · 단어 비교와 이전 기록 확인</sub></p>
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
<p><strong>최종 결정</strong><br/>제출 전에 선택한 지원 건과 정확한 버전을 승인합니다.</p>
<p><sub>현재 · 자료 검토, 모바일 승인 단계는 계획</sub></p>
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

### 계획된 팀의 업무 흐름

![계획: 탐색 → 준비 → 사용자 승인 → 승인된 제출과 진행 추적](docs/assets/workflow.ko.svg)

**계획된 흐름:** Profile / Discovery / Match → Writer / Verification → **사용자가 선택한 버전 승인** → Submission / Follow-up. 운영 중인 서비스가 아닌 목표 설계 요약입니다.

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

**Scheduler / Orchestrator**는 예약·작업 분배·재시도·상태를 관리하는 일반 서버 코드입니다. **Approval / Notification Service**는 사용자 인증·승인 유효성·알림을 관리합니다. 두 서비스의 권한 판정을 LLM에 맡기지 않습니다.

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

로컬 앱을 쓰는 동안 컴퓨터가 켜져 있어야 합니다. 현재의 `approved`는 **검토 자료 승인**이며 외부 지원 제출 권한이 아닙니다.

## 목표 구조 — 컴퓨터를 꺼도 실행되는 서비스

<details>
<summary>목표 서버 구조 그림 펼치기</summary>

```mermaid
flowchart TB
  PHONE[모바일 웹 승인함 / 향후 PWA] --> API
  subgraph PRIVATE[비공개 서버 서비스 - 계획]
    API[인증된 서비스 API] --> DB[(프로필 버전과 작업 상태 DB)]
    API --> Q
    CLOCK[예약 스케줄러] --> Q[지속성 작업 큐]
    Q --> RW[연구 워커: Profile / Discovery / Match / Writer / Verification]
    RW --> INBOX[승인 대기함]
    INBOX --> N[알림 서비스]
    API --> GATE[건별 승인 검증]
    GATE --> SQ[제출 작업 큐]
    SQ --> BW[격리 브라우저 워커: Submission]
    BW --> F[접수 검증과 Follow-up]
    F --> DB
    F --> N
    RW --> DB
    API --> STORE[(비공개 문서 저장소)]
    BW --> STORE
    subgraph LIB[MIT 공개 소스 - 비공개 서버 안에서 실행]
      CORE[근거 모델 / 매칭 / 초안 검사 / 확장 계약]
    end
    RW --> CORE
  end
  BW --> ATS[허용된 기업 채용 사이트]
  N --> CHANNEL[사용자 선택: Telegram / Slack / 이메일 / Web Push]
  CHANNEL --> PHONE
```

</details>

여기서 공개 엔진은 **소스코드 공개 범위**이며 공개 API나 공개 데이터 서버가 아닙니다. 해당 라이브러리는 비공개 워커 안에서 실행하고, 개인 자료는 Git 밖의 비공개 저장소에 둡니다.

서버가 작업과 브라우저 세션을 소유하므로 개인 PC의 전원이나 데스크톱 세션에 의존하지 않습니다. 이는 배포 후의 목표 동작이며 현재 클라우드 서비스가 운영 중인 것은 아닙니다. 공개 엔진만 설치한다고 서버·알림·자동지원 서비스가 생기지 않습니다.

## 모바일 승인 추천

**모바일 웹 승인함을 기준 화면으로 두고, 개인용 Telegram 알림을 먼저 연결하는 방안**을 제안합니다. 업무용 Slack과 이메일도 같은 승인함으로 연결할 수 있습니다. 처음부터 네이티브 앱을 만들 필요는 없으며, 이후 PWA 알림을 추가합니다.

- 매일 정해진 시각에 후보를 묶어 알리고, 사용자가 문서·답변을 확인한 **선택한 5건만** 한 번에 승인하는 방식입니다. 숫자와 시간은 설정값입니다.
- 승인은 사용자·공고·프로필·문서 버전·만료 시점에 연결합니다. 내용이 바뀌면 다시 승인받으며, 무응답은 승인이 아닙니다.
- 메신저에는 최소 요약과 로그인된 승인함 링크를 보냅니다. 알림을 누르거나 링크를 열기만 해서는 승인되지 않습니다.
- CAPTCHA·새 로그인·필수 확인 선언이 필요하면 모바일에서 직접 처리할 수 있는 인계 화면을 제공하거나 보류합니다. 모든 사이트의 무인 제출을 보장하지 않습니다.
- 알림 전달 실패 시에도 승인 대기함에는 작업이 남습니다. 휴대폰 알림은 서버 작업 실행 장치가 아닙니다.

[전체 승인·운영 설계](docs/architecture.md) · [Telegram 버튼](https://core.telegram.org/bots/features) · [Slack 상호작용](https://docs.slack.dev/interactivity/handling-user-interaction/) · [iOS 홈 화면 웹앱 알림 조건](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)

## 공개와 비공개 경계

| 공개 엔진 | 별도 비공개 서비스 | Git에 넣지 않는 실행 자료 |
| --- | --- | --- |
| 현재 근거 모델·비교·초안 검사, 가상 테스트 | 현재 로컬 UI·상태 저장 | 이력서·연락처·지원 이력·생성 문서 |
| 향후 범용 에이전트·연결 인터페이스 | 향후 계정·서버 예약·승인·알림·과금·운영 | 세션·키·접수 화면·개인 로그 |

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

## 구현 순서와 검증

1. 서버 프로필·조건 관리, 허용된 출처의 예약 탐색과 중복 확인.
2. 모바일 승인함, 묶음 알림과 건별 버전 승인.
3. 제한된 채용 사이트부터 승인된 제출·접수 검증·실패 인계.
4. 회신·면접 준비·후속 관리 확장.

공개 엔진 검증 명령은 `node --test tests/cloud/*.test.mjs cloud/tests/*.test.mjs`, `python3 -m unittest discover -s tests -v`입니다. 로컬 테스트는 예약 서비스 배포나 지원 완료의 증거가 아닙니다. `.github/workflows/ci.yml`은 브랜치 푸시와 PR에서 Python·Node 검사를 하고 PR 설명 초안을 표시합니다. 자동 병합·배포는 수행하지 않으며 `docs/ci-templates/`는 비활성 참고 자료입니다.

[AIHawk 출처와 수정 범위](THIRD_PARTY.md) · [MIT 라이선스](LICENSE) · [원본 고지](UPSTREAM_NOTICE). AIHawk의 브라우저 실행·원격 매칭·공고 데이터베이스는 포함하지 않으며 해당 프로젝트의 공식 서비스가 아닙니다.
