# `project.config.json` — the knobs (edit this, then run the flow)

This is the ONE file you change per run. Everything else (hooks, verify, deploy,
CI) reads from here. No code changes needed to switch stack, inputs, or target.

| Field | Values | Meaning |
|-------|--------|---------|
| `project.name` | string | App name; used for branch names, compose project, etc. |
| `inputs.mode` | `lld` \| `epic` | Generate from low-level designs, or from a higher-level epic. |
| `inputs.hld` / `lld` / `epics` | path | Where you drop the design docs / epic markdown. |
| `stack.source` | `none` \| stack key | For migrations: the stack you're moving FROM. `none` = greenfield. |
| `stack.target` | stack key | The stack to GENERATE. Must match a file in `config/stacks/<key>.json`. |
| `git.enabled` | bool | Auto-branch + commit per module. |
| `git.branchPrefix` | string | Branch naming, e.g. `feature/`. |
| `git.remote` | url | Optional push remote (leave empty for local-only). |
| `cicd.provider` | `github-actions` \| `none` | Which CI template to wire up. |
| `deploy.target` | `docker-compose` \| `local-process` \| `none` | Where the local deploy goes. |
| `deploy.healthcheck` | url | URL hit after deploy to confirm it's live. |
| `autonomy` | `gated` \| `semi-auto` | `gated` = you approve each phase. `semi-auto` = runs to PR. |
| `guardrails` | path | Points to the guardrails config. |

## Available stack keys (`config/stacks/`)
- `node-ts`  — Node + TypeScript (default)
- `python`   — Python (pytest / ruff / mypy)
- `java-maven` — Java + Maven

### Add a new stack
Copy any file in `config/stacks/`, rename to `<your-key>.json`, fill in the commands,
then set `stack.target` to that key. Nothing else changes.
