import { describe, expect, it } from "vitest";
import {
  parseCsvRecipients,
  splitRecipientText,
  validateBulkRecipients,
} from "@/lib/recipients";

describe("splitRecipientText", () => {
  it("splits on commas and newlines", () => {
    expect(splitRecipientText("a@x.com\nb@y.com, c@z.com")).toEqual([
      "a@x.com",
      "b@y.com",
      "c@z.com",
    ]);
  });
});

describe("validateBulkRecipients", () => {
  it("separates valid and invalid emails", () => {
    const result = validateBulkRecipients("good@mail.com, not-an-email");
    expect(result.valid).toEqual(["good@mail.com"]);
    expect(result.invalid).toEqual(["not-an-email"]);
  });
});

describe("parseCsvRecipients", () => {
  it("reads email column from header row", () => {
    const csv = "name,email\nJane,jane@example.com\nJohn,john@example.com";
    expect(parseCsvRecipients(csv).valid).toEqual([
      "jane@example.com",
      "john@example.com",
    ]);
  });

  it("parses single-column csv", () => {
    expect(parseCsvRecipients("a@x.com\nb@y.com").valid).toEqual([
      "a@x.com",
      "b@y.com",
    ]);
  });
});
