# Add public feed discovery and evidence-based candidate screening

The public engine previously compared only supplied postings. It now retrieves explicitly configured Ashby, Greenhouse, and global Lever feeds and evaluates each posting using supplied preferences, exact resume excerpts, and application history. It returns review candidates with explicit unknowns; it does not submit applications or infer qualifications.

The modules run without dependencies in Node or Workers-compatible runtimes. Scheduling, profiles, notification routing, approval tokens, and credentials remain the private service's responsibility. Public fixtures and documentation contain only fictional profiles and configuration.

## Changes

- Strictly constructed official feed endpoints, rejected redirects, bounded response parsing, isolated source failures, stable IDs, and distinct publication/update/retrieval provenance.
- Fair employer selection, incremental result retention, and explicit truncation flags. Bounded descriptions require review of the full posting before approval.
- Explicit role/location/country/compensation filters, exact company salary-floor exceptions, configurable review notes, exact resume excerpts, and duplicate checks. Unknown dates/salary remain visible; citizenship/security requirements are held for review.
- English/Korean documentation and read-only GitHub Actions checks on branch pushes and PRs. CI displays this proposed PR text; it does not create comments, merge, or deploy.

## Validation

- `node --test tests/cloud/*.test.mjs cloud/tests/*.test.mjs`: 40 passed (32 Development, 8 independent QA).
- `python3 -m unittest discover -s tests -v`: 13 passed; existing Python API unchanged.
- `git diff --check`: passed.
- Independent QA reviewed the country ambiguity fix, timestamp boundaries, remote restrictions, salary uncertainty, duplicate aliases, exact excerpts, URL construction, and feed faults. Workflow review is recorded in the task conversation.

## Limits

Only configured supported boards are searched; Lever EU is unsupported. Requests are serial, responses bounded at 16 MB, and Lever limited to five pages. The global result limit applies before screening and may omit relevant jobs; partial runs must be labeled. A posting can close after retrieval. Most Greenhouse/Lever publication dates remain unknown. Lexical scores are not hiring probabilities. This public change does not verify a deployment, Slack delivery, application submission, or compatibility with Cloudflare's free-tier CPU/memory allowance. Hosting must be validated against the full private workload.
