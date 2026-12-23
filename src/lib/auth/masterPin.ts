import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export const MASTER_COOKIE_NAME = "d20_master_session";
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 dias

export function getConfiguredMasterPin(): string {
  return (process.env.MASTER_PIN ?? "").trim();
}

export function isMasterPinEnabled(): boolean {
  return getConfiguredMasterPin().length > 0;
}

function getSigningSecret(): string {
  const pin = getConfiguredMasterPin();
  return crypto
    .createHash("sha256")
    .update(`d20-master-session-v1:${pin}`)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyMasterPin(inputPin: string): boolean {
  const expected = getConfiguredMasterPin();
  if (!expected) return true;
  return safeEqual(inputPin.trim(), expected);
}

export function createMasterSessionToken(): string {
  const exp = String(Date.now() + TOKEN_TTL_MS);
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyMasterSessionToken(token: string | undefined): boolean {
  if (!isMasterPinEnabled()) return true;
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`${expStr}.${nonce}`)
    .digest("hex");
  return safeEqual(sig, expectedSig);
}

export async function isMasterAuthorized(): Promise<boolean> {
  if (!isMasterPinEnabled()) return true;
  const store = await cookies();
  const token = store.get(MASTER_COOKIE_NAME)?.value;
  return verifyMasterSessionToken(token);
}

export async function requireMasterPage(nextPath = "/"): Promise<void> {
  if (!isMasterPinEnabled()) return;
  const ok = await isMasterAuthorized();
  if (!ok) {
    redirect(`/acesso-mestre?next=${encodeURIComponent(nextPath)}`);
  }
}

export async function requireMasterApi(): Promise<NextResponse | null> {
  if (!isMasterPinEnabled()) return null;
  const ok = await isMasterAuthorized();
  if (!ok) {
    return NextResponse.json(
      { error: "Acesso restrito ao Mestre. Informe o PIN primeiro." },
      { status: 401 }
    );
  }
  return null;
}
