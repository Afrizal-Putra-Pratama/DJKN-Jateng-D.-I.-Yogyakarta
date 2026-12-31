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

function sha256Equal(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a, "utf8").digest();
  const hb = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyPortalPin(
  pin: string
): { ok: true; role: UserRole; label: string } | { ok: false; status: number; message: string } {
  const pinTable: Array<{ envVal: string; role: UserRole; label: string }> = [
    { envVal: process.env.PORTAL_PIN_ADMIN?.trim() ?? "", role: "admin", label: "Admin" },
    { envVal: process.env.PORTAL_PIN_UMUM?.trim() ?? "", role: "umum", label: "Bagian Umum" },
    { envVal: process.env.PORTAL_PIN_KIHI?.trim() ?? "", role: "kihi", label: "Bidang KIHI" },
    { envVal: process.env.PORTAL_PIN_LELANG?.trim() ?? "", role: "lelang", label: "Bidang Lelang" },
    { envVal: process.env.PORTAL_PIN_PKN?.trim() ?? "", role: "pkn", label: "Bidang PKN" },
    { envVal: process.env.PORTAL_PIN_KPKNL?.trim() ?? "", role: "kpknl", label: "KPKNL" },
  ];

  const configured = pinTable.filter((item) => item.envVal.length > 0);
  if (configured.length === 0) {
    return {
      ok: false,
      status: 500,
      message: "Konfigurasi PIN server belum diatur.",
    };
  }

  for (const entry of configured) {
    if (sha256Equal(pin, entry.envVal)) {
      return { ok: true, role: entry.role, label: entry.label };
    }
  }

  return {
    ok: false,
    status: 401,
    message: "PIN akses tidak sesuai.",
  };
}

export function createSessionToken(role: UserRole, label: string) {
  const iat = Math.floor(Date.now()/1000);
  const payload: SessionUser & {iat:number} = {iat,
    role,
    label,
    exp: iat + SESSION_TTL_SECONDS,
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
