import crypto from "crypto";
import { cookies } from "next/headers";
import type { SessionUser, UserRole } from "./schemas";


export const SESSION_COOKIE_NAME = "djkn_kanwil_session";
const SESSION_TTL_SECONDS = 30 * 60;

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  throw new Error("Konfigurasi sesi belum lengkap.");
}

export function createSessionToken(role: UserRole, label: string, exp:number) {
  const iat = exp - SESSION_TTL_SECONDS;
  const payload: SessionUser & {iat:number} = {iat,
    role,
    label,
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return {token: `${encoded}.${sig}`, exp:payload.exp};
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token || token.split(".").length !== 2) return null;
  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");
    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionUser & {iat:number};
    if (!parsed || typeof parsed.exp !== "number") return null;
    const now = Math.floor(Date.now()/1000);
    if (!Number.isSafeInteger(parsed.iat) || parsed.iat > now ||
        parsed.exp !== parsed.iat + SESSION_TTL_SECONDS || parsed.exp <= now) return null;
    if (!["admin", "umum", "pkn", "lelang", "kihi", "kpknl"].includes(parsed.role)) return null;
    return parsed;
  } catch (err) {
    console.error("Gagal memverifikasi token sesi:", err);
    return null;
  }
}

export async function getSessionFromCookies(): Promise<SessionUser | null> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
