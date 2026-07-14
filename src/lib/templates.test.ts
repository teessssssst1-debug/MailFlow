import { describe, expect, it } from "vitest";
import { renderTemplate, extractVariables, getMissingTemplateVariables } from "@/lib/templates";
import { SAMPLE_DATA } from "@/lib/sampleData";

describe("renderTemplate", () => {
  it("substitutes known variables", () => {
    const { rendered, missing } = renderTemplate(
      "Hello {{name}}, order {{orderId}}",
      SAMPLE_DATA,
    );
    expect(rendered).toBe("Hello Alex Johnson, order ORD-48291");
    expect(missing).toEqual([]);
  });

  it("leaves missing variables and reports them", () => {
    const { rendered, missing } = renderTemplate(
      "Coupon: {{coupon}}",
      SAMPLE_DATA,
    );
    expect(rendered).toBe("Coupon: {{coupon}}");
    expect(missing).toContain("coupon");
  });
});

describe("extractVariables", () => {
  it("returns unique variable names", () => {
    expect(extractVariables("{{name}} and {{name}} {{orderId}}")).toEqual([
      "name",
      "orderId",
    ]);
  });
});

describe("getMissingTemplateVariables", () => {
  it("flags coupon as missing from sample data", () => {
    expect(
      getMissingTemplateVariables("Sale", "Use {{coupon}} for {{name}}"),
    ).toEqual(["coupon"]);
  });
});
