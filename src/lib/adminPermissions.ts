export type AdminRole = "super_admin" | "gerencia" | "admin" | "recepcion";

export type AdminViewKey = "appointments" | "reports" | "services" | "showcase" | "damage";

export const ALLOWED_ROLES: AdminRole[] = [
  "super_admin",
  "gerencia",
  "admin",
  "recepcion",
];

export const ALL_ADMIN_VIEWS: AdminViewKey[] = [
  "appointments",
  "reports",
  "services",
  "showcase",
  "damage",
];

export const ADMIN_VIEW_META: Record<
  AdminViewKey,
  { label: string; shortLabel: string; description: string }
> = {
  appointments: {
    label: "Recepción y Agenda",
    shortLabel: "Agenda",
    description: "Calendario, reservas diarias, estados y nueva cita",
  },
  reports: {
    label: "Reportes BI",
    shortLabel: "Reportes BI",
    description: "Dashboard de consumo de aceite y exportables (solo lectura)",
  },
  services: {
    label: "Servicios y Precios",
    shortLabel: "Servicios",
    description: "Catálogo de servicios, precios referenciales y duraciones",
  },
  damage: {
    label: "Evaluación de Daños",
    shortLabel: "Daños",
    description: "Guía de precios DyP y Mecánica para evaluar daños, con carga manual de precios",
  },
  showcase: {
    label: "Fotos Web",
    shortLabel: "Fotos",
    description: "Reparaciones Antes/Después y galería de la página pública",
  },
};

export const DEFAULT_ROLE_VIEWS: Record<AdminRole, AdminViewKey[]> = {
  super_admin: ["appointments", "reports", "services", "showcase", "damage"],
  gerencia: ["reports"],
  recepcion: ["appointments"],
  admin: ["appointments", "services", "showcase", "damage"],
};

export function sanitizeViewPermissions(raw: unknown): AdminViewKey[] | null {
  if (!Array.isArray(raw)) return null;
  const clean = raw.filter(
    (item): item is AdminViewKey =>
      typeof item === "string" &&
      ALL_ADMIN_VIEWS.includes(item as AdminViewKey)
  );
  return Array.from(new Set(clean));
}

export function resolveAllowedViews(
  role: AdminRole,
  rawPermissions: unknown
): AdminViewKey[] {
  if (role === "super_admin") {
    return [...ALL_ADMIN_VIEWS];
  }
  const explicit = sanitizeViewPermissions(rawPermissions);
  if (explicit !== null) {
    return explicit;
  }
  return [...DEFAULT_ROLE_VIEWS[role]];
}
