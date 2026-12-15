import { describe, expect, it } from "vitest";
import { formatPrice, slugify } from "@/lib/format";

describe("slugify", () => {
  it("creates a URL-safe slug", () => {
    expect(slugify("  Black & Brown School Shoe! ")).toBe("black-brown-school-shoe");
  });
});

describe("formatPrice", () => {
  it("formats whole KES prices", () => {
    expect(formatPrice(2500)).toContain("2,500");
  });
});
