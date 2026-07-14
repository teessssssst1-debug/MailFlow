import { SAMPLE_DATA } from "@/lib/sampleData";

const VARIABLE_PATTERN = /\{\{(\w+)\}\}/g;

export function extractVariables(text: string): string[] {
  const matches = text.matchAll(VARIABLE_PATTERN);
  const vars = new Set<string>();
  for (const match of matches) {
    vars.add(match[1]);
  }
  return [...vars];
}

export function renderTemplate(
  text: string,
  data: Record<string, string>,
): { rendered: string; missing: string[] } {
  const missing = new Set<string>();

  const rendered = text.replace(VARIABLE_PATTERN, (_, key: string) => {
    const value = data[key];
    if (value === undefined || value === "") {
      missing.add(key);
      return `{{${key}}}`;
    }
    return value;
  });

  return { rendered, missing: [...missing] };
}

export function getMissingTemplateVariables(
  subject: string,
  body: string,
): string[] {
  const previewSubject = renderTemplate(subject, SAMPLE_DATA);
  const previewBody = renderTemplate(body, SAMPLE_DATA);
  const vars = new Set<string>();

  for (const key of [
    ...previewSubject.missing,
    ...previewBody.missing,
    ...extractVariables(subject),
    ...extractVariables(body),
  ]) {
    if (!(key in SAMPLE_DATA) || SAMPLE_DATA[key] === "") {
      vars.add(key);
    }
  }

  return [...vars];
}
