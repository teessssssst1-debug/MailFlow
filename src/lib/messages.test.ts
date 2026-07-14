import { describe, expect, it } from "vitest";
import { buildMessageFromForm } from "@/lib/messages";
import type { ComposeFormValues } from "@/lib/schemas";

const base: ComposeFormValues = {
  mode: "single",
  category: "transactional",
  templateId: "",
  recipient: "",
  bulkRecipients: "",
  subject: "Hello",
  body: "Body",
};

describe("buildMessageFromForm", () => {
  it("creates a queued single message", () => {
    const result = buildMessageFromForm({
      ...base,
      recipient: "john@example.com",
    });
    expect("error" in result).toBe(false);
    if (!("error" in result)) {
      expect(result.status).toBe("Queued");
      expect(result.recipient.email).toBe("john@example.com");
    }
  });

  it("rejects bulk with invalid addresses", () => {
    const result = buildMessageFromForm({
      ...base,
      mode: "bulk",
      bulkRecipients: "bad-address",
    });
    expect(result).toEqual({
      error: "Invalid email address: bad-address",
    });
  });
});
