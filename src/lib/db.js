// SQLite (Node-এর বিল্ট-ইন) — পুরো ERP স্টেট এক JSON হিসেবে থাকে
import { DatabaseSync } from "node:sqlite";
import path from "path";
import crypto from "crypto";
import { seedState } from "./seed";

let db;
function getDb() {
  if (!db) {
    db = new DatabaseSync(path.join(process.cwd(), "data.db"));
    db.exec("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)");
  }
  return db;
}
export function readState() {
  try {
    const row = getDb().prepare("SELECT v FROM kv WHERE k='state'").get();
    if (row) return JSON.parse(row.v);
  } catch (e) { console.error("db read", e.message); }
  const s = seedState();
  writeState(s);
  return s;
}
export function writeState(s) {
  getDb().prepare("INSERT INTO kv(k,v) VALUES('state',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(JSON.stringify(s));
}
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@smartbazar";
export const ADMIN_PASS = process.env.ADMIN_PASSWORD || "Admin@123";
export function authToken() {
  return crypto.createHash("sha256").update(ADMIN_EMAIL + ":" + ADMIN_PASS + ":" + (process.env.AUTH_SECRET || "smart-bazar")).digest("hex");
}
export function isAuthed(req) {
  const c = req.headers.get("cookie") || "";
  return c.split(";").some((p) => p.trim() === "sb_auth=" + authToken());
}
