import { afterEach, describe, expect, it } from "vitest";
import { signSessionToken, verifySessionToken } from "@/lib/auth";

afterEach(() => {
  delete process.env.AUTH_SECRET;
});

describe("session sign/verify", () => {
  it("signs and verifies an admin session", async () => {
    process.env.AUTH_SECRET =
      "unit-test-secret-that-is-at-least-32-random-characters";
    const token = await signSessionToken();
    const payload = await verifySessionToken(token);
    expect(payload?.role).toBe("admin");
  });

  it("rejects a modified token", async () => {
    process.env.AUTH_SECRET =
      "unit-test-secret-that-is-at-least-32-random-characters";
    const token = await signSessionToken();
    expect(await verifySessionToken(`${token}x`)).toBeNull();
  });
});
