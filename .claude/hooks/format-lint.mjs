#!/usr/bin/env node
/**
 * PostToolUse hook (matcher: Edit|Write).
 * Auto-formats the file that was just edited, using the target stack's format command.
 * Non-blocking: always exits 0; just reports.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();

function readStdin() {
  try { return readFileSync(0, "utf8"); } catch { return ""; }
}

function main() {
  let payload = {};
  try { payload = JSON.parse(readStdin() || "{}"); } catch {}
  const filePath = payload?.tool_input?.file_path || payload?.tool_input?.path;
  if (!filePath) process.exit(0);

  try {
    const cfg = JSON.parse(readFileSync(resolve(ROOT, "project.config.json"), "utf8"));
    const stackKey = cfg?.stack?.target;
    const stack = JSON.parse(
      readFileSync(resolve(ROOT, `config/stacks/${stackKey}.json`), "utf8")
    );
    const fmt = stack?.commands?.format;
    if (!fmt) process.exit(0);
    execSync(`${fmt} "${filePath}"`, { stdio: "ignore", cwd: ROOT, timeout: 60000 });
    process.stderr.write(`formatted: ${filePath}\n`);
  } catch {
    // formatting is best-effort; never block the turn on it
  }
  process.exit(0);
}
main();
