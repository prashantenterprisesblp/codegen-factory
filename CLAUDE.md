# Codegen Factory — project constitution

This repo turns HLD/LLD docs (or an epic) into tested, deployed code via a gated
agent flow. Read `project.config.json` first — it is the single source of truth for
stack, inputs, deploy target, and autonomy.

## How to run
- Full flow: `/factory` (reads config; honors `autonomy`).
- One module: `/gen-from-lld <module>`.
- Canonical checks: `node scripts/verify.mjs` (NEVER claim done until it exits 0).
- Local deploy: `node scripts/deploy-local.mjs`.

## Architecture rules (populated from the HLD — agents MUST obey)
- <Fill from docs/hld: layering, allowed dependencies, error/auth/logging rules.>

## Definition of Done (a module is NOT done until ALL hold)
- Implements its LLD contract exactly; no extra or changed public API.
- Tests written from the LLD acceptance criteria; all passing.
- `node scripts/verify.mjs` passes (lint + typecheck + build + test).
- Reviewer verdict is PASS.

## Hard guardrails (enforced by the harness, not by you)
- PreToolUse hook BLOCKS edits to protected paths (docs/, config/, .claude/, cicd/,
  scripts/, lockfiles, secrets). Agents write APPLICATION code only.
- PostToolUse hook auto-formats each edited file.
- Stop hook runs verify when `requireVerifyOnStop` is true.
Do not try to work around these — if you're blocked on a protected path, ask the human.

## Roles
design-parser (plan) -> implementer (code) -> test-author (tests) ->
verifier (verify.mjs) -> reviewer (adversarial) -> deployer (local deploy + healthcheck).
