import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminRole = "super_admin" | "gerencia" | "admin" | "recepcion";

export interface AdminSessionUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

const ALLOWED_ROLES: AdminRole[] = ["super_admin", "gerencia", "admin", "recepcion"];
const GERENCIA_ROLES: AdminRole[] = ["super_admin", "gerencia"];

function extractRole(user: {
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}): AdminRole | null {
  const appRole = user.app_metadata?.role;
  if (typeof appRole === "string" && ALLOWED_ROLES.includes(appRole as AdminRole)) {
    return appRole as AdminRole;
  }
  return null;
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  // Keep cookies() outside try/catch so Next.js 16 Partial Prerendering
  // cleanly hands the Suspense boundary to dynamic request streaming.
  const supabase = await createSupabaseServerClient();

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return null;
    }

    const role = extractRole(user);
    if (!role) {
      return null;
    }

    const displayName =
      (typeof user.user_metadata?.name === "string" && user.user_metadata.name.trim()) ||
      user.email.split("@")[0];

    return {
      id: user.id,
      email: user.email,
      name: displayName,
      role,
    };
  } catch (err) {
    console.error("Error verifying Supabase admin session:", err);
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSessionUser> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function requireGerenciaSession(): Promise<AdminSessionUser> {
  const session = await requireAdminSession();
  if (!GERENCIA_ROLES.includes(session.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function requireSuperAdminSession(): Promise<AdminSessionUser> {
  const session = await requireAdminSession();
  if (session.role !== "super_admin") {
    throw new Error("FORBIDDEN");
  }
  return session;
}
