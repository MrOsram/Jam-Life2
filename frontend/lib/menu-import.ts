import { enD } from "./format";
export function parseMenu(text: string) {
  const parts = enD(text.slice(0, 4000))
    .split(/[\n،؛.!]|(?<=تومان)\s+و\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const drafts: { name: string; price_toman: number; description: string }[] =
    [];
  const unresolved: string[] = [];
  for (const part of parts) {
    const match = part.match(
      /^([^\d-]{1,160}?)\s*[:：]?\s*([1-9]\d{0,9}|[1-9]\d{0,2}(?:[٬,]\d{3}){1,3})\s*(هزار)?\s*تومان$/,
    );
    if (!match) {
      unresolved.push(part);
      continue;
    }
    const name = match[1].trim();
    const price_toman =
      Number(match[2].replace(/[٬,]/g, "")) * (match[3] ? 1000 : 1);
    if (
      !name ||
      price_toman > 9999999999 ||
      drafts.some((d) => d.name === name) ||
      drafts.length >= 25
    ) {
      unresolved.push(part);
      continue;
    }
    drafts.push({ name, price_toman, description: "" });
  }
  for (const d of drafts) {
    const i = unresolved.findIndex(
      (s) => s.startsWith(d.name + " ") && !/\d/.test(s),
    );
    if (i >= 0)
      d.description = unresolved.splice(i, 1)[0].slice(d.name.length).trim();
  }
  return { drafts, unresolved };
}
