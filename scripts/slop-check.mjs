#!/usr/bin/env node
// layoutkit slop-check: flags common AI-slop UI patterns. Zero dependencies.
// Usage: node scripts/slop-check.mjs [paths...] [--warn-only]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const EXTS = new Set([".css", ".scss", ".sass", ".less", ".html", ".htm", ".jsx", ".tsx", ".js", ".ts", ".vue", ".svelte", ".astro", ".mdx"]);
const MARKUP = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro", ".mdx"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "out", "coverage", "vendor"]);

const PURPLE_WORDS = /\b(purple|violet|indigo|fuchsia|magenta|orchid|plum)\b/i;
const TW_PURPLE_GRADIENT = /\b(from|via|to)-(purple|violet|indigo|fuchsia|pink)-\d{2,3}\b/;
const HYPE = /\b(unlock(?:s|ing)? the power|supercharg\w*|seamless(?:ly)?|revolutioni[sz]\w*|next-gen(?:eration)?|game[- ]?chang\w*|effortless(?:ly)?|elevate your|cutting[- ]edge|blazing(?:ly)? fast)\b/i;
const EMOJI = /\p{Extended_Pictographic}/u;

function hexToHsl(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split("").map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let hue = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: hue * 60, s, l };
}

function hasPurpleHex(text) {
  const hexes = text.match(/#[0-9a-f]{3,8}\b/gi) || [];
  return hexes.some((x) => {
    const { h, s } = hexToHsl(x);
    return h >= 250 && h <= 330 && s >= 0.35;
  });
}

// Each rule: id, level, test(line, ext) -> boolean, message
const RULES = [
  {
    id: "purple-gradient", level: "error",
    test: (l) => (/gradient\(/i.test(l) && (PURPLE_WORDS.test(l) || hasPurpleHex(l))) || TW_PURPLE_GRADIENT.test(l),
    msg: "Purple/violet gradient. Use a flat palette surface; get depth from tonal steps.",
  },
  {
    id: "gradient", level: "warn",
    test: (l) => /(linear|radial|conic)-gradient\(|\bbg-gradient-to-|\bbg-(linear|radial|conic)-/i.test(l),
    msg: "Gradient. Allowed only if design.md defines one.",
  },
  {
    id: "glassmorphism", level: "error",
    test: (l) => /backdrop-filter\s*:|\bbackdrop-blur(-\w+)?\b|-webkit-backdrop-filter/i.test(l),
    msg: "Glassmorphism (backdrop blur). Use an opaque surface with a 1px border.",
  },
  {
    id: "gradient-text", level: "error",
    test: (l) => /background-clip\s*:\s*text|\bbg-clip-text\b/i.test(l),
    msg: "Gradient text. Use the solid text color; emphasize with weight or size.",
  },
  {
    id: "glow", level: "error",
    test: (l) => /\bshadow-(purple|violet|indigo|fuchsia|pink|cyan|blue)-\d{2,3}\b|\bshadow-\[0_0_|drop-shadow-\[0_0_/.test(l) ||
      (/box-?shadow"?\s*:/i.test(l) && /\b0\s+0\s+\d{2,}px/.test(l) && !/rgba?\(\s*0\s*,\s*0\s*,\s*0|rgb\(0 0 0/.test(l)),
    msg: "Colored glow. Use no shadow, or one small neutral shadow on floating elements only.",
  },
  {
    id: "shadow-stack", level: "warn",
    test: (l) => /box-?shadow"?\s*:/i.test(l) && (l.split(/\)\s*,|px\s*,/).length > 3),
    msg: "Stacked box-shadow (3+ layers). Keep shadows to one neutral layer.",
  },
  {
    id: "big-radius", level: "warn",
    test: (l) => /border-radius\s*:\s*(2\d|[3-9]\d)px/i.test(l) || /\brounded-(2xl|3xl)\b/.test(l),
    msg: "Large radius (≥20px). Use the single radius token from design.md.",
  },
  {
    id: "emoji", level: "warn", markupOnly: true,
    test: (l) => EMOJI.test(l.replace(/[©®™]/g, "")),
    msg: "Emoji in UI markup. Use words.",
  },
  {
    id: "hype-copy", level: "warn", markupOnly: true,
    test: (l) => HYPE.test(l),
    msg: "Hype copy. Say what the product does in plain words.",
  },
  {
    id: "lorem", level: "warn", markupOnly: true,
    test: (l) => /lorem ipsum/i.test(l),
    msg: "Lorem ipsum. Write specific placeholder copy.",
  },
];

function walk(p, out) {
  let st;
  try { st = statSync(p); } catch { return; }
  if (st.isDirectory()) {
    for (const name of readdirSync(p)) if (!SKIP_DIRS.has(name)) walk(join(p, name), out);
  } else if (EXTS.has(extname(p).toLowerCase()) && !/\.min\.(css|js)$/.test(p)) out.push(p);
}

const args = process.argv.slice(2);
const warnOnly = args.includes("--warn-only");
const targets = args.filter((a) => !a.startsWith("--"));
if (targets.length === 0) targets.push(".");

const files = [];
for (const t of targets) walk(t, files);

let errors = 0, warnings = 0;
for (const file of files) {
  const ext = extname(file).toLowerCase();
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/slop-check-ignore/.test(line) || /slop-check-ignore-next/.test(lines[i - 1] || "")) return;
    for (const r of RULES) {
      if (r.markupOnly && !MARKUP.has(ext)) continue;
      if (r.id === "gradient" && RULES[0].test(line, ext)) continue; // already reported as purple
      if (!r.test(line, ext)) continue;
      r.level === "error" ? errors++ : warnings++;
      console.log(`${relative(process.cwd(), file)}:${i + 1}  ${r.level.padEnd(5)}  ${r.id.padEnd(16)} ${r.msg}`);
    }
  });
}

console.log(`\nslop-check: ${files.length} files, ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors > 0 && !warnOnly ? 1 : 0);
