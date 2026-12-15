import { describe, expect, it } from "vitest";
import { labelFor, parseEnum, parsePositiveInt } from "@/lib/params";

describe("labelFor", () => {
  it("formats enum values", () => {
    expect(labelFor("LOWER_PRIMARY")).toBe("Lower Primary");
  });
});

describe("parseEnum", () => {
  it("accepts allowed values and rejects others", () => {
    expect(parseEnum("BOYS", ["BOYS", "GIRLS"] as const)).toBe("BOYS");
    expect(parseEnum("UNISEX", ["BOYS", "GIRLS"] as const)).toBeUndefined();
  });
});

describe("parsePositiveInt", () => {
  it("parses positive whole numbers", () => {
    expect(parsePositiveInt("32")).toBe(32);
    expect(parsePositiveInt("32.5")).toBeUndefined();
    expect(parsePositiveInt("-1")).toBeUndefined();
  });
});
