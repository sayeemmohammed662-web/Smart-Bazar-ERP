import { NextResponse } from "next/server";
import { readState, writeState, isAuthed } from "../../../lib/db";
import { seedState } from "../../../lib/seed";
export const dynamic = "force-dynamic";
const dbError = (e) => {
  console.error("db", e && e.message);
  return NextResponse.json(
    { error: "ডাটাবেসে সংযোগ হচ্ছে না। Render-এ DATABASE_URL ঠিক আছে কিনা দেখুন, তথ্য হারায়নি।" },
    { status: 500 }
  );
};
export async function GET(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "লগইন করুন" }, { status: 401 });
  try { return NextResponse.json(await readState()); } catch (e) { return dbError(e); }
}
export async function POST(req) {
  if (!isAuthed(req)) return NextResponse.json({ error: "লগইন করুন" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "ভুল তথ্য" }, { status: 400 });
  try {
    if (body.__reset) { const s = seedState(); await writeState(s); return NextResponse.json(s); }
    if (!Array.isArray(body.products)) return NextResponse.json({ error: "ভুল তথ্য" }, { status: 400 });
    await writeState(body);
    return NextResponse.json({ ok: true });
  } catch (e) { return dbError(e); }
}
