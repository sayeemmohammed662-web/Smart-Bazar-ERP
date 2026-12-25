import { NextResponse } from "next/server";
import { readState, writeState, isAuthed } from "../../../lib/db";
import { seedState } from "../../../lib/seed";
export const dynamic = "force-dynamic";
export async function GET(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "লগইন করুন" }, { status: 401 });
  return NextResponse.json(readState());
}
export async function POST(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "লগইন করুন" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "ভুল তথ্য" }, { status: 400 });
  if (body.__reset) { const s = seedState(); writeState(s); return NextResponse.json(s); }
  if (!Array.isArray(body.products)) return NextResponse.json({ error: "ভুল তথ্য" }, { status: 400 });
  writeState(body);
  return NextResponse.json({ ok: true });
}
