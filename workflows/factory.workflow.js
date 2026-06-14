export const meta = {
  name: 'codegen-factory',
  description: 'Fan out: implement -> test -> verify -> review each module from its LLD, in parallel.',
  phases: [
    { title: 'Implement' },
    { title: 'Verify' },
    { title: 'Review' },
  ],
}

// Pass the module list via the Workflow tool's `args`, e.g.:
//   args: ["orders", "payments", "auth"]
// (Each module must have docs/lld/<module>.lld.md present.)
// Run this only AFTER one module works end-to-end via the gated /factory flow.
// Each implementer runs in its own git worktree so parallel edits don't collide.

const modules = Array.isArray(args) ? args : (args?.modules ?? [])
if (!modules.length) {
  log('No modules passed in args. Provide e.g. args: ["orders","payments"].')
  return { error: 'no modules' }
}
log(`Factory fan-out over ${modules.length} module(s): ${modules.join(', ')}`)

const VERDICT = {
  type: 'object',
  properties: {
    pass: { type: 'boolean' },
    summary: { type: 'string' },
    issues: { type: 'array', items: { type: 'string' } },
  },
  required: ['pass', 'summary'],
}

const results = await pipeline(
  modules,
  // Stage 1 — implement + author tests for this module (isolated worktree)
  (mod) => agent(
    `Implement module "${mod}" strictly against docs/lld/${mod}.lld.md and the ` +
    `architecture rules in CLAUDE.md. Then write tests derived from its acceptance ` +
    `criteria. Do not touch other modules or any protected path. Report what you changed.`,
    { label: `impl:${mod}`, phase: 'Implement', isolation: 'worktree' }
  ).then((report) => ({ mod, report })),

  // Stage 2 — verify
  (prev, mod) => agent(
    `Run \`node scripts/verify.mjs\` for the work on module "${mod}". Report PASS/FAIL ` +
    `with the exact failing command + error on failure.`,
    { label: `verify:${mod}`, phase: 'Verify', schema: VERDICT }
  ).then((v) => ({ ...prev, verify: v })),

  // Stage 3 — adversarial review vs contract
  (prev, mod) => agent(
    `Adversarially review the diff for module "${mod}" against docs/lld/${mod}.lld.md ` +
    `(contract + acceptance criteria) and CLAUDE.md architecture rules. ` +
    `Default to pass=false if uncertain.`,
    { label: `review:${mod}`, phase: 'Review', schema: VERDICT }
  ).then((r) => ({ ...prev, review: r }))
)

const clean = results.filter(Boolean).filter((r) => r.verify?.pass && r.review?.pass)
const blocked = results.filter(Boolean).filter((r) => !(r.verify?.pass && r.review?.pass))
log(`Clean: ${clean.length}/${modules.length}. Needs work: ${blocked.map(b => b.mod).join(', ') || 'none'}`)
return { clean: clean.map(c => c.mod), blocked }
