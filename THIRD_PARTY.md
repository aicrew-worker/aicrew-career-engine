# AIHawk provenance

Upstream: https://github.com/feder-cr/Jobs_Applier_AI_Agent
Pinned commit: `3cccf37c1a0567091d360b76e0c46366bc71e8e7`
License: MIT; upstream copyright retained in LICENSE. Upstream NOTICE retained in UPSTREAM_NOTICE.

`career_crew/vendor/aihawk.py` adapts `Plugin.matches` / `Plugin.form_url` from `src/aihawk/plugins.py` and `read_resume` from `src/aihawk/profile.py`. Changes: Python 3.9-compatible annotations, local ConfigError, lazy optional PDF dependency, strict UTF-8, reject HTML (avoids importing markup as candidate claims), safer error text. Plugin routing runs on every comparison; resume reader runs in CLI resume imports and private service bundle loading.

This is a focused derivative engine, not a full AIHawk fork. Upstream browser, telemetry, model gateway, scraping, published job library and application submission are not included. No claim is made that AIHawk's matching or browser automation is running. A separate local evidence matching module replaces remote model scoring for the initial pilot. Job data rights are separate from MIT; no upstream job database is redistributed.
