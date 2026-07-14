import { describe, expect, it } from "vitest";
import { composeFormSchema } from "@/lib/schemas";

describe("composeFormSchema", () => {
  it("requires subject", () => {
    const result = composeFormSchema.safeParse({
      mode: "single",
      category: "transactional",
      templateId: "",
      recipient: "a@b.com",
      bulkRecipients: "",
      subject: "",
      body: "",
    });
    expect(result.success).toBe(false);
  });

  it("requires valid single recipient email", () => {
    const result = composeFormSchema.safeParse({
      mode: "single",
      category: "transactional",
      templateId: "",
      recipient: "not-email",
      bulkRecipients: "",
      subject: "Hi",
      body: "",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid bulk list", () => {
    const result = composeFormSchema.safeParse({
      mode: "bulk",
      category: "marketing",
      templateId: "",
      recipient: "",
      bulkRecipients: "a@x.com\nb@y.com",
      subject: "Hi",
      body: "Body",
    });
    expect(result.success).toBe(true);
  });
});
