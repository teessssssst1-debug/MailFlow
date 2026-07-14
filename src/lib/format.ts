import type { EmailMessage, EmailStatus } from "@/types/email";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Relative time with absolute fallback for older dates */
export function formatRelativeTime(
  iso: string,
  now = Date.now(),
): string {
  const then = new Date(iso).getTime();
  const diffSec = Math.round((then - now) / 1000);
  const abs = Math.abs(diffSec);

  if (abs < MINUTE) return "just now";
  if (abs < HOUR) {
    const m = Math.round(abs / MINUTE);
    return diffSec < 0 ? `${m} min ago` : `in ${m} min`;
  }
  if (abs < DAY) {
    const h = Math.round(abs / HOUR);
    return diffSec < 0 ? `${h} hr ago` : `in ${h} hr`;
  }
  if (abs < WEEK) {
    const d = Math.round(abs / DAY);
    return diffSec < 0 ? `${d} day${d === 1 ? "" : "s"} ago` : `in ${d} days`;
  }
  return formatDateTime(iso);
}

export function filterMessages(
  messages: EmailMessage[],
  status: EmailStatus | "all",
  query: string,
): EmailMessage[] {
  const normalized = query.trim().toLowerCase();
  return messages.filter((msg) => {
    const matchesStatus = status === "all" || msg.status === status;
    const matchesSearch =
      normalized === "" ||
      msg.recipient.email.toLowerCase().includes(normalized) ||
      msg.recipient.name.toLowerCase().includes(normalized);
    return matchesStatus && matchesSearch;
  });
}
