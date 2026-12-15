import { describe, expect, it } from "vitest";
import { shoeSchema } from "@/lib/validators";

describe("shoeSchema", () => {
  it("accepts valid shoe input", () => {
    expect(
      shoeSchema.parse({
        name: "Black School Shoe",
        price: "2500",
        gender: "BOYS",
        color: "Black",
        fastening: "LACE",
      }),
    ).toMatchObject({ name: "Black School Shoe", price: 2500 });
  });

  it("rejects invalid shoe input", () => {
    expect(
      shoeSchema.safeParse({
        name: "X",
        price: "-1",
        gender: "UNISEX",
        color: "",
        fastening: "UNKNOWN",
      }).success,
    ).toBe(false);
  });
});
