import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "devgig_session";
const SECRET = process.env.AUTH_SECRET || "dev-fallback-secret-change-me";

export interface SessionPayload {
  userId: string;
  username: string;
  role: string;
  exp: number;
}

function sign(data: string): string {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

export function createSessionToken(payload: {
  userId: string;
  username: string;
  role?: string;
}): string {
  const fullPayload: SessionPayload = {
    userId: payload.userId,
    username: payload.username,
    role: payload.role ?? "CODER",
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;

    const expected = sign(encoded);
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Partial<SessionPayload>;
    if (!parsed.exp || parsed.exp < Date.now() || !parsed.userId || !parsed.username) {
      return null;
    }

    return {
      userId: parsed.userId,
      username: parsed.username,
      role: parsed.role || "CODER",
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;