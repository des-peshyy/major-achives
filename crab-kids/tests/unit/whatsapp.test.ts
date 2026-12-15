import { describe, expect, it } from "vitest";
import { buildWhatsAppLink } from "@/lib/whatsapp";

describe("buildWhatsAppLink", () => {
  it("encodes the shoe name and size", () => {
    const link = buildWhatsAppLink("Black & Brown Shoe", 32);
    expect(link).toContain("wa.me/");
    expect(link).toContain("text=");
    expect(link).toContain("Black%20%26%20Brown%20Shoe");
    expect(link).toContain("size%2032");
  });
});
