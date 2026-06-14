---
description: Run the full HLD/LLD -> code -> verify -> deploy factory flow from project.config.json (gated).
---
You are the orchestrator. Read `project.config.json` and run the end-to-end flow.
Honor `autonomy`: if `gated`, STOP at each [GATE] for my approval; if `semi-auto`,
proceed through gates automatically and stop only before push/PR.

Optional argument (overrides config inputs for this run): $ARGUMENTS
(e.g. a single module name, or "epic: docs/epics/checkout.epic.md")

## Phase 0 — Preflight
- Read project.config.json + config/guardrails.json + the target stack file.
- Confirm the input docs exist (inputs.mode = lld -> docs/lld/*, epic -> docs/epics/*).
- Echo a summary: project, target stack, input mode, deploy target, autonomy.
- [GATE] Confirm before proceeding.

## Phase 1 — Parse / decompose
- Use the **design-parser** agent to produce module plans (contracts + acceptance
  criteria). If mode = epic, it decomposes the epic into modules first.
- [GATE] Approve the plan / module list.

## Phase 2 — Per module (loop)
For each approved module:
  a. **implementer** writes the code (PostToolUse hook auto-formats/lints each edit;
     PreToolUse hook blocks protected paths).
  b. **test-author** writes tests from the acceptance criteria.
  c. **verifier** runs `node scripts/verify.mjs`. On FAIL -> back to (a).
  d. **reviewer** reviews diff vs contract. On CHANGES-REQUESTED -> back to (a).
  e. If git.enabled: create branch `<branchPrefix><module>`, commit.
  - [GATE] Approve the module before commit (gated mode).

## Phase 3 — CI/CD wiring (first run only)
- If cicd.provider = github-actions and no workflow exists, copy cicd/github-actions.yml
  to .github/workflows/ci.yml (this is generated app infra, allowed).
- [GATE] Confirm.

## Phase 4 — Deploy + smoke test (local)
- **deployer** runs `node scripts/deploy-local.mjs` and checks deploy.healthcheck.
- Report how to reach the app.

## Phase 5 — Summary
- Modules done, verify status, deploy status, branches/commits, what's left.
- If git.remote is set and I approve, push. Otherwise stop local.

Always stop on the first red (verify fail, review block) and surface the real output.
