"use server";

import { revalidatePath } from "next/cache";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import { requireSuperAdminSession, type AdminRole } from "@/lib/adminAuth";

const ALLOWED_ROLES: AdminRole[] = ["super_admin", "gerencia", "admin", "recepcion"];

export async function loginAdminAction(email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { success: false, error: "Ingresa tu correo electrónico y contraseña." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      return { success: false, error: "Correo o contraseña incorrectos." };
    }

    const role = data.user.app_metadata?.role;
    if (typeof role !== "string" || !ALLOWED_ROLES.includes(role as AdminRole)) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Tu cuenta no tiene permisos para acceder al Panel del Taller.",
      };
    }

    revalidatePath("/admin");
    return { success: true };
  } catch (err) {
    console.error("Supabase login error:", err);
    return {
      success: false,
      error: "No se pudo conectar con el servicio de autenticación. Revisa las variables de Supabase.",
    };
  }
}

export async function logoutAdminAction() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch (err) {
    console.error("Supabase logout error:", err);
  }
  revalidatePath("/admin");
  return { success: true };
}

// --- SUPER ADMIN ONLY: Manage Workshop Staff Accounts in Supabase Auth ---

export async function listTeamUsersAction() {
  try {
    await requireSuperAdminSession();
    const adminClient = createSupabaseAdminClient();
    const { data, error } = await adminClient.auth.admin.listUsers({ perPage: 100 });
    if (error) {
      return { success: false, data: [], error: error.message };
    }

    const staff = (data.users || [])
      .filter((u) => {
        const r = u.app_metadata?.role;
        return typeof r === "string" && ALLOWED_ROLES.includes(r as AdminRole);
      })
      .map((u) => ({
        id: u.id,
        email: u.email || "",
        name:
          (typeof u.user_metadata?.name === "string" && u.user_metadata.name) ||
          (u.email ? u.email.split("@")[0] : "Usuario"),
        role: (u.app_metadata?.role as AdminRole) || "recepcion",
        createdAt: u.created_at,
        lastSignInAt: u.last_sign_in_at || null,
      }));

    return { success: true, data: staff };
  } catch (error) {
    console.error("Error listing team users:", error);
    return { success: false, data: [], error: "No autorizado" };
  }
}

export async function createTeamUserAction(input: {
  email: string;
  password: string;
  name: string;
  role: AdminRole;
}) {
  try {
    await requireSuperAdminSession();
    const cleanEmail = input.email.trim().toLowerCase();
    if (!cleanEmail || input.password.length < 6) {
      return {
        success: false,
        error: "Ingresa un correo válido y una contraseña de al menos 6 caracteres.",
      };
    }

    const adminClient = createSupabaseAdminClient();
    const { data, error } = await adminClient.auth.admin.createUser({
      email: cleanEmail,
      password: input.password,
      email_confirm: true,
      app_metadata: { role: input.role },
      user_metadata: { name: input.name.trim() || cleanEmail.split("@")[0] },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin");
    return { success: true, data: { id: data.user?.id } };
  } catch (error) {
    console.error("Error creating team user:", error);
    return { success: false, error: "No se pudo crear el usuario." };
  }
}

export async function deleteTeamUserAction(userId: string) {
  try {
    const me = await requireSuperAdminSession();
    if (me.id === userId) {
      return { success: false, error: "No puedes eliminar tu propia cuenta Super Admin." };
    }

    const adminClient = createSupabaseAdminClient();
    const { error } = await adminClient.auth.admin.deleteUser(userId);
    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    console.error("Error deleting team user:", error);
    return { success: false, error: "No se pudo eliminar el usuario." };
  }
}
