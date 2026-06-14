/** Shared config loader. Reads project.config.json + the selected stack + guardrails. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = process.cwd();

export function loadConfig() {
  const cfg = JSON.parse(readFileSync(resolve(ROOT, "project.config.json"), "utf8"));
  const stackKey = cfg?.stack?.target;
  if (!stackKey) throw new Error("project.config.json: stack.target is required");

  const stack = JSON.parse(
    readFileSync(resolve(ROOT, `config/stacks/${stackKey}.json`), "utf8")
  );

  const gpath = typeof cfg.guardrails === "string" ? cfg.guardrails : "config/guardrails.json";
  let guardrails = {};
  try { guardrails = JSON.parse(readFileSync(resolve(ROOT, gpath), "utf8")); } catch {}

  return { ROOT, cfg, stackKey, stack, guardrails };
}
