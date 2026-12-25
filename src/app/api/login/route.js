import { NextResponse } from "next/server";
import { ADMIN_EMAIL, ADMIN_PASS, authToken, isAuthed, dbStatus } from "../../../lib/db";
export const dynamic = "force-dynamic";
export async function GET(req) {
  const ok = isAuthed(req);
  return NextResponse.json(ok ? { ok, db: dbStatus() } : { ok });
}
export async function POST(req) {
  const { email, password } = await req.json().catch(() => ({}));
  if ((email || "").trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASS) {
    const r = NextResponse.json({ ok: true });
    r.cookies.set("sb_auth", authToken(), { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
    return r;
  }
  return NextResponse.json({ ok: false, error: "ইমেইল বা পাসওয়ার্ড ভুল" }, { status: 401 });
}
export async function DELETE() {
  const r = NextResponse.json({ ok: true });
  r.cookies.set("sb_auth", "", { httpOnly: true, path: "/", maxAge: 0 });
  return r;
}
