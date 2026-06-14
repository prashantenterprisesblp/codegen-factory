# Codegen Factory

A **parameterized, ready-to-run** Claude Code flow: drop in HLD/LLD docs (or an epic),
set the stack and target in one config file, and run one command to generate code,
verify it, wire CI, and deploy + smoke-test locally — with hard guardrails and human
gates at each phase.

> You change **`project.config.json`** and the **docs**. You do not edit the flow.

## One-time setup
1. Open Claude Code with **this folder** as the working directory (so `.claude/` is
   project-scoped):  `cd codegen-factory` then start Claude Code here.
2. Ensure **Node 18+** is installed (runs the verify/deploy scripts + hooks):
   `node --version`.
3. `git init` if you want auto-branching/commits (`git.enabled: true`).

## Per-run: just change parameters, then run
1. **Pick the stack** — set `stack.target` in `project.config.json` to a key in
   `config/stacks/` (`node-ts`, `python`, `java-maven`, or add your own). See
   `config/CONFIG.md` for every field.
2. **Feed the design** — drop your docs in:
   - `docs/lld/<module>.lld.md`  (set `inputs.mode: "lld"`), and/or
   - `docs/hld/<system>.hld.md`  (architecture rules), or
   - `docs/epics/<name>.epic.md` (set `inputs.mode: "epic"` to decompose first).
   Templates are in each folder — keep the headings; the agents parse them.
3. **Set deploy + autonomy** — `deploy.target` (`docker-compose` / `local-process` /
   `none`), `deploy.healthcheck` URL, and `autonomy` (`gated` / `semi-auto`).
4. **Run the flow** — in Claude Code:  `/factory`
   (single module: `/gen-from-lld <module>`).

That's it. The flow reads the config and runs:
**parse → implement → test → verify → review → (CI) → deploy → smoke test**,
stopping at each gate for your approval in `gated` mode.

## What enforces quality (guardrails)
| Guardrail | Where | Effect |
|-----------|-------|--------|
| Protected paths | `.claude/hooks/protect-paths.mjs` + `config/guardrails.json` | Agents can't edit factory config/docs/infra — app code only. |
| Auto-format | `.claude/hooks/format-lint.mjs` | Every edited file is formatted. |
| Verify-on-stop | `scripts/stop-verify.mjs` (toggle in guardrails) | A turn can't end on a broken build. |
| Canonical verify | `scripts/verify.mjs` | Same lint+typecheck+build+test for agent, hook, and CI. |
| Adversarial review | `reviewer` agent | Diff checked vs contract before commit. |
| Permissions | `.claude/settings.json` | Denies force-push, reading secrets, etc. |

## Scaling to many modules (after one works)
Once a single module runs clean via `/factory`, fan out in parallel:
> "Run the `codegen-factory` workflow with args `["orders","payments","auth"]`."
Each module is implemented in its own git worktree, then verified + reviewed.
(See `workflows/factory.workflow.js`.)

## Switching stack mid-stream
Change `stack.target` → done. `verify.mjs`, the format hook, CI, and deploy all read
it. If a stack you need isn't in `config/stacks/`, copy one and fill in the commands.

## Layout
```
project.config.json     <- THE knobs (edit per run)
config/CONFIG.md        <- field reference
config/stacks/*.json    <- per-stack commands (verify sequence, format, start)
config/guardrails.json  <- protected paths, denied commands, toggles
docs/{hld,lld,epics}/   <- drop your design docs here (templates included)
.claude/agents/*.md     <- design-parser, implementer, test-author, verifier, reviewer, deployer
.claude/commands/*.md   <- /factory, /gen-from-lld
.claude/hooks/*.mjs     <- hard guardrails (protect-paths, format-lint)
.claude/settings.json   <- hooks + permissions wiring
scripts/*.mjs           <- verify, deploy-local, stop-verify (config-driven)
workflows/*.js          <- parallel fan-out workflow
cicd/                   <- github-actions.yml + docker-compose.yml templates
CLAUDE.md               <- constitution loaded into every session
```
