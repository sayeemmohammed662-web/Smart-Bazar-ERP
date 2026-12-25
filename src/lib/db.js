// স্থায়ী ডাটাবেস: DATABASE_URL থাকলে PostgreSQL (Neon) — সার্ভার ঘুমালেও/রিস্টার্ট
// হলেও তথ্য রিসেট হবে না। DATABASE_URL না থাকলে আগের মতো SQLite (data.db)।
// পুরো ERP স্টেট এক JSON হিসেবে kv টেবিলে থাকে, তাই পুরনো তথ্যও হুবহু চলবে।
import { DatabaseSync } from "node:sqlite";
import path from "path";
import crypto from "crypto";
import { seedState } from "./seed";

// DATABASE_URL নানা ফরম্যাটে আসতে পারে (Neon কনসোল থেকে মোবাইলে কপি-পেস্ট):
//   postgresql://user:pass@host/db?sslmode=require          (সাধারণ)
//   psql 'postgresql://...'  /  "postgresql://..."  /  DATABASE_URL=postgresql://...
//   PGHOST='...' PGDATABASE='...' PGUSER='...' PGPASSWORD='...'   (.env ধাঁচ)
//   host=... dbname=... user=... password=... sslmode=require      (keyword ধাঁচ)
// URL না হলে pg হোস্ট "base" বানিয়ে ENOTFOUND দেয় — তাই এখানে সব ফরম্যাট
// থেকে আসল postgresql:// URL বের করে দেওয়া হয়। কিছুই না মিললে "" ফেরত
// আসে, তখন অ্যাপ SQLite-তে চলে (সেটিংসে সতর্কবার্তা দেখাবে)।
function cleanDbUrl(raw) {
  if (!raw) return "";
  let s = String(raw).trim();
  if (!s) return "";
  if (!/postgres(?:ql)?:\/\//i.test(s) && /postgres(?:ql)?%3a%2f%2f/i.test(s)) {
    try { s = decodeURIComponent(s); } catch (e) {}
  }
  const validUrl = (u) => {
    if (!u) return "";
    u = u.replace(/[)\]}>,;.]+$/, "");
    try {
      const parsed = new URL(u);
      const host = parsed.hostname || "";
      // আসল হোস্টে ডট থাকবে (neon.tech) বা localhost/IP হবে; "base"-এর মতো
      // এক শব্দের হোস্ট মানে পার্সিং ভুল — বাতিল।
      if (!host || (host !== "localhost" && !host.includes("."))) return "";
      return u;
    } catch (e) { return ""; }
  };
  const extractUrl = (text) => {
    const m = text.match(/postgres(?:ql)?:\/\/[^\s'"`<>“”‘’]+/i);
    return m ? validUrl(m[0]) : "";
  };
  let url = extractUrl(s);
  if (url) return url;
  // মোবাইলে কপিতে URL-এর মাঝে লাইন/স্পেস ঢুকলে সব ফাঁক সরিয়ে আবার খোঁজা
  url = extractUrl(s.replace(/\s+/g, ""));
  if (url) return url;
  // PGHOST=... / host=... ধাঁচের key=value থেকে URL বানানো
  const kv = {};
  const kvRe = /([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(?:'([^']*)'|"([^"]*)"|([^\s;]+))/g;
  let m;
  while ((m = kvRe.exec(s)) !== null) {
    const key = m[1].toLowerCase();
    const val = (m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] || "")
      .replace(/^[`'"]+|[`'";,]+$/g, "");
    if (!(key in kv)) kv[key] = val;
  }
  const host = kv.pghost || kv.host || "";
  const user = kv.pguser || kv.user || kv.username || "";
  const pass = kv.pgpassword || kv.password || "";
  const dbname = kv.pgdatabase || kv.dbname || kv.database || "postgres";
  const port = kv.pgport || kv.port || "";
  const sslmode = kv.pgsslmode || kv.sslmode || "";
  if (host && (host === "localhost" || host.includes("."))) {
    const auth = user ? encodeURIComponent(user) + (pass ? ":" + encodeURIComponent(pass) : "") + "@" : "";
    const qs = sslmode ? "?sslmode=" + encodeURIComponent(sslmode) : "";
    url = validUrl("postgresql://" + auth + host + (port ? ":" + port : "") + "/" +
      encodeURIComponent(dbname) + qs);
    if (url) return url;
  }
  return "";
}

const DATABASE_URL = cleanDbUrl(process.env.DATABASE_URL);
export const DB_KIND = DATABASE_URL ? "postgres" : "sqlite";
// DATABASE_URL বসানো হয়েছে কিন্তু বোঝা যায়নি কিনা (সেটিংসে সতর্কবার্তার জন্য)
export const DB_URL_INVALID = !!process.env.DATABASE_URL && !DATABASE_URL;

// ---- PostgreSQL (Neon) ----
let pool;
let tableReady;
function getPool() {
  if (!pool) {
    // require: বিল্ডের সময় pg লোড/সংযোগ যেন না হয়, শুধু রানটাইমে প্রথম কোয়েরিতে
    const { Pool } = require("pg");
    const u = new URL(DATABASE_URL);
    const sslmode = (u.searchParams.get("sslmode") || "").toLowerCase();
    // pg-এর অচেনা প্যারামিটার সরিয়ে SSL নিজে ঠিক করা হয় (Neon-এ SSL লাগবেই)
    u.searchParams.delete("sslmode");
    u.searchParams.delete("channel_binding");
    const isLocal = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    pool = new Pool({
      connectionString: u.toString(),
      ssl: sslmode === "disable" || isLocal ? false : { rejectUnauthorized: false },
      max: 3,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
    });
    pool.on("error", (e) => console.error("pg pool", e.message));
  }
  return pool;
}
function ensureTable() {
  if (!tableReady) {
    tableReady = getPool()
      .query("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated_at TIMESTAMPTZ DEFAULT now())")
      .catch((e) => { tableReady = null; throw e; });
  }
  return tableReady;
}
async function pgRead() {
  await ensureTable();
  const r = await getPool().query("SELECT v FROM kv WHERE k='state'");
  return r.rows[0] ? JSON.parse(r.rows[0].v) : null;
}
async function pgWrite(s) {
  await ensureTable();
  await getPool().query(
    "INSERT INTO kv(k,v,updated_at) VALUES('state',$1,now()) ON CONFLICT(k) DO UPDATE SET v=EXCLUDED.v, updated_at=now()",
    [JSON.stringify(s)]
  );
}

// ---- SQLite (DATABASE_URL না থাকলে) ----
let db;
function getDb() {
  if (!db) {
    db = new DatabaseSync(path.join(process.cwd(), "data.db"));
    db.exec("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)");
  }
  return db;
}
function sqliteRead() {
  const row = getDb().prepare("SELECT v FROM kv WHERE k='state'").get();
  return row ? JSON.parse(row.v) : null;
}
function sqliteWrite(s) {
  getDb().prepare("INSERT INTO kv(k,v) VALUES('state',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(JSON.stringify(s));
}

// DATABASE_URL থাকলে PostgreSQL-এই পড়া/লেখা হবে। সংযোগ ব্যর্থ হলে চুপচাপ
// SQLite-তে লিখে তথ্য দুই জায়গায় ভাগ করা হবে না — ভুলটা দেখানো হবে,
// যাতে DATABASE_URL ঠিক করলেই আসল তথ্য ফিরে আসে, কিছু হারায় না।
export async function readState() {
  const s = DB_KIND === "postgres" ? await pgRead() : sqliteRead();
  if (s) return s;
  const seed = seedState();
  await writeState(seed);
  return seed;
}
export async function writeState(s) {
  if (DB_KIND === "postgres") await pgWrite(s);
  else sqliteWrite(s);
}
export function dbStatus() {
  return { kind: DB_KIND, permanent: DB_KIND === "postgres", urlInvalid: DB_URL_INVALID };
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
