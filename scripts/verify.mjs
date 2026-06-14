#!/usr/bin/env node
/**
 * Canonical verify pipeline. Reads project.config.json -> target stack ->
 * runs the verifySequence (install/lint/typecheck/build/test) in order.
 * Exit 0 = all passed; non-zero = first failing step. Used by the verifier
 * agent, the Stop hook, and CI — identical everywhere.
 */
import { execSync } from "node:child_process";
import { loadConfig } from "./lib/config.mjs";

function run(label, cmd, root) {
  process.stdout.write(`\n=== ${label}: ${cmd} ===\n`);
  execSync(cmd, { stdio: "inherit", cwd: root });
}

try {
  const { ROOT, stack, stackKey } = loadConfig();
  process.stdout.write(`verify | stack=${stackKey} (${stack.name})\n`);

  const seq = stack.verifySequence || ["build", "test"];
  for (const step of seq) {
    const cmd = stack.commands?.[step];
    if (!cmd) {
      process.stdout.write(`(skip ${step}: no command defined)\n`);
      continue;
    }
    run(step, cmd, ROOT);
  }
  process.stdout.write("\nVERIFY: PASS\n");
  process.exit(0);
} catch (err) {
  process.stderr.write(`\nVERIFY: FAIL — ${err?.message || err}\n`);
  process.exit(1);
}
