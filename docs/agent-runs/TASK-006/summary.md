# Define server-side career agents and mobile batch approvals

The README previously described only the local pilot, leaving future agent responsibilities and laptop-off operation unclear. This change defines seven logical agent roles and separates them from scheduling, approval and notification services.

- Adds current-local and planned-cloud Mermaid diagrams directly to README, plus a detailed approval-state diagram.
- Proposes server-owned scheduled research and isolated browser execution, an authenticated mobile approval inbox, and configurable Telegram/Slack/email/PWA notifications.
- Specifies per-item version-bound batch consent, expiry and revocation, canonical job duplicate protection and reconciliation of uncertain submissions.
- Preserves the public-code/private-service/runtime-data boundary and existing local startup instructions.

Validation: independent QA accepted the documentation against current source; relative links, JSON examples, Markdown/Mermaid structure and privacy checks passed. Application tests were not rerun because only Markdown changes. Mermaid rendering and planned cloud behavior were not exercised.

This PR is stacked on `codex/task-005-job-agent-mvp` (PR #1) so its diff contains documentation only. No agent runtime, scheduled job, notification connection, automatic application, permission change, merge or deployment is included. GitHub CI remains inactive.
