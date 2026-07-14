import { z } from "zod";

export const emailAddressSchema = z.string().trim().email();

const SPLIT_PATTERN = /[\n,;]+/;

/** Split newline/comma/semicolon separated recipient text */
export function splitRecipientText(text: string): string[] {
  return text
    .split(SPLIT_PATTERN)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/** For bulk recipient text and validate */
export function validateBulkRecipients(text: string): {
  valid: string[];
  invalid: string[];
} {
  const entries = splitRecipientText(text);
  const valid: string[] = [];
  const invalid: string[] = [];

  for (const entry of entries) {
    const parsed = emailAddressSchema.safeParse(entry);
    if (parsed.success) {
      valid.push(parsed.data);
    } else {
      invalid.push(entry);
    }
  }

  return { valid, invalid };
}

/** Parse CSV content for bulk recipients with header row with email or just email list*/

export function parseCsvRecipients(csv: string): {
  valid: string[];
  invalid: string[];
} {
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { valid: [], invalid: [] };
  }

  const firstLine = lines[0];
  const headers = firstLine.split(",").map((h) => h.trim().toLowerCase());
  const emailIndex = headers.indexOf("email");

  const rows =
    emailIndex >= 0
      ? lines.slice(1).map((line) => line.split(",")[emailIndex]?.trim() ?? "")
      : lines.flatMap((line) => line.split(",").map((cell) => cell.trim()));

  const valid: string[] = [];
  const invalid: string[] = [];

  for (const entry of rows) {
    if (!entry) continue;
    const parsed = emailAddressSchema.safeParse(entry);
    if (parsed.success) {
      valid.push(parsed.data);
    } else {
      invalid.push(entry);
    }
  }

  return { valid, invalid };
}

export function mergeUniqueEmails(
  existing: string[],
  incoming: string[],
): string[] {
  const seen = new Set(existing.map((e) => e.toLowerCase()));
  const merged = [...existing];
  for (const email of incoming) {
    const key = email.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(email);
    }
  }
  return merged;
}
