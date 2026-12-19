#!/usr/bin/env node
// layoutkit token-budget: estimates how much context the skill costs an agent per task.
// Estimate = characters / 4, close enough for English markdown to compare changes.
// Usage: node scripts/token-budget.mjs [--json]
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");
const tokens = (s) => Math.round(s.length / 4);

const skill = read("SKILL.md");
const description = (skill.match(/^description:\s*(.+)$/m) || [, ""])[1];
const body = skill.replace(/^---[\s\S]*?---\s*/, "");

const cost = { "description (always in context)": tokens(description), "SKILL.md body": tokens(body) };
const rule = (n) => (cost[`rules/${n}.md`] ??= tokens(read(`rules/${n}.md`)));

const base = ["slop-blocklist", "review-checklist"];
const scenarios = {
  "Small UI fix": base,
  "Landing page from scratch": [...base, "layout", "color", "typography", "components", "imagery"],
  "Build from design.md": [...base, "design-md", "layout", "components"],
  "App screen or dashboard": [...base, "app-screens", "components", "color", "typography"],
  "Everything loaded": [...base, "layout", "app-screens", "color", "typography", "components", "imagery", "design-md", "blender-lane"],
};

const rows = Object.entries(scenarios).map(([name, files]) => ({
  scenario: name,
  tokens: cost["SKILL.md body"] + files.reduce((sum, f) => sum + rule(f), 0),
}));

// What the studio hands to the agent: design.md alone, and the Master Prompt that wraps it.
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["data", "export"]) vm.runInContext(read(`studio/js/${f}.js`), ctx);
const LK = ctx.window.LK;
const designs = { "Default (Northwind)": LK.defaultState() };
for (const [k, t] of Object.entries(LK.TEMPLATES)) designs[t.label] = LK.fromTemplate(k);
const exports = Object.entries(designs).map(([name, st]) => ({
  design: name,
  designMd: tokens(LK.toDesignMd(st)),
  masterPrompt: tokens(LK.toMasterPrompt(st)),
}));

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ files: cost, scenarios: rows, exports }, null, 2));
} else {
  console.log("Per file (est. tokens)");
  for (const [f, t] of Object.entries(cost)) console.log(`  ${String(t).padStart(5)}  ${f}`);
  console.log("\nPer task, SKILL.md body + rule files loaded (est. tokens)");
  for (const r of rows) console.log(`  ${String(r.tokens).padStart(5)}  ${r.scenario}`);
  console.log("\nStudio exports (est. tokens): design.md / Master Prompt");
  for (const e of exports) console.log(`  ${String(e.designMd).padStart(5)} / ${String(e.masterPrompt).padStart(5)}  ${e.design}`);
}
