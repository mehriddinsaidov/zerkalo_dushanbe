// Tajik phone numbers are stored as +992 followed by 9 digits, e.g. +992921234567.

export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("00992")) digits = digits.slice(2);
  if (digits.length === 9) digits = "992" + digits;
  if (digits.length === 12 && digits.startsWith("992")) return "+" + digits;
  return null;
}
