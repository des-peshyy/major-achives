"use server";

import { createSession, verifyAdminPassword } from "@/lib/auth";
import { redirect } from "next/navigation";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = formData.get("password");

  if (typeof password !== "string" || !(await verifyAdminPassword(password))) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { error: "Wrong password. Please try again." };
  }

  await createSession();
  redirect("/admin/shoes");
}
