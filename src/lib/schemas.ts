import { z } from "zod";
import { emailAddressSchema, validateBulkRecipients } from "@/lib/recipients";

const emailStatusSchema = z.enum([
  "Queued",
  "Sent",
  "Delivered",
  "Opened",
  "Clicked",
  "Bounced",
]);

const emailCategorySchema = z.enum(["transactional", "marketing"]);

const emailModeSchema = z.enum(["single", "bulk"]);

const recipientSchema = z.object({
  name: z.string(),
  email: z.string().email(),
});

const timelineEventSchema = z.object({
  status: emailStatusSchema,
  time: z.string(),
});

export const emailMessageSchema = z.object({
  id: z.string(),
  recipient: recipientSchema,
  subject: z.string(),
  category: emailCategorySchema,
  mode: emailModeSchema,
  status: emailStatusSchema,
  createdAt: z.string(),
  bounceReason: z.string().optional(),
  events: z.array(timelineEventSchema),
});

export const templateSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: emailCategorySchema,
  subject: z.string(),
  body: z.string(),
});

export const composeFormSchema = z
  .object({
    mode: emailModeSchema,
    category: emailCategorySchema,
    templateId: z.string(),
    recipient: z.string(),
    bulkRecipients: z.string(),
    subject: z.string().trim().min(1, "Subject is required"),
    body: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "single") {
      const email = data.recipient.trim();
      if (!email) {
        ctx.addIssue({
          code: "custom",
          message: "Recipient is required.",
          path: ["recipient"],
        });
        return;
      }
      const parsed = emailAddressSchema.safeParse(email);
      if (!parsed.success) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid email address.",
          path: ["recipient"],
        });
      }
    } else {
      const bulk = data.bulkRecipients.trim();
      if (!bulk) {
        ctx.addIssue({
          code: "custom",
          message: "At least one recipient is required.",
          path: ["bulkRecipients"],
        });
        return;
      }
      const { valid, invalid } = validateBulkRecipients(bulk);
      if (valid.length === 0) {
        ctx.addIssue({
          code: "custom",
          message:
            invalid.length > 0
              ? `Invalid email address${invalid.length > 1 ? "es" : ""}: ${invalid.join(", ")}`
              : "At least one valid recipient is required.",
          path: ["bulkRecipients"],
        });
      } else if (invalid.length > 0) {
        ctx.addIssue({
          code: "custom",
          message: `Invalid email address${invalid.length > 1 ? "es" : ""}: ${invalid.join(", ")}`,
          path: ["bulkRecipients"],
        });
      }
    }
  });

export type ComposeFormValues = z.infer<typeof composeFormSchema>;
