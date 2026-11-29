# Make agent roles visible in the bilingual README

Readers currently have to scan dense tables to understand the agent team. The English and Korean READMEs now introduce the seven logical roles with original icons, concise cards, and a highlighted human approval step. Local review capabilities and planned server capabilities are labeled separately. A localized hero and workflow illustration make the entry point easier to scan; detailed mappings and architecture remain available in native disclosure sections.

Validation: original commands, JSON examples, and Mermaid blocks are preserved; local links and safe self-contained SVGs were checked. Independent documentation QA and visual review results are recorded in `docs/agent-runs/TASK-008/conversation.md`. Local visual previews covered desktop light/dark and a 390-pixel Korean mobile layout. Actual GitHub rendering is verified after publication. No executable code changed, so runtime suites were not rerun.

This documentation-only PR is stacked on `codex/task-007-bilingual-readme`. It changes neither agent behavior nor deployment status. The project owner decides whether to merge. Automated server search, mobile approval, and application submission remain planned functionality.
