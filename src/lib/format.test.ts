import { describe, expect, it } from "vitest";
import { filterMessages } from "@/lib/format";
import type { EmailMessage } from "@/types/email";

const messages: EmailMessage[] = [
  {
    id: "MSG-1",
    recipient: { name: "John Doe", email: "john@example.com" },
    subject: "Hello",
    category: "transactional",
    mode: "single",
    status: "Queued",
    createdAt: "2026-07-13T10:00:00Z",
    events: [],
  },
  {
    id: "MSG-2",
    recipient: { name: "Emma Watson", email: "emma@example.com" },
    subject: "Newsletter",
    category: "marketing",
    mode: "bulk",
    status: "Opened",
    createdAt: "2026-07-13T08:00:00Z",
    events: [],
  },
];

describe("filterMessages", () => {
  it("filters by status and search together", () => {
    expect(filterMessages(messages, "Opened", "emma")).toHaveLength(1);
    expect(filterMessages(messages, "Queued", "emma")).toHaveLength(0);
  });

  it("returns all when filters are empty", () => {
    expect(filterMessages(messages, "all", "")).toHaveLength(2);
  });
});
