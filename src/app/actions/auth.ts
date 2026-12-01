"use server";

import { revalidatePath } from "next/cache";
import {
  clearAdminSession,
  createAdminSession,
  verifyAdminCredentials,
} from "@/lib/adminAuth";

export async function loginAdminAction(username: string, password: string) {
  if (!username.trim() || !password) {
    return { success: false, error: "Ingresa tu usuario y contraseña." };
  }

  const isValid = verifyAdminCredentials(username, password);
  if (!isValid) {
    // Small constant delay to discourage brute-force attempts
    await new Promise((r) => setTimeout(r, 400));
    return { success: false, error: "Usuario o contraseña incorrectos." };
  }

  await createAdminSession(username.trim());
  revalidatePath("/admin");
  return { success: true };
}

export async function logoutAdminAction() {
  await clearAdminSession();
  revalidatePath("/admin");
  return { success: true };
}
