// Money is stored as integers in diram (1 somoni = 100 diram). These helpers
// convert to and from what people type and read, without floating point.

// "1500", "1 500", "1500.5", "1500,50" -> diram. Returns null for anything else.
export function parseSomoni(input: string): number | null {
  const text = input.replace(/[\s ]/g, "").replace(",", ".");
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return null;
  const somoni = Number(match[1]);
  const diram = Number((match[2] ?? "").padEnd(2, "0"));
  return somoni * 100 + diram;
}

// 150050 -> "1 500,50 сомонӣ"; 150000 -> "1 500 сомонӣ". `unit` is the currency word for the page language.
export function formatSomoni(diram: number, unit = "сомонӣ"): string {
  const sign = diram < 0 ? "−" : "";
  const abs = Math.abs(diram);
  const whole = Math.trunc(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const rest = abs % 100;
  const fraction = rest === 0 ? "" : "," + rest.toString().padStart(2, "0");
  return `${sign}${whole}${fraction} ${unit}`;
}

// 150050 -> "1500,50" for a form field that parseSomoni reads back exactly.
export function somoniInputValue(diram: number): string {
  const rest = diram % 100;
  return `${Math.trunc(diram / 100)}${rest === 0 ? "" : "," + rest.toString().padStart(2, "0")}`;
}
