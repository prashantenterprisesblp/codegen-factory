#!/usr/bin/env node
/**
 * Local deploy. Reads deploy.target from project.config.json:
 *   docker-compose -> docker compose up -d --build (uses cicd/docker-compose.yml)
 *   local-process  -> runs the stack's `start` command
 *   none           -> no-op
 * Then polls deploy.healthcheck until healthy (or times out).
 */
import { execSync, spawn } from "node:child_process";
import { loadConfig } from "./lib/config.mjs";

const { ROOT, cfg, stack } = loadConfig();
const target = cfg?.deploy?.target || "none";
const health = cfg?.deploy?.healthcheck;

function up() {
  if (target === "none") {
    console.log("deploy.target=none — nothing to deploy.");
    return false;
  }
  if (target === "docker-compose") {
    console.log("Deploying via docker compose…");
    execSync("docker compose -f cicd/docker-compose.yml up -d --build", {
      stdio: "inherit", cwd: ROOT,
    });
    return true;
  }
  if (target === "local-process") {
    const start = stack?.commands?.start;
    if (!start) throw new Error("stack has no `start` command for local-process deploy");
    console.log(`Starting local process: ${start}`);
    const [bin, ...args] = start.split(" ");
    const child = spawn(bin, args, { cwd: ROOT, detached: true, stdio: "ignore" });
    child.unref();
    return true;
  }
  throw new Error(`unknown deploy.target: ${target}`);
}

async function waitHealthy(url, attempts = 30, delayMs = 2000) {
  if (!url) { console.log("No healthcheck URL configured."); return; }
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url);
      const body = await res.text();
      if (res.ok) { console.log(`HEALTHY (${res.status}): ${body.slice(0, 200)}`); return; }
      console.log(`attempt ${i}: status ${res.status}`);
    } catch (e) {
      console.log(`attempt ${i}: not up yet (${e.code || e.message})`);
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`healthcheck never became healthy: ${url}`);
}

const deployed = up();
if (deployed) await waitHealthy(health);
console.log(deployed ? "DEPLOY: done" : "DEPLOY: skipped");
