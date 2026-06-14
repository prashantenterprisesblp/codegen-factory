#!/usr/bin/env node
/**
 * Stop hook wrapper. Runs the full verify ONLY when guardrails.requireVerifyOnStop
 * is true (default keeps the interactive gated flow snappy; flip to true for
 * unattended / semi-auto runs so a turn cannot end on a broken build).
 * Exit 2 blocks the Stop (Claude must fix and continue).
 */
import { execSync } from "node:child_process";
import { loadConfig } from "./lib/config.mjs";

let guardrails = {};
try { ({ guardrails } = loadConfig()); } catch { process.exit(0); }

if (!guardrails.requireVerifyOnStop) process.exit(0);

try {
  execSync("node scripts/verify.mjs", { stdio: "inherit", cwd: process.cwd() });
  process.exit(0);
} catch {
  process.stderr.write(
    "\nStop blocked: verify did not pass. Fix build/tests before ending the turn " +
      "(or set requireVerifyOnStop=false in config/guardrails.json to disable).\n"
  );
  process.exit(2);
}
