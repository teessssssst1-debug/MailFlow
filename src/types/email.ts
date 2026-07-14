export type EmailStatus =
  | "Queued"
  | "Sent"
  | "Delivered"
  | "Opened"
  | "Clicked"
  | "Bounced";

export type EmailCategory = "transactional" | "marketing";

export type EmailMode = "single" | "bulk";

export interface Recipient {
  name: string;
  email: string;
}

export interface TimelineEvent {
  status: EmailStatus;
  time: string;
}

export interface EmailMessage {
  id: string;
  recipient: Recipient;
  subject: string;
  category: EmailCategory;
  mode: EmailMode;
  status: EmailStatus;
  createdAt: string;
  bounceReason?: string;
  events: TimelineEvent[];
}