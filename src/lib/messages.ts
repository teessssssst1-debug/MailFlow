import { v4 as uuidv4 } from "uuid";
import recipientsFixture from "@/fixtures/recipients.json";
import type { ComposeFormValues } from "@/lib/schemas";
import { validateBulkRecipients } from "@/lib/recipients";
import type { EmailMessage } from "@/types/email";

export function createMessageId(): string {
  return `MSG-${uuidv4().slice(0, 8).toUpperCase()}`;
}

export function formatQueuedTime(date = new Date()): string {
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

interface KnownRecipient {
  name: string;
  email: string;
}

export function resolveRecipientName(email: string): string {
  const match = (recipientsFixture as KnownRecipient[]).find(
    (r) => r.email.toLowerCase() === email.toLowerCase(),
  );
  return match?.name ?? email.split("@")[0];
}

export function buildMessageFromForm(
  values: ComposeFormValues,
  now = new Date(),
): EmailMessage | { error: string } {
  const iso = now.toISOString();
  const queuedTime = formatQueuedTime(now);

  if (values.mode === "single") {
    const email = values.recipient.trim();
    return {
      id: createMessageId(),
      recipient: {
        name: resolveRecipientName(email),
        email,
      },
      subject: values.subject.trim(),
      category: values.category,
      mode: values.mode,
      status: "Queued",
      createdAt: iso,
      events: [{ status: "Queued", time: queuedTime }],
    };
  }

  const { valid, invalid } = validateBulkRecipients(values.bulkRecipients);
  if (invalid.length > 0) {
    return {
      error: `Invalid email address${invalid.length > 1 ? "es" : ""}: ${invalid.join(", ")}`,
    };
  }
  if (valid.length === 0) {
    return { error: "At least one valid recipient is required." };
  }

  const displayRecipient =
    valid.length === 1 ? valid[0] : `${valid.length} recipients (bulk)`;

  return {
    id: createMessageId(),
    recipient: {
      name: displayRecipient,
      email: valid[0],
    },
    subject: values.subject.trim(),
    category: values.category,
    mode: values.mode,
    status: "Queued",
    createdAt: iso,
    events: [{ status: "Queued", time: queuedTime }],
  };
}
