import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "qm_admin_session";
const SESSION_DURATION_SEC = 60 * 60 * 24 * 7; // 7 days

function getAuthConfig() {
  const username = process.env.ADMIN_USER || "recepcion";
  const password = process.env.ADMIN_PASSWORD || "qm2026";
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    crypto
      .createHash("sha256")
      .update(`${username}:${password}:qm-talca-session-v1`)
      .digest("hex");
  return { username, password, secret };
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function verifyAdminCredentials(inputUser: string, inputPass: string): boolean {
  const { username, password } = getAuthConfig();
  const userOk = safeEqual(inputUser.trim().toLowerCase(), username.trim().toLowerCase());
  const passOk = safeEqual(inputPass, password);
  return userOk && passOk;
}

export async function createAdminSession(username: string): Promise<void> {
  const { secret } = getAuthConfig();
  const exp = Date.now() + SESSION_DURATION_SEC * 1000;
  const payloadB64 = Buffer.from(JSON.stringify({ user: username, exp }), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64, secret);
  const token = `${payloadB64}.${sig}`;

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SEC,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getAdminSession(): Promise<{ user: string } | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(COOKIE_NAME)?.value;
    if (!raw || !raw.includes(".")) return null;

    const [payloadB64, sig] = raw.split(".");
    if (!payloadB64 || !sig) return null;

    const { secret } = getAuthConfig();
    const expectedSig = signPayload(payloadB64, secret);
    if (!safeEqual(sig, expectedSig)) return null;

    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      user?: string;
      exp?: number;
    };

    if (!decoded.user || !decoded.exp || Date.now() > decoded.exp) {
      return null;
    }

    return { user: decoded.user };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<{ user: string }> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
