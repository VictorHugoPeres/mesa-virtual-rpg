import { NextRequest, NextResponse } from "next/server";
import {
  MASTER_COOKIE_NAME,
  createMasterSessionToken,
  isMasterPinEnabled,
  verifyMasterPin,
} from "@/lib/auth/masterPin";

export async function POST(req: NextRequest) {
  if (!isMasterPinEnabled()) {
    return NextResponse.json({ ok: true, pinEnabled: false });
  }

  try {
    const body = await req.json();
    const pin = typeof body?.pin === "string" ? body.pin : "";
    if (!verifyMasterPin(pin)) {
      return NextResponse.json({ error: "PIN inválido." }, { status: 401 });
    }

    const token = createMasterSessionToken();
    const isHttps = req.headers.get("x-forwarded-proto") === "https";
    const res = NextResponse.json({ ok: true, pinEnabled: true });
    res.cookies.set(MASTER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(MASTER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
