#!/usr/bin/env node
/**
 * PreToolUse hook (matcher: Edit|Write).
 * Blocks edits to protected paths listed in config/guardrails.json.
 * Reads the tool call JSON from stdin; exit 2 = block (stderr is shown to Claude).
 */
import { readFileSync } from "node:fs";
import { resolve, relative, sep } from "node:path";

const ROOT = process.cwd();

function readStdin() {
  try { return readFileSync(0, "utf8"); } catch { return ""; }
}

// minimal glob -> regex (supports ** , * and literal segments)
function globToRegex(glob) {
  let re = glob
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "::GLOBSTAR::")
    .replace(/\*/g, "[^/]*")
    .replace(/::GLOBSTAR::/g, ".*");
  return new RegExp("^" + re + "$");
}

function main() {
  const raw = readStdin();
  let payload = {};
  try { payload = JSON.parse(raw || "{}"); } catch { /* ignore */ }

  const filePath =
    payload?.tool_input?.file_path ||
    payload?.tool_input?.path ||
    payload?.file_path;
  if (!filePath) process.exit(0); // nothing to check

  let guardrails = { protectedPaths: [] };
  try {
    const cfg = JSON.parse(readFileSync(resolve(ROOT, "project.config.json"), "utf8"));
    const gp = typeof cfg.guardrails === "string" ? cfg.guardrails : "config/guardrails.json";
    guardrails = JSON.parse(readFileSync(resolve(ROOT, gp), "utf8"));
  } catch { process.exit(0); } // no guardrails config -> don't block

  const relPath = relative(ROOT, resolve(filePath)).split(sep).join("/");
  const matched = (guardrails.protectedPaths || []).find((p) =>
    globToRegex(p).test(relPath)
  );

  if (matched) {
    process.stderr.write(
      `BLOCKED by guardrails: "${relPath}" matches protected pattern "${matched}". ` +
        `The factory's own config/docs/infra are read-only to agents. ` +
        `If this edit is intentional, the human must make it or loosen config/guardrails.json.\n`
    );
    process.exit(2); // block the tool call
  }
  process.exit(0);
}
main();
