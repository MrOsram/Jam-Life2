#!/usr/bin/env node
/* Auditable CSS quality metrics for the JAM design system.
   Run: npm run css:metrics
   Definitions:
   - !important: literal occurrences in app/globals.css.
   - colors: unique base RGB values in declaration values. Alpha variants of the
     same RGB count once, so transparency is not confused with a new color.
   - font sizes: unique resolved sizes. Token references resolve to their px
     value, and px/em/rem declarations collapse to the same scale. */

import fs from "node:fs";
import path from "node:path";

const file = path.join(process.cwd(), "app/globals.css");
const css = fs.readFileSync(file, "utf8");

const declarations = [...css.matchAll(/[a-zA-Z-]+\s*:\s*([^;{}]+)/g)].map((m) => m[1]);

const toBase = (raw) => {
  if (raw.startsWith("#")) {
    let h = raw.slice(1);
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    return `#${h.slice(0, 6).toLowerCase()}`;
  }
  const m = raw.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (!m) return null;
  return `#${[m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, "0")).join("")}`;
};

const colors = new Set();
const colorRe = /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|rgba?\([^)]*\)/g;
for (const value of declarations) {
  for (const literal of value.match(colorRe) || []) {
    const base = toBase(literal);
    if (base) colors.add(base);
  }
}

const TOKENS = { "var(--text-xs)": 12, "var(--text-sm)": 14, "var(--text-md)": 16, "var(--text-lg)": 20, "var(--text-xl)": 24, "var(--text-2xl)": 32 };
const sizes = new Set();
for (const m of css.matchAll(/font-size\s*:\s*([^;}!]+)/g)) {
  let v = m[1].trim().toLowerCase();
  const token = Object.keys(TOKENS).find((t) => v.includes(t));
  if (token) { sizes.add(TOKENS[token]); continue; }
  const px = v.match(/(-?[\d.]+)\s*(px|em|rem)/);
  if (px) sizes.add(Math.round(Number(px[1]) * (px[2] === "px" ? 1 : 16)));
}
const resolved = [...sizes].filter((n) => !Number.isNaN(n)).sort((a, b) => a - b);

const important = (css.match(/!important/g) || []).length;
const targets = { important: 50, colors: 60, fontSizes: 8 };
const results = [
  ["!important declarations", important, targets.important],
  ["unique colors (base RGB)", colors.size, targets.colors],
  ["unique font sizes (resolved)", resolved.length, targets.fontSizes],
];

console.log("CSS quality metrics — app/globals.css\n");
for (const [label, value, target] of results) {
  console.log(`${value < target ? "PASS" : "OVER"}  ${label}: ${value} (target < ${target})`);
}
console.log(`\nresolved font sizes: ${resolved.join(", ")}`);
console.log(`sample colors: ${[...colors].slice(0, 12).join(" ")} …`);

/* WCAG AA contrast for the semantic token pairs used by the shell. */
const luminance = (hex) => {
  const n = hex.replace("#", "");
  const channels = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const pairs = [
  ["light text / bg", "#0F1512", "#F4F6F4"],
  ["light muted / bg", "#3A463F", "#F4F6F4"],
  ["light subtle / bg", "#5A6760", "#F4F6F4"],
  ["white / brand", "#FFFFFF", "#166653"],
  ["success text / bg", "#14532D", "#E8F4ED"],
  ["warning text / bg", "#6B4508", "#FCF2DE"],
  ["error text / bg", "#7A2521", "#FBEDEC"],
  ["info text / bg", "#17456F", "#E9F1FA"],
  ["dark text / bg", "#ECF2EE", "#0E1512"],
  ["dark muted / bg", "#B5C2BB", "#0E1512"],
  ["dark subtle / bg", "#93A39B", "#0E1512"],
  ["dark brand / surface", "#6FC3A8", "#151E1A"],
  ["dark success text / bg", "#A7E4BD", "#152A1F"],
  ["dark warning text / bg", "#F0D19B", "#2E2617"],
  ["dark error text / bg", "#F6BDB9", "#33201F"],
  ["dark info text / bg", "#B7D5F4", "#152436"],
];
console.log("\nToken contrast (WCAG AA, target >= 4.5:1)\n");
let contrastOk = true;
for (const [label, fg, bg] of pairs) {
  const ratio = contrast(fg, bg);
  if (ratio < 4.5) contrastOk = false;
  console.log(`${ratio >= 4.5 ? "PASS" : "FAIL"}  ${label}: ${ratio.toFixed(2)}:1`);
}

if (process.argv.includes("--check")) {
  const over = results.filter(([, value, target]) => value >= target);
  if (over.length || !contrastOk) process.exit(1);
}
