// Writes a language pack in the house style: one key per line for menus and live text, one line per
// state for names and facts. Used by scripts that add keys to every pack (`tsx scripts/i18n-format.ts`
// with no arguments rewrites every pack in place, which is a no-op for tidy files).

import fs from "node:fs";
import path from "node:path";

const ORDER = ["review", "ui", "hello", "prompts", "capitalLine", "districtsWord", "places", "facts", "terms", "widget", "live", "sameAsEnglish"];
// Re-serialise inline values element by element so separators inside strings are never touched.
function oneLine(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(oneLine).join(", ")}]`;
  if (v && typeof v === "object") return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${oneLine(x)}`).join(", ")}}`;
  return JSON.stringify(v);
}

export function formatPack(pack: Record<string, unknown>): string {
  const keys = [...ORDER.filter((k) => k in pack), ...Object.keys(pack).filter((k) => !ORDER.includes(k))];
  const parts = keys.map((k) => {
    const v = pack[k];
    if (k === "places" || k === "facts") {
      const rows = Object.entries(v as Record<string, unknown>).map(([id, x]) => `  ${JSON.stringify(id)}: ${oneLine(x)}`);
      return ` ${JSON.stringify(k)}: {\n${rows.join(",\n")}\n }`;
    }
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const rows = Object.entries(v as Record<string, unknown>).map(([id, x]) => `  ${JSON.stringify(id)}: ${oneLine(x)}`);
      return ` ${JSON.stringify(k)}: {\n${rows.join(",\n")}\n }`;
    }
    return ` ${JSON.stringify(k)}: ${oneLine(v)}`;
  });
  return `{\n${parts.join(",\n")}\n}\n`;
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  const dir = path.resolve(import.meta.dirname, "../src/data/i18n");
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const p = path.join(dir, f);
    fs.writeFileSync(p, formatPack(JSON.parse(fs.readFileSync(p, "utf8"))));
  }
}
