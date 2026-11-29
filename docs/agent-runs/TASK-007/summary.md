# Make the README English by default with a Korean edition

Readers currently encounter a single-language README. README.md now provides the English entry point, and README.ko.md provides the corresponding Korean edition. Both pages have an English / 한국어 language selector at the top.

Independent QA accepted content parity, original commands and reference destinations, language navigation, local links, Markdown structure, and the documentation-only diff. Career diagrams retain their topology with translated English labels. No application behavior changed, so runtime suites were not rerun locally. GitHub rendering is checked after publication; hosted checks, where configured, are reported separately.

This change targets `codex/task-006-agent-architecture`. It does not merge, deploy, change repository visibility, or translate other project documents. The project owner makes the final merge decision.
