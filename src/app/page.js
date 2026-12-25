"use client";
import { useEffect, useMemo, useRef, useState } from "react";

const bn = (v) => String(v ?? "").replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const money = (v, cur = "৳") => cur + bn(Math.round(Number(v) || 0).toLocaleString("en-IN"));
const today = () => new Date().toISOString().slice(0, 10);
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const daysTo = (date) => Math.round((new Date(date) - new Date(today())) / 86400000);
const CATS = ["চাল-ডাল", "তেল-ঘি", "মুদি", "ডিম-দুধ", "মাংস-মাছ", "সবজি-ফল", "পানীয়", "স্ন্যাকস", "প্রসাধনী", "পরিষ্কার", "অন্যান্য"];
const EXP_CATS = ["দোকান ভাড়া", "বিদ্যুৎ বিল", "পরিবহন", "প্যাকেজিং", "ইন্টারনেট", "মেরামত", "বিজ্ঞাপন", "অন্যান্য"];
const THEMES = [
  ["green", "🟢 সবুজ", "linear-gradient(120deg,#052e16,#16a34a)"],
  ["blue", "🔵 নীল", "linear-gradient(120deg,#172554,#2563eb)"],
  ["purple", "🟣 বেগুনি", "linear-gradient(120deg,#2e1065,#8b5cf6)"],
  ["orange", "🟠 কমলা", "linear-gradient(120deg,#431407,#ea580c)"],
  ["rose", "🌸 গোলাপি", "linear-gradient(120deg,#4c0519,#e11d48)"],
  ["teal", "🩵 টিল", "linear-gradient(120deg,#042f2e,#14b8a6)"],
  ["dark", "🌙 ডার্ক", "linear-gradient(120deg,#030712,#374151)"],
];
const splitList = (s, fallback) => {
  const list = String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
  return list.length ? list : fallback;
};
// কাউন্টার POS সহায়ক: ওজন পণ্য, অফার দাম, পরিমাণের ফরম্যাট, EAN-13 বারকোড
const roundQty = (v) => Math.round((Number(v) || 0) * 1000) / 1000;
const fmtQty = (v) => bn(String(roundQty(v)));
const isWeighed = (p) => !!(p && p.weighed);
const effPrice = (p) => { const o = Number(p && p.offerPrice) || 0; const pr = Number(p && p.price) || 0; return o > 0 && o < pr ? o : pr; };
const CAT_ICONS = { "সব": "🛒", "⭐ বেশি বিক্রি": "⭐", "🏷️ অফার": "🏷️", "⚖️ ওজন পণ্য": "⚖️", "চাল-ডাল": "🍚", "তেল-ঘি": "🫒", "মুদি": "🧺", "ডিম-দুধ": "🥛", "মাংস-মাছ": "🥩", "সবজি-ফল": "🥬", "পানীয়": "🥤", "স্ন্যাকস": "🍪", "প্রসাধনী": "🧴", "পরিষ্কার": "🧹", "অন্যান্য": "📦" };
const catIcon = (c) => CAT_ICONS[c] || "📦";
const ean13Check = (base12) => { let sum = 0; for (let i = 0; i < 12; i++) sum += Number(base12[i]) * (i % 2 ? 3 : 1); return String((10 - (sum % 10)) % 10); };
const validEan13 = (code) => /^\d{13}$/.test(String(code || "")) && ean13Check(String(code).slice(0, 12)) === String(code)[12];
const genBarcode = (products, prefix) => {
  const used = new Set((products || []).map((x) => String(x.barcode)));
  let pre = String(prefix || "880").replace(/\D/g, "").slice(0, 6) || "880";
  for (let t = 0; t < 200; t++) {
    let base = pre;
    while (base.length < 12) base += Math.floor(Math.random() * 10);
    const code = base.slice(0, 12) + ean13Check(base.slice(0, 12));
    if (!used.has(code)) return code;
  }
  return pre + Date.now().toString().slice(-9);
};
// পুরনো ডাটায় নতুন ফিচারের ঘর না থাকলে ডিফল্ট বসে যায়
function normalize(d) {
  if (!d || typeof d !== "object") return d;
  d.settings = {
    shop: "স্মার্ট বাজার", tagline: "সুপার মার্কেট", address: "", phone: "", email: "", website: "",
    license: "", currency: "৳", vat: 0, footer: "ধন্যবাদ! আবার আসবেন।", theme: "green", logo: "🛒", logoImage: "",
    paymentInfo: "", terms: "", quoteTerms: "", defaultLow: 10, pointsRate: 100,
    counterNo: 1, cashierName: "", barcodePrefix: "880",
    categories: CATS.join(", "), units: "পিস, কেজি, গ্রাম, লিটার, প্যাকেট, বোতল, ডজন, বক্স, জার",
    expCats: EXP_CATS.join(", "), ...(d.settings || {}),
  };
  ["products", "suppliers", "customers", "employees", "sales", "purchases", "expenses",
    "salaryPayments", "payments", "quotations", "accounts", "cashEntries", "returns", "stockMoves",
    "orders", "cheques",
  ].forEach((k) => { if (!Array.isArray(d[k])) d[k] = []; });
  d.products.forEach((x) => { x.online = x.online !== false; x.mrp = x.mrp ?? x.price; x.wholesale = x.wholesale ?? x.price; x.hsn = x.hsn || ""; x.brand = x.brand || ""; x.taxRate = x.taxRate ?? ""; x.extra = x.extra || {}; x.barcode = String(x.barcode || ""); x.plu = x.plu || ""; x.offerPrice = x.offerPrice ?? ""; x.offerText = x.offerText || ""; x.buyQty = x.buyQty ?? ""; x.freeQty = x.freeQty ?? ""; x.favourite = !!x.favourite; if (x.weighed === undefined) x.weighed = (x.cat === "সবজি-ফল" || x.cat === "মাংস-মাছ") && (x.unit === "কেজি" || x.unit === "গ্রাম"); });
  [...d.customers, ...d.suppliers].forEach((x) => { x.trn = x.trn || ""; x.group = x.group || ""; x.shippingAddress = x.shippingAddress || ""; x.email = x.email || ""; x.extra = x.extra || {}; });
  if (!d.accounts.length) d.accounts = [
    { id: "acc-cash", name: "নগদ ক্যাশ", type: "নগদ", opening: 0 },
    { id: "acc-bkash", name: "বিকাশ", type: "মোবাইল ব্যাংকিং", opening: 0 },
    { id: "acc-bank", name: "ব্যাংক অ্যাকাউন্ট", type: "ব্যাংক", opening: 0 },
  ];
  return d;
}
const logStock = (d, pid, name, qty, kind, note) => {
  if (!Array.isArray(d.stockMoves)) d.stockMoves = [];
  d.stockMoves.unshift({ id: uid("stk"), date: today(), pid, name, qty, kind, note: note || "" });
};

const extraFields = (settings, kind) => splitList(kind === "party" ? settings.partyExtraFields : settings.itemExtraFields, []);
const downloadFile = (name, content, type = "text/csv;charset=utf-8") => {
  const blob = new Blob(["\ufeff" + content], { type });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
const csvCell = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
function parseCSV(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  const t = String(text || "").replace(/^\ufeff/, "");
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim()));
}
const addDays = (date, days) => { const d = new Date(date || today()); d.setDate(d.getDate() + (Number(days) || 0)); return d.toISOString().slice(0, 10); };
const nextInvNo = (data) => {
  const st = data.settings;
  if (st.invNoAuto === false) return (st.invNoPrefix || "INV-") + bn(data.sales.length + 1).replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
  const start = Number(st.invNoStart) || 10001;
  const prefix = st.invNoPrefix || "INV-";
  const used = data.sales.map((x) => parseInt(String(x.no || "").replace(prefix, ""), 10)).filter(Number.isFinite);
  return prefix + Math.max(start, ...(used.length ? used.map((x) => x + 1) : [start]));
};

// টাকার পরিমাণ কথায় (ইনভয়েসের জন্য)
const BN_ONES = ["শূন্য","এক","দুই","তিন","চার","পাঁচ","ছয়","সাত","আট","নয়","দশ","এগারো","বারো","তেরো","চৌদ্দ","পনেরো","ষোলো","সতেরো","আঠারো","ঊনিশ","বিশ","একুশ","বাইশ","তেইশ","চব্বিশ","পঁচিশ","ছাব্বিশ","সাতাশ","আটাশ","ঊনত্রিশ","ত্রিশ","একত্রিশ","বত্রিশ","তেত্রিশ","চৌত্রিশ","পঁয়ত্রিশ","ছত্রিশ","সাঁইত্রিশ","আটত্রিশ","ঊনচল্লিশ","চল্লিশ","একচল্লিশ","বিয়াল্লিশ","তেতাল্লিশ","চুয়াল্লিশ","পঁয়তাল্লিশ","ছেচল্লিশ","সাতচল্লিশ","আটচল্লিশ","ঊনপঞ্চাশ","পঞ্চাশ","একান্ন","বাহান্ন","তিপ্পান্ন","চুয়ান্ন","পঞ্চান্ন","ছাপ্পান্ন","সাতান্ন","আটান্ন","ঊনষাট","ষাট","একষট্টি","বাষট্টি","তেষট্টি","চৌষট্টি","পঁয়ষট্টি","ছেষট্টি","সাতষট্টি","আটষট্টি","ঊনসত্তর","সত্তর","একাত্তর","বাহাত্তর","তিয়াত্তর","চুয়াত্তর","পঁচাত্তর","ছিয়াত্তর","সাতাত্তর","আটাত্তর","ঊনআশি","আশি","একাশি","বিরাশি","তিরাশি","চুরাশি","পঁচাশি","ছিয়াশি","সাতাশি","আটাশি","ঊননব্বই","নব্বই","একানব্বই","বিরানব্বই","তিরানব্বই","চুরানব্বই","পঁচানব্বই","ছিয়ানব্বই","সাতানব্বই","আটানব্বই","নিরানব্বই"];
function bnWords(n) {
  n = Math.round(Number(n) || 0);
  if (n === 0) return "শূন্য";
  const parts = [];
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const hajar = Math.floor(n / 1000); n %= 1000;
  const sho = Math.floor(n / 100); n %= 100;
  if (crore) parts.push(bnWords(crore) + " কোটি");
  if (lakh) parts.push(BN_ONES[lakh] + " লাখ");
  if (hajar) parts.push(BN_ONES[hajar] + " হাজার");
  if (sho) parts.push(BN_ONES[sho] + " শত");
  if (n) parts.push(BN_ONES[n]);
  return parts.join(" ");
}

function Barcode({ code, h = 44 }) {
  const bars = [];
  let x = 0;
  const s = String(code || "0");
  for (let i = 0; i < s.length; i++) {
    const d = s.charCodeAt(i) % 10;
    const w1 = 1 + (d % 3), w2 = 1 + ((d * 7) % 3);
    bars.push(<rect key={i + "a"} x={x} y={0} width={w1} height={h} fill="#111" />); x += w1 + 1;
    bars.push(<rect key={i + "b"} x={x} y={0} width={w2} height={h} fill="#111" />); x += w2 + 2;
  }
  return (
    <span style={{ display: "inline-block", textAlign: "center" }}>
      <svg width={x} height={h} style={{ background: "#fff" }}>{bars}</svg>
      <span style={{ display: "block", fontSize: 12, letterSpacing: 2 }}>{bn(s)}</span>
    </span>
  );
}

export default function Home() {
  const [authed, setAuthed] = useState(null);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("dash");
  const [toast, setToast] = useState("");
  const [dbInfo, setDbInfo] = useState(null);
  const [dbErr, setDbErr] = useState("");
  const saveTimer = useRef(null);

  useEffect(() => {
    fetch("/api/login").then((r) => r.json()).then((j) => {
      setAuthed(!!j.ok);
      if (j.db) setDbInfo(j.db);
      if (j.ok) load();
    }).catch(() => setAuthed(false));
  }, []);
  const load = () => fetch("/api/data").then(async (r) => {
    const d = await r.json().catch(() => null);
    if (!r.ok || !d || d.error) { setDbErr((d && d.error) || "তথ্য লোড হয়নি, আবার চেষ্টা করুন।"); return; }
    setDbErr("");
    setData(normalize(d));
  }).catch(() => setDbErr("সার্ভারে সংযোগ হচ্ছে না, আবার চেষ্টা করুন।"));
  const showToast = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  // সব পরিবর্তন সার্ভারে সেভ হয় (DATABASE_URL থাকলে স্থায়ী PostgreSQL/Neon)
  const update = (fn, msg) => {
    setData((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      fn(next);
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) }).catch(() => {});
      }, 350);
      return next;
    });
    if (msg) showToast(msg);
  };

  if (authed === null) return <div className="login"><div className="box">লোড হচ্ছে…</div></div>;
  if (!authed) return <Login onOk={() => { setAuthed(true); load(); fetch("/api/login").then((r) => r.json()).then((j) => { if (j.db) setDbInfo(j.db); }).catch(() => {}); }} />;
  if (!data) return (
    <div className="login"><div className="box">
      {dbErr ? (<>
        <p>⚠️ {dbErr}</p>
        <button className="btn" style={{ width: "100%", padding: 13 }} onClick={load}>আবার চেষ্টা করুন</button>
      </>) : "তথ্য লোড হচ্ছে…"}
    </div></div>
  );

  const cur = data.settings.currency || "৳";
  const alertCount = data.products.filter((p) => p.stock <= (p.low ?? 10) || daysTo(p.expiry) <= 30).length;
  const menu = [
    ["মূল", [["dash", "🏠", "হোম / ড্যাশবোর্ড"], ["pos", "🧾", "POS বিক্রি"]]],
    ["বিক্রি (Sale)", [["sales", "🧾", "বিক্রি বিল"], ["payin", "💵", "পেমেন্ট-ইন"], ["salereturn", "↩️", "বিক্রি ফেরত"], ["saleorder", "📋", "বিক্রি অর্ডার"], ["quote", "📝", "কোটেশন"]]],
    ["কেনা (Purchase)", [["purchase", "🚚", "পারচেস বিল ও সাপ্লায়ার"], ["payout", "💸", "পেমেন্ট-আউট"], ["buyreturn", "↩️", "কেনা ফেরত"], ["buyorder", "📋", "পারচেস অর্ডার"]]],
    ["আইটেম ও পার্টি", [["products", "📦", "আইটেম ও স্টক"], ["parties", "👥", "পার্টি (কাস্টমার/সাপ্লায়ার)"], ["alerts", "⚠️", "কম স্টক ও মেয়াদ" + (alertCount ? ` (${bn(alertCount)})` : "")]]],
    ["হিসাব", [["cash", "🏦", "ক্যাশ ও ব্যাংক"], ["cheques", "🧾", "চেক"], ["expenses", "💸", "খরচ"], ["staff", "🧑‍💼", "কর্মচারী ও বেতন"]]],
    ["ব্যবসা", [["store", "🛍️", "অনলাইন স্টোর"], ["reports", "📊", "রিপোর্ট"], ["settings", "⚙️", "সেটিংস ও থিম"]]],
  ];
  const titleOf = Object.fromEntries(menu.flatMap(([, items]) => items.map(([k, ic, label]) => [k, ic + " " + label])));
  const go = (k) => { setTab(k); if (typeof window !== "undefined") window.scrollTo({ top: 0 }); };

  return (
    <div className={"app theme-" + (data.settings.theme || "green")}>
      <div className="erp-shell">
        <aside className="sidebar">
          <div className="side-brand">
            <div className="logo">{data.settings.logoImage ? <img src={data.settings.logoImage} alt="লোগো" /> : (data.settings.logo || "🛒")}</div>
            <div><h1>{data.settings.shop}</h1><div className="sub">{data.settings.tagline || "ERP"}</div></div>
          </div>
          <button className="btn gold side-new" onClick={() => go("pos")}>➕ নতুন বিক্রি</button>
          <nav className="side-nav">
            {menu.map(([group, items]) => (
              <div key={group} className="side-group">
                <div className="side-group-title">{group}</div>
                {items.map(([k, ic, label]) => (
                  <button key={k} className={"side-item" + (tab === k ? " on" : "")} onClick={() => go(k)}>
                    <span className="side-ic">{ic}</span><span>{label}</span>
                  </button>
                ))}
              </div>
            ))}
          </nav>
          <div className="side-foot">
            <div>{bn(data.settings.phone || "")}</div>
            <div className="muted">{data.settings.address || ""}</div>
          </div>
        </aside>
        <div className="erp-main">
          <header className="topbar">
            <div>
              <div className="page-title">{titleOf[tab] || data.settings.shop}</div>
              <div className="muted">{data.settings.shop} · {bn(today())}</div>
            </div>
            <div className="sp" />
            <select aria-label="থিম বদলান" value={data.settings.theme || "green"} style={{ width: 140, flex: "none" }}
              onChange={(e) => update((d) => { d.settings.theme = e.target.value; }, "🎨 থিম বদলে গেছে")}>
              {THEMES.map(([k, label]) => <option key={k} value={k}>{label} থিম</option>)}
            </select>
            <button className="btn gold" onClick={() => go("pos")}>🧾 বিক্রি</button>
            <button className="btn light" onClick={async () => { await fetch("/api/login", { method: "DELETE" }); setAuthed(false); setData(null); }}>লগআউট</button>
          </header>
          <main className="wrap">
            {tab === "dash" && <Dashboard data={data} cur={cur} go={go} />}
            {tab === "pos" && <POS data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "sales" && <SalesHistory data={data} cur={cur} update={update} toast={showToast} standalone />}
            {tab === "payin" && <PaymentsPage data={data} cur={cur} update={update} toast={showToast} kind="in" go={go} />}
            {tab === "payout" && <PaymentsPage data={data} cur={cur} update={update} toast={showToast} kind="out" go={go} />}
            {tab === "salereturn" && <Returns data={data} cur={cur} update={update} toast={showToast} onlyType="বিক্রি ফেরত" />}
            {tab === "buyreturn" && <Returns data={data} cur={cur} update={update} toast={showToast} onlyType="কেনা ফেরত" />}
            {tab === "saleorder" && <Orders data={data} cur={cur} update={update} toast={showToast} type="বিক্রি অর্ডার" />}
            {tab === "buyorder" && <Orders data={data} cur={cur} update={update} toast={showToast} type="পারচেস অর্ডার" />}
            {tab === "quote" && <Quotations data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "products" && <Products data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "purchase" && <Purchase data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "parties" && <Parties data={data} cur={cur} update={update} toast={showToast} go={go} />}
            {tab === "customers" && <Customers data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "cash" && <CashBook data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "cheques" && <Cheques data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "staff" && <Staff data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "expenses" && <Expenses data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "store" && <OnlineStore data={data} cur={cur} update={update} toast={showToast} />}
            {tab === "reports" && <Reports data={data} cur={cur} />}
            {tab === "alerts" && <Alerts data={data} cur={cur} go={go} />}
            {tab === "settings" && <Settings data={data} update={update} toast={showToast} reload={load} dbInfo={dbInfo} />}
          </main>
          <nav className="bottom-nav">
            {[["dash", "🏠", "হোম"], ["reports", "📊", "ড্যাশবোর্ড"], ["products", "📦", "আইটেম"], ["parties", "👥", "পার্টি"], ["settings", "☰", "মেনু"]].map(([k, ic, label]) => (
              <button key={k} className={tab === k ? "on" : ""} onClick={() => go(k)}><span>{ic}</span>{label}</button>
            ))}
          </nav>
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Login({ onOk }) {
  const [email, setEmail] = useState("admin@smartbazar");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const submit = async (e) => {
    e.preventDefault(); setErr("");
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (r.ok) onOk(); else setErr("ইমেইল বা পাসওয়ার্ড ভুল হয়েছে");
  };
  return (
    <div className="login"><form className="box" onSubmit={submit}>
      <div style={{ fontSize: 54 }}>🛒</div>
      <h1 style={{ margin: "4px 0", color: "#0b5130" }}>স্মার্ট বাজার</h1>
      <p className="muted" style={{ marginTop: 0 }}>সুপার মার্কেট ERP — লগইন করুন</p>
      {err && <div className="err">{err}</div>}
      <div style={{ textAlign: "left", marginBottom: 12 }}><label>ইমেইল</label><input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div style={{ textAlign: "left", marginBottom: 16 }}><label>পাসওয়ার্ড</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="পাসওয়ার্ড দিন" /></div>
      <button className="btn" style={{ width: "100%", padding: 13, fontSize: 17 }}>লগইন</button>
      <p className="muted">ডেমো লগইন: admin@smartbazar / Admin@123</p>
    </form></div>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={wide ? { maxWidth: 860 } : {}} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="বন্ধ">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
const Field = ({ label, children, full }) => (
  <div className={full ? "full" : ""}><label>{label}</label>{children}</div>
);

function Dashboard({ data, cur, go }) {
  const t = today(), month = t.slice(0, 7);
  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const todaySales = data.sales.filter((s) => s.date === t);
  const monthSales = data.sales.filter((s) => s.date.startsWith(month));
  const stockValue = sum(data.products, (p) => p.stock * p.cost);
  const custDue = sum(data.customers, (c) => c.due);
  const supDue = sum(data.suppliers, (s) => s.due);
  const low = data.products.filter((p) => p.stock <= (p.low ?? 10));
  const expiring = data.products.filter((p) => daysTo(p.expiry) <= 30);
  const gross = sum(monthSales, (s) => s.items.reduce((a, i) => a + (i.price - i.cost) * i.qty, 0) - (s.discount || 0));
  const monthExp = sum(data.expenses.filter((x) => x.date.startsWith(month)), (x) => x.amount)
    + sum(data.salaryPayments.filter((x) => x.date.startsWith(month)), (x) => x.amount);
  const last7 = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().slice(0, 10);
    return { ds, label: bn(ds.slice(8)) + "/" + bn(ds.slice(5, 7)), v: sum(data.sales.filter((s) => s.date === ds), (s) => s.total) };
  });
  const maxV = Math.max(1, ...last7.map((x) => x.v));
  const top = {};
  data.sales.forEach((s) => s.items.forEach((i) => { top[i.name] = (top[i.name] || 0) + i.qty; }));
  const topList = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const pendingQuotes = (data.quotations || []).filter((q) => q.status === "পাঠানো" || q.status === "খসড়া");
  const cashBalance = (data.accounts || []).reduce((a, acc) => a + (Number(acc.opening) || 0)
    + (data.cashEntries || []).filter((e) => e.accountId === acc.id)
      .reduce((x, e) => x + (e.kind === "জমা" ? Number(e.amount) || 0 : -(Number(e.amount) || 0)), 0), 0);
  const monthPurchase = sum((data.purchases || []).filter((p) => String(p.date).startsWith(month)), (p) => Number(p.total) || 0);
  return (
    <div>
      <div className="quick-actions">
        <button onClick={() => go("pos")}><span>🧾</span>নতুন বিক্রি</button>
        <button onClick={() => go("purchase")}><span>🚚</span>নতুন পারচেস</button>
        <button onClick={() => go("quote")}><span>📝</span>কোটেশন</button>
        <button onClick={() => go("store")}><span>🛍️</span>অনলাইন স্টোর</button>
        <button onClick={() => go("parties")}><span>👥</span>পার্টি</button>
        <button onClick={() => go("cheques")}><span>🧾</span>চেক</button>
        <button onClick={() => go("products")}><span>📦</span>স্টক দেখুন</button>
        <button onClick={() => go("cash")}><span>💰</span>ক্যাশ হিসাব</button>
        <button onClick={() => go("reports")}><span>📈</span>লাভ-লস</button>
      </div>
      <div className="card erp-summary">
        <div><span>আজ বিক্রি</span><b>{money(sum(todaySales, (s) => s.total), cur)}</b></div>
        <div><span>আজ পারচেস</span><b>{money(sum((data.purchases || []).filter((x) => x.date === t), (x) => Number(x.total) || 0), cur)}</b></div>
        <div><span>আজ খরচ</span><b>{money(sum(data.expenses.filter((x) => x.date === t), (x) => x.amount), cur)}</b></div>
        <div><span>পাবো (কাস্টমার বাকি)</span><b style={{ color: "#d97706" }}>{money(custDue, cur)}</b></div>
        <div><span>দেবো (সাপ্লায়ার দেনা)</span><b style={{ color: "#dc2626" }}>{money(supDue, cur)}</b></div>
        <div><span>ক্যাশ ও ব্যাংক</span><b style={{ color: "#1d4ed8" }}>{money(cashBalance, cur)}</b></div>
      </div>
      <div className="grid g4">
        <div className="card kpi"><div className="t">আজকের বিক্রি ({bn(todaySales.length)}টি বিল)</div><div className="n">{money(sum(todaySales, (s) => s.total), cur)}</div></div>
        <div className="card kpi blue"><div className="t">এই মাসের বিক্রি</div><div className="n">{money(sum(monthSales, (s) => s.total), cur)}</div></div>
        <div className="card kpi"><div className="t">এই মাসের নিট লাভ (আনুমানিক)</div><div className="n">{money(gross - monthExp, cur)}</div></div>
        <div className="card kpi blue"><div className="t">স্টকের মূল্য (কেনা দামে)</div><div className="n">{money(stockValue, cur)}</div></div>
        <div className="card kpi warn"><div className="t">কাস্টমারের কাছে বাকি</div><div className="n">{money(custDue, cur)}</div></div>
        <div className="card kpi bad"><div className="t">সাপ্লায়ারকে দেনা</div><div className="n">{money(supDue, cur)}</div></div>
        <div className="card kpi warn"><div className="t">কম স্টক পণ্য</div><div className="n">{bn(low.length)}টি</div></div>
        <div className="card kpi bad"><div className="t">মেয়াদ শেষের কাছাকাছি (৩০ দিন)</div><div className="n">{bn(expiring.length)}টি</div></div>
        <div className="card kpi blue"><div className="t">ক্যাশ ও ব্যাংক ব্যালেন্স</div><div className="n">{money(cashBalance, cur)}</div></div>
        <div className="card kpi warn"><div className="t">বাকি কোটেশন ({bn(pendingQuotes.length)}টি)</div><div className="n">{money(sum(pendingQuotes, (q) => Number(q.total) || 0), cur)}</div></div>
        <div className="card kpi"><div className="t">এই মাসের পারচেস</div><div className="n">{money(monthPurchase, cur)}</div></div>
        <div className="card kpi warn"><div className="t">মোট ফেরত</div><div className="n">{money(sum(data.returns || [], (r) => Number(r.total) || 0), cur)}</div></div>
      </div>
      <div className="grid g2" style={{ marginTop: 14 }}>
        <div className="card"><h3>📅 শেষ ৭ দিনের বিক্রি</h3>
          {last7.map((x) => (
            <div className="bar-row" key={x.ds}><span className="lbl">{x.label}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: (x.v / maxV) * 100 + "%" }} /></div>
              <b>{money(x.v, cur)}</b></div>
          ))}
        </div>
        <div className="card"><h3>🏆 বেশি বিক্রি হওয়া পণ্য</h3>
          {topList.length ? topList.map(([name, qty], i) => (
            <div className="total-line" key={name}><span>{bn(i + 1)}. {name}</span><b>{bn(qty)}টি</b></div>
          )) : <div className="empty">এখনো বিক্রি নেই</div>}
          <button className="btn light sm" style={{ marginTop: 10 }} onClick={() => go("reports")}>পুরো রিপোর্ট দেখুন →</button>
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}><h3>🧾 সাম্প্রতিক বিক্রি</h3>
        <div className="tblwrap"><table><thead><tr><th>বিল নং</th><th>তারিখ</th><th>ক্রেতা</th><th>পেমেন্ট</th><th className="num">মোট</th><th className="num">বাকি</th></tr></thead>
          <tbody>{data.sales.slice(0, 8).map((s) => (
            <tr key={s.id}><td>{bn(s.no)}</td><td>{bn(s.date)}</td><td>{s.customer}</td>
              <td><span className="badge b-blue">{s.pay}</span></td>
              <td className="num"><b>{money(s.total, cur)}</b></td>
              <td className="num">{s.due > 0 ? <span className="badge b-amber">{money(s.due, cur)}</span> : "—"}</td></tr>
          ))}</tbody></table></div>
      </div>
      {(low.length > 0 || expiring.length > 0) && (
        <div className="card" style={{ marginTop: 14, borderColor: "#f59e0b" }}><h3>⚠️ সতর্কতা</h3>
          {low.slice(0, 4).map((p) => <div className="total-line" key={p.id}><span>{p.name} — স্টক কম</span><span className="badge b-amber">{bn(p.stock)} {p.unit}</span></div>)}
          {expiring.slice(0, 4).map((p) => <div className="total-line" key={p.id}><span>{p.name} — মেয়াদ {daysTo(p.expiry) < 0 ? "শেষ হয়ে গেছে" : bn(daysTo(p.expiry)) + " দিন বাকি"}</span><span className="badge b-red">{bn(p.expiry)}</span></div>)}
          <button className="btn gold sm" style={{ marginTop: 10 }} onClick={() => go("alerts")}>সব সতর্কতা দেখুন →</button>
        </div>
      )}
    </div>
  );
}

function POS({ data, cur, update, toast }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("সব");
  const [cart, setCart] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [pay, setPay] = useState("নগদ");
  const [payType, setPayType] = useState("ক্যাশ");
  const [paid, setPaid] = useState("");
  const [invDate, setInvDate] = useState(today());
  const [guest, setGuest] = useState({ name: "", phone: "", address: "" });
  const [invoice, setInvoice] = useState(null);
  const [showSug, setShowSug] = useState(false);
  const [hi, setHi] = useState(0);
  const [customItem, setCustomItem] = useState(null);
  const [weightItem, setWeightItem] = useState(null); // {p, grams}
  const [held, setHeld] = useState([]);
  const [lastScan, setLastScan] = useState("");
  const [counterMode, setCounterMode] = useState(true);
  const [custDisplay, setCustDisplay] = useState(false);
  const [clock, setClock] = useState("");
  const scanRef = useRef(null);
  const checkoutRef = useRef(null);
  const scanBuf = useRef({ text: "", at: 0 });

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick(); const t = setInterval(tick, 1000); return () => clearInterval(t);
  }, []);
  const beep = (ok = true) => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ctx = new AC(); const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = ok ? 1560 : 220; o.type = "sine"; g.gain.value = 0.08;
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (ok ? 0.09 : 0.22));
    } catch {}
    try { navigator.vibrate && navigator.vibrate(ok ? 25 : [60, 40, 60]); } catch {}
  };
  const focusScan = () => setTimeout(() => scanRef.current && scanRef.current.focus(), 30);

  const cats = ["সব", "⭐ বেশি বিক্রি", "🏷️ অফার", "⚖️ ওজন পণ্য", ...new Set(data.products.map((p) => p.cat))];
  const soldQty = {};
  data.sales.forEach((s) => (s.items || []).forEach((i) => { soldQty[i.pid] = (soldQty[i.pid] || 0) + (Number(i.qty) || 0); }));
  const ql = q.trim().toLowerCase();
  const matchQ = (p) => !ql || p.name.toLowerCase().includes(ql) || String(p.barcode || "").includes(ql) || String(p.plu || "") === ql || (p.cat || "").toLowerCase().includes(ql) || (p.brand || "").toLowerCase().includes(ql);
  let list = data.products.filter((p) => matchQ(p) && (
    cat === "সব" || p.cat === cat ||
    (cat === "⭐ বেশি বিক্রি" && (p.favourite || soldQty[p.id] > 0)) ||
    (cat === "🏷️ অফার" && (effPrice(p) < p.price || (Number(p.buyQty) > 0 && Number(p.freeQty) > 0))) ||
    (cat === "⚖️ ওজন পণ্য" && isWeighed(p))
  ));
  list = [...list].sort((a, b) => (cat === "⭐ বেশি বিক্রি" ? (soldQty[b.id] || 0) - (soldQty[a.id] || 0) : (b.favourite ? 1 : 0) - (a.favourite ? 1 : 0)));
  const suggestions = ql ? data.products.filter(matchQ).slice(0, 8) : [];
  const selCustomer = data.customers.find((c) => c.id === customerId);
  const prevDue = selCustomer ? (selCustomer.due || 0) : 0;
  const lines = cart.map((c) => c.custom
    ? { ...c, p: { id: c.pid, name: c.name, unit: c.unit || "পিস", price: c.price, cost: c.cost || 0, stock: 999999 } }
    : { ...c, p: data.products.find((p) => p.id === c.pid) })
    .filter((l) => l.p).map((l) => {
      const price = l.price ?? effPrice(l.p);
      const buy = Number(l.p.buyQty) || 0, free = Number(l.p.freeQty) || 0;
      const freeUnits = buy > 0 && free > 0 ? Math.floor(l.qty / (buy + free)) * free : 0;
      const lineTotal = Math.max(0, (l.qty - freeUnits) * price);
      const regular = l.qty * (Number(l.p.price) || price);
      return { ...l, price, freeUnits, lineTotal, regular, saving: Math.max(0, regular - lineTotal) };
    });
  const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
  const offerSavings = lines.reduce((a, l) => a + l.saving, 0);
  const itemCount = lines.reduce((a, l) => a + (isWeighed(l.p) ? 1 : l.qty), 0);
  const discountNum = Math.min(Math.max(0, Number(discount) || 0), subtotal);
  const vatAmt = Math.round((subtotal - discountNum) * (data.settings.vat || 0) / 100);
  const total = Math.max(0, Math.round(subtotal - discountNum + vatAmt));
  const paidNum = payType === "ক্যাশ" ? total : Math.min(Math.max(0, Number(paid) || 0), total);
  const due = Math.max(0, total - paidNum);
  const change = payType === "ক্যাশ" && paid !== "" ? Math.max(0, (Number(paid) || 0) - total) : 0;

  const addQty = (p, qty, silent) => {
    if (!p || qty <= 0) return;
    if (p.stock <= 0) { beep(false); toast("⚠️ স্টক শেষ: " + p.name); return; }
    setCart((c) => {
      const ex = c.find((x) => x.pid === p.id && !x.custom);
      if (ex) return c.map((x) => x.pid === p.id ? { ...x, qty: Math.min(roundQty(x.qty + qty), p.stock) } : x);
      return [...c, { pid: p.id, qty: Math.min(roundQty(qty), p.stock), price: effPrice(p) }];
    });
    setLastScan(p.name + " — " + fmtQty(qty) + " " + p.unit + " · " + money(qty * effPrice(p), cur));
    if (!silent) { beep(true); toast("✅ " + p.name); }
  };
  const add = (p) => {
    if (isWeighed(p)) { setWeightItem({ p, grams: "" }); return; }
    addQty(p, 1);
  };
  const pickSuggestion = (p) => { add(p); setQ(""); setShowSug(false); setHi(0); focusScan(); };
  const scanCode = (raw) => {
    const code = String(raw || "").trim();
    if (!code) return;
    // ওজন স্কেলের বারকোড: 2 + PLU(5) + ওজন গ্রাম(5) + চেক ডিজিট
    const scale = code.match(/^2(\d{5})(\d{5})\d$/);
    if (scale) {
      const plu = scale[1].replace(/^0+/, "");
      const grams = parseInt(scale[2], 10);
      const p = data.products.find((x) => String(x.plu || "").replace(/^0+/, "") === plu && plu);
      if (p && grams > 0) { addQty(p, p.unit === "গ্রাম" ? grams : grams / 1000); setQ(""); focusScan(); return; }
    }
    const p = data.products.find((x) => String(x.barcode) === code)
      || data.products.find((x) => x.plu && String(x.plu).replace(/^0+/, "") === code.replace(/^0+/, ""))
      || suggestions[hi] || suggestions[0];
    if (p) pickSuggestion(p);
    else { beep(false); toast("⚠️ এই বারকোড/PLU-র পণ্য পাওয়া যায়নি: " + bn(code)); }
  };
  const scan = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setShowSug(true); setHi((h) => Math.min(h + 1, suggestions.length - 1)); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); return; }
    if (e.key === "Escape") { setShowSug(false); setQ(""); return; }
    if (e.key !== "Enter") return;
    e.preventDefault(); scanCode(q);
  };
  // USB বারকোড স্ক্যানার: কাউন্টার স্ক্রিনের যেকোনো জায়গা থেকে স্ক্যান করলেই ধরে (দ্রুত টাইপ + Enter)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "F2") { e.preventDefault(); focusScan(); return; }
      if (e.key === "F9") { e.preventDefault(); checkoutRef.current && checkoutRef.current(); return; }
      const t = e.target;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT");
      if (typing) return;
      const now = Date.now();
      if (now - scanBuf.current.at > 120) scanBuf.current.text = "";
      scanBuf.current.at = now;
      if (e.key === "Enter") {
        const code = scanBuf.current.text; scanBuf.current.text = "";
        if (code.length >= 4) { e.preventDefault(); scanCodeRef.current(code); }
      } else if (e.key && e.key.length === 1) scanBuf.current.text += e.key;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const scanCodeRef = useRef(scanCode); scanCodeRef.current = scanCode;

  const scanCamera = async () => {
    try {
      if (!("BarcodeDetector" in window)) { toast("এই ফোনে ক্যামেরা স্ক্যান চলবে না — USB বারকোড স্ক্যানার বা হাতে লিখুন"); return; }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const video = document.createElement("video"); video.srcObject = stream; await video.play();
      toast("📷 ক্যামেরা চালু — বারকোডের দিকে ধরুন");
      const det = new window.BarcodeDetector();
      const started = Date.now();
      const tick = async () => {
        const codes = await det.detect(video).catch(() => []);
        if (codes.length) { stream.getTracks().forEach((t) => t.stop()); scanCode(codes[0].rawValue); return; }
        if (Date.now() - started < 30000) requestAnimationFrame(tick);
        else { stream.getTracks().forEach((t) => t.stop()); toast("স্ক্যান হয়নি, আবার চেষ্টা করুন"); }
      };
      tick();
    } catch { toast("ক্যামেরা খোলা যায়নি"); }
  };

  const clearBill = () => { setCart([]); setDiscount(0); setPaid(""); setCustomerId(""); setPayType("ক্যাশ"); setPay("নগদ"); setGuest({ name: "", phone: "", address: "" }); setInvDate(today()); setLastScan(""); focusScan(); };
  const holdBill = () => {
    if (!lines.length) { toast("কার্ট খালি — হোল্ড করার কিছু নেই"); return; }
    setHeld((h) => [{ id: uid("hold"), at: clock, cart, customerId, discount, total, items: lines.length }, ...h]);
    clearBill(); toast("⏸️ বিল হোল্ড করা হয়েছে — পরের কাস্টমার আসুন");
  };
  const recallBill = (h) => {
    if (lines.length && !confirm("কার্টে এখন পণ্য আছে। হোল্ড বিল আনলে এগুলো বাদ যাবে। আনবেন?")) return;
    setCart(h.cart); setCustomerId(h.customerId || ""); setDiscount(h.discount || 0);
    setHeld((x) => x.filter((y) => y.id !== h.id)); focusScan(); toast("▶️ হোল্ড বিল ফিরিয়ে আনা হয়েছে");
  };

  const checkout = () => {
    if (!lines.length) { toast("আগে পণ্য যোগ করুন"); return; }
    if (payType === "ক্রেডিট" && !customerId) { toast("⚠️ ক্রেডিট (বাকি) দিতে আগে কাস্টমার বেছে নিন"); return; }
    const cust = data.customers.find((c) => c.id === customerId);
    const inv = {
      id: uid("inv"), no: nextInvNo(data), date: invDate || today(),
      counter: data.settings.counterNo || 1, cashier: data.settings.cashierName || "",
      dueDate: addDays(invDate || today(), data.settings.dueDays), dueTerms: data.settings.dueTerms || "",
      customerTrn: cust ? (cust.trn || "") : (guest.trn || ""),
      shippingAddress: cust ? (cust.shippingAddress || "") : (guest.shippingAddress || ""),
      customerId, customer: cust ? cust.name : (guest.name.trim() || "সাধারণ ক্রেতা"),
      customerPhone: cust ? cust.phone : guest.phone, customerAddress: cust ? cust.address : guest.address,
      items: lines.map((l) => ({ pid: l.custom ? "" : l.p.id, name: l.p.name, qty: l.qty, unit: l.p.unit, price: l.price, regularPrice: l.p.price, lineTotal: Math.round(l.lineTotal), freeUnits: l.freeUnits || 0, offerText: l.p.offerText || (l.freeUnits ? "ফ্রি " + fmtQty(l.freeUnits) + " " + l.p.unit : ""), cost: l.p.cost, custom: !!l.custom, taxRate: l.custom ? "" : (l.p.taxRate ?? "") })),
      subtotal: Math.round(subtotal), discount: discountNum, vat: vatAmt, total, paid: paidNum, due,
      offerSavings: Math.round(offerSavings),
      prevDue: cust ? (cust.due || 0) : 0,
      totalDueAfter: cust ? (cust.due || 0) + due : due,
      payType, pay: payType === "ক্রেডিট" && paidNum === 0 ? "বাকি" : pay,
    };
    update((d) => {
      lines.forEach((l) => { if (l.custom) return; const p = d.products.find((x) => x.id === l.p.id); if (p) p.stock = Math.max(0, roundQty(p.stock - l.qty)); logStock(d, l.p.id, l.p.name, -l.qty, "বিক্রি", inv.no); });
      if (cust && due > 0) { const c = d.customers.find((x) => x.id === cust.id); if (c) c.due += due; }
      if (cust && d.settings.loyaltyPoints) { const c = d.customers.find((x) => x.id === cust.id); const rate = Number(d.settings.pointsRate) || 100; if (c && rate > 0) c.points = (c.points || 0) + Math.floor(total / rate); }
      d.sales.unshift(inv);
    }, "✅ বিক্রি সম্পন্ন — " + money(total, cur));
    beep(true);
    setInvoice(inv);
    clearBill();
  };
  checkoutRef.current = checkout;

  const denoms = [10, 20, 50, 100, 200, 500, 1000];
  return (
    <div className={"pos-wrap" + (counterMode ? " counter-mode" : "")}>
      <div className="counter-strip">
        <div className="counter-id">🖥️ কাউন্টার {bn(data.settings.counterNo || 1)}<small>{data.settings.cashierName ? "ক্যাশিয়ার: " + data.settings.cashierName : data.settings.shop}</small></div>
        <div className="counter-clock">{clock}<small>{bn(today())}</small></div>
        <div className="counter-next">পরের বিল<small>{bn(nextInvNo(data))}</small></div>
        <div className="counter-last">{lastScan ? "✅ " + lastScan : "বারকোড স্ক্যান করুন — স্ক্যানার যেকোনো জায়গা থেকে কাজ করবে"}<small>F2 = খোঁজা · F9 = বিক্রি সম্পন্ন</small></div>
        <button className="counter-btn" onClick={() => setCustDisplay(true)}>📺 কাস্টমার স্ক্রিন</button>
        <button className="counter-btn" onClick={() => setCounterMode(!counterMode)}>{counterMode ? "সাধারণ স্ক্রিন" : "🖥️ কাউন্টার মোড"}</button>
      </div>
      <div className="pos">
        <div className="card pos-left">
          <div className="toolbar pos-scanbar">
            <div className="grow sug-wrap">
              <input ref={scanRef} className="scan-input" value={q} autoFocus inputMode="search"
                onChange={(e) => { setQ(e.target.value); setShowSug(true); setHi(0); }}
                onFocus={() => q.trim() && setShowSug(true)}
                onBlur={() => setTimeout(() => setShowSug(false), 180)}
                onKeyDown={scan}
                placeholder="📷 বারকোড স্ক্যান / PLU / নাম লিখুন…" />
              {showSug && q.trim() && (
                <div className="sug-list">
                  {suggestions.map((p, i) => (
                    <button key={p.id} type="button" className={"sug-item" + (i === hi ? " on" : "")}
                      onMouseDown={(e) => { e.preventDefault(); pickSuggestion(p); }} onMouseEnter={() => setHi(i)}>
                      <span className="sug-name">{p.name}<small>{p.cat} · বারকোড {bn(p.barcode)}{p.plu ? " · PLU " + bn(p.plu) : ""}{isWeighed(p) ? " · ⚖️ ওজন" : ""}</small></span>
                      <span className="sug-meta"><b>{money(effPrice(p), cur)}{isWeighed(p) ? "/" + p.unit : ""}</b><small className={p.stock <= (p.low ?? 10) ? "sug-low" : ""}>স্টক {fmtQty(p.stock)} {p.unit}{p.stock <= 0 ? " — শেষ" : ""}</small></span>
                    </button>
                  ))}
                  {!suggestions.length && <div className="sug-empty">কোনো আইটেম মেলেনি — নাম, বারকোড বা PLU ঠিক করে লিখুন</div>}
                </div>
              )}
            </div>
            <button className="btn gold pos-bigbtn" onClick={scanCamera}>📷<br />ক্যামেরা স্ক্যান</button>
            <button className="btn light pos-bigbtn" onClick={() => setCustomItem({ name: "", qty: 1, price: "", cost: "", unit: splitList(data.settings.units, ["পিস"])[0] || "পিস", saveToStock: true, cat: splitList(data.settings.categories, CATS)[0] || "অন্যান্য" })}>✏️<br />নিজের আইটেম</button>
          </div>
          <div className="cat-tiles">
            {cats.map((c) => <button key={c} className={"cat-tile" + (cat === c ? " on" : "")} onClick={() => setCat(c)}><span>{catIcon(c)}</span>{c.replace(/^[⭐🏷️⚖️]\s*/, "")}</button>)}
          </div>
          <div className="prod-grid counter-grid">
            {list.map((p) => {
              const ep = effPrice(p), off = ep < p.price;
              const bundle = Number(p.buyQty) > 0 && Number(p.freeQty) > 0;
              return (
                <button key={p.id} className={"prod counter-prod" + (p.stock <= 0 ? " out" : "")} onClick={() => add(p)}>
                  {off && <span className="offer-badge">🏷️ {bn(Math.round((1 - ep / p.price) * 100))}% ছাড়</span>}
                  {bundle && <span className="offer-badge bundle">{bn(p.buyQty)} কিনলে {bn(p.freeQty)} ফ্রি</span>}
                  {isWeighed(p) && <span className="weigh-badge">⚖️ ওজন</span>}
                  <div className="pn">{p.favourite ? "⭐ " : ""}{p.name}</div>
                  <div className="pp">{money(ep, cur)}{isWeighed(p) ? <small> /{p.unit}</small> : null}{off ? <s>{money(p.price, cur)}</s> : null}</div>
                  {p.offerText ? <div className="offer-text">{p.offerText}</div> : null}
                  <div className="ps">{p.plu ? "PLU " + bn(p.plu) + " · " : ""}স্টক {fmtQty(p.stock)} {p.unit}{p.stock <= (p.low ?? 10) ? " ⚠️" : ""}</div>
                </button>
              );
            })}
            {!list.length && <div className="empty">কোনো পণ্য পাওয়া যায়নি</div>}
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>💡 ওজন পণ্যে চাপ দিলে ওজনের প্যাড আসবে। স্কেলের ছাপানো বারকোড (২ দিয়ে শুরু) স্ক্যান করলে ওজন নিজে বসে যাবে — পণ্যে PLU নম্বর বসানো থাকতে হবে।</p>
        </div>
        <div className="card pos-right">
          <div className="cart-head">
            <h3>🛒 চলতি বিল</h3>
            <span className="badge b-blue">{fmtQty(itemCount)}টি আইটেম</span>
            <span className="sp" />
            <button className="btn light sm" onClick={holdBill}>⏸️ হোল্ড</button>
            <button className="btn red sm" onClick={() => lines.length && confirm("কার্ট খালি করবেন?") && clearBill()}>🗑️ খালি</button>
          </div>
          {held.length > 0 && (
            <div className="held-row">{held.map((h) => (
              <button key={h.id} className="held-chip" onClick={() => recallBill(h)}>⏸️ হোল্ড বিল · {bn(h.items)} আইটেম · {money(h.total, cur)}<small>{h.at}</small></button>
            ))}</div>
          )}
          <div className="cart-lines">
            {!lines.length && <div className="empty cart-empty">📷 বারকোড স্ক্যান করুন<br />বা বাঁ দিক থেকে পণ্যে চাপ দিন</div>}
            {lines.map((l) => {
              const step = isWeighed(l.p) ? 0.1 : 1;
              return (
                <div key={l.pid} className="cart-line">
                  <div className="cl-main"><b>{l.p.name}</b>
                    {l.freeUnits > 0 && <span className="badge b-green">🎁 {fmtQty(l.freeUnits)} {l.p.unit} ফ্রি</span>}
                    {l.saving > 0 && <span className="badge b-amber">সাশ্রয় {money(l.saving, cur)}</span>}
                    <div className="muted cl-price">{cur}
                      <input type="number" min="0" value={l.price} aria-label="দাম"
                        onChange={(e) => setCart(cart.map((x) => x.pid === l.pid ? { ...x, price: Number(e.target.value) || 0 } : x))} />
                      /{l.p.unit}{l.price < l.p.price ? <s> {money(l.p.price, cur)}</s> : null}
                    </div>
                  </div>
                  <span className="qty big-qty">
                    <button aria-label="কমান" onClick={() => setCart(cart.map((x) => x.pid === l.pid ? { ...x, qty: roundQty(x.qty - step) } : x).filter((x) => x.qty > 0))}>−</button>
                    <input value={fmtQty(l.qty)} aria-label="পরিমাণ" inputMode="decimal"
                      onChange={(e) => { const v = parseFloat(e.target.value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d))) || 0; setCart(cart.map((x) => x.pid === l.pid ? { ...x, qty: Math.min(v, l.p.stock) } : x).filter((x) => x.qty > 0)); }} />
                    <button aria-label="বাড়ান" onClick={() => isWeighed(l.p) && !l.custom ? setWeightItem({ p: l.p, grams: "" }) : addQty(l.p, step)}>+</button>
                  </span>
                  <span className="cl-unit">{l.p.unit}</span>
                  <b className="cl-total">{money(l.lineTotal, cur)}</b>
                  <button className="icon-btn" title="আইটেম বাদ দিন" onClick={() => setCart(cart.filter((x) => x.pid !== l.pid))}>🗑️</button>
                </div>
              );
            })}
          </div>
          <div className="counter-total">
            <span>মোট দিতে হবে</span>
            <b>{money(total, cur)}</b>
            {offerSavings > 0 && <small>🏷️ অফারে সাশ্রয় {money(offerSavings, cur)}</small>}
          </div>
          <div style={{ marginTop: 10 }}>
            <label>কাস্টমার (ক্রেডিট/বাকির জন্য জরুরি)</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">সাধারণ ক্রেতা</option>
              {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name} — আগের বাকি {money(c.due, cur)}</option>)}
            </select>
            {selCustomer && (
              <div className="prev-due">
                <span>আগের বাকি: <b>{money(prevDue, cur)}</b></span>
                <span>এই বিলে বাকি: <b>{money(due, cur)}</b></span>
                <span>সব মিলিয়ে: <b>{money(prevDue + due, cur)}</b></span>
              </div>
            )}
            {!customerId && (
              <div className="fgrid" style={{ marginTop: 10 }}>
                <Field label="কাস্টমারের নাম (ইনভয়েসে যাবে)"><input value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} placeholder="সাধারণ ক্রেতা" /></Field>
                <Field label="মোবাইল"><input value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} /></Field>
                <Field label="ঠিকানা" full><input value={guest.address} onChange={(e) => setGuest({ ...guest, address: e.target.value })} /></Field>
                {data.settings.partyTrn && <Field label="TRN নম্বর"><input value={guest.trn || ""} onChange={(e) => setGuest({ ...guest, trn: e.target.value })} placeholder="Tax Registration No." /></Field>}
                {data.settings.partyShipping && <Field label="শিপিং / ডেলিভারির ঠিকানা"><input value={guest.shippingAddress || ""} onChange={(e) => setGuest({ ...guest, shippingAddress: e.target.value })} /></Field>}
              </div>
            )}
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <div><label>ডিসকাউন্ট ({cur})</label><input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
            <div><label>ইনভয়েসের তারিখ</label><input type="date" value={invDate} onChange={(e) => setInvDate(e.target.value)} /></div>
          </div>
          <label style={{ marginTop: 12 }}>পেমেন্ট মাধ্যম</label>
          <div className="pay-methods">
            {[["নগদ", "💵"], ["কার্ড", "💳"], ["বিকাশ", "📱"], ["রকেট", "🚀"], ["ব্যাংক", "🏦"]].map(([m, ic]) => (
              <button key={m} type="button" className={pay === m ? "on" : ""} onClick={() => { setPay(m); if (m !== "নগদ") setPaid(""); }}><span>{ic}</span>{m}</button>
            ))}
          </div>
          <label style={{ marginTop: 4 }}>পেমেন্টের ধরন</label>
          <div className="pay-toggle">
            <button type="button" className={payType === "ক্যাশ" ? "on cash" : ""} onClick={() => { setPayType("ক্যাশ"); setPaid(""); }}>💵 ক্যাশ পেমেন্ট<br /><small>পুরো টাকা এখনই, বাকি থাকবে না</small></button>
            <button type="button" className={payType === "ক্রেডিট" ? "on credit" : ""} onClick={() => { setPayType("ক্রেডিট"); setPaid(""); }}>📒 ক্রেডিট (বাকি)<br /><small>বাকি টাকা কাস্টমারের খাতায় যাবে</small></button>
          </div>
          <label>{payType === "ক্যাশ" ? "ক্রেতা দিলেন — ফেরত হিসাবের জন্য" : "এখন জমা দিলেন"} ({cur})</label>
          <input className="paid-input" type="number" min="0" value={paid} placeholder={String(total)} onChange={(e) => setPaid(e.target.value)} />
          <div className="denom-row">
            <button onClick={() => setPaid(String(total))}>ঠিক টাকা</button>
            {denoms.map((d) => <button key={d} onClick={() => setPaid(String((Number(paid) || 0) + d))}>+{bn(d)}</button>)}
            <button onClick={() => setPaid("")}>মুছুন</button>
          </div>
          <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal, cur)}</span></div>
          {offerSavings > 0 && <div className="total-line" style={{ color: "#b45309", fontWeight: 700 }}><span>🏷️ অফারে সাশ্রয়</span><span>{money(offerSavings, cur)}</span></div>}
          <div className="total-line"><span>ডিসকাউন্ট</span><span>−{money(discountNum, cur)}</span></div>
          {vatAmt > 0 && <div className="total-line"><span>ভ্যাট ({bn(data.settings.vat)}%)</span><span>{money(vatAmt, cur)}</span></div>}
          <div className="total-line grand"><span>মোট</span><span>{money(total, cur)}</span></div>
          {selCustomer && prevDue > 0 && <div className="total-line" style={{ color: "#92400e" }}><span>কাস্টমারের আগের বাকি</span><span>{money(prevDue, cur)}</span></div>}
          {selCustomer && (prevDue > 0 || due > 0) && <div className="total-line" style={{ color: "#b91c1c", fontWeight: 800 }}><span>সব মিলিয়ে মোট বাকি হবে</span><span>{money(prevDue + due, cur)}</span></div>}
          <div className="total-line"><span>জমা ({payType === "ক্রেডিট" ? "ক্রেডিট" : "ক্যাশ"} · {pay})</span><span>{money(paidNum, cur)}</span></div>
          <div className="total-line" style={{ fontWeight: 800, color: due > 0 ? "#b91c1c" : "#0b6e3f" }}><span>এই বিলে বাকি</span><span>{money(due, cur)}</span></div>
          {change > 0 && <div className="change-box">💸 ফেরত দিতে হবে: <b>{money(change, cur)}</b></div>}
          <button className="btn checkout-btn" onClick={checkout} disabled={!lines.length}>✅ বিক্রি সম্পন্ন করুন (F9)</button>
        </div>
      </div>
      {weightItem && (() => {
        const p = weightItem.p;
        const grams = Number(weightItem.grams) || 0;
        const qty = p.unit === "গ্রাম" ? grams : grams / 1000;
        const amount = qty * effPrice(p);
        const setGrams = (g) => setWeightItem({ p, grams: String(Math.max(0, Math.round(g))) });
        return (
          <Modal title={"⚖️ ওজন দিন — " + p.name} onClose={() => setWeightItem(null)}>
            <div className="weight-display">
              <div><span>ওজন</span><b>{grams ? bn((grams / 1000).toFixed(3).replace(/0+$/, "").replace(/\.$/, "")) + " কেজি" : "০ কেজি"}</b><small>{bn(grams)} গ্রাম</small></div>
              <div><span>দাম {money(effPrice(p), cur)}/{p.unit}</span><b>{money(amount, cur)}</b><small>স্টক {fmtQty(p.stock)} {p.unit}</small></div>
            </div>
            <div className="weight-quick">
              {[100, 200, 250, 500, 750, 1000, 1500, 2000, 5000].map((g) => (
                <button key={g} onClick={() => setGrams(g)}>{g >= 1000 ? bn(g / 1000) + " কেজি" : bn(g) + " গ্রাম"}</button>
              ))}
            </div>
            <div className="row">
              <div><label>ওজন (গ্রামে লিখুন)</label><input autoFocus type="number" min="0" value={weightItem.grams} placeholder="যেমন: 750" onChange={(e) => setWeightItem({ p, grams: e.target.value })} /></div>
              <div><label>অথবা টাকার পরিমাণ ({cur})</label>
                <input type="number" min="0" placeholder="যেমন: 100"
                  onChange={(e) => { const amt = Number(e.target.value) || 0; if (effPrice(p) > 0) setGrams(p.unit === "গ্রাম" ? amt / effPrice(p) : amt / effPrice(p) * 1000); }} /></div>
            </div>
            <div className="keypad">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "⌫"].map((k) => (
                <button key={k} onClick={() => setWeightItem({ p, grams: k === "⌫" ? String(weightItem.grams).slice(0, -1) : String(weightItem.grams || "") + k })}>{k === "⌫" ? k : bn(k)}</button>
              ))}
            </div>
            <div className="row">
              <button className="btn checkout-btn" style={{ marginTop: 0 }} disabled={!grams}
                onClick={() => { addQty(p, qty); setWeightItem(null); setQ(""); focusScan(); }}>🛒 কার্টে যোগ করুন — {money(amount, cur)}</button>
              <button className="btn light" onClick={() => setWeightItem(null)}>বাতিল</button>
            </div>
          </Modal>
        );
      })()}
      {custDisplay && (
        <div className="cust-display" onClick={() => setCustDisplay(false)}>
          <div className="cd-shop">{data.settings.logoImage ? <img src={data.settings.logoImage} alt="" /> : (data.settings.logo || "🛒")} {data.settings.shop}</div>
          <div className="cd-lines">
            {lines.slice(-6).map((l) => <div key={l.pid}><span>{l.p.name} × {fmtQty(l.qty)} {l.p.unit}</span><b>{money(l.lineTotal, cur)}</b></div>)}
            {!lines.length && <div><span>স্বাগতম!</span></div>}
          </div>
          <div className="cd-total"><span>মোট</span><b>{money(total, cur)}</b></div>
          {offerSavings > 0 && <div className="cd-save">🏷️ আপনার সাশ্রয় {money(offerSavings, cur)}</div>}
          {change > 0 && <div className="cd-save">ফেরত {money(change, cur)}</div>}
          <div className="cd-foot">বন্ধ করতে স্ক্রিনে চাপ দিন</div>
        </div>
      )}
      {customItem && (
        <Modal title="✏️ নিজের মতো করে আইটেম যোগ" onClose={() => setCustomItem(null)}>
          <div className="fgrid">
            <Field label="আইটেমের নাম *" full><input autoFocus value={customItem.name} onChange={(e) => setCustomItem({ ...customItem, name: e.target.value })} placeholder="যেকোনো নাম লিখুন" /></Field>
            <Field label="পরিমাণ"><input type="number" min="0" step="any" value={customItem.qty} onChange={(e) => setCustomItem({ ...customItem, qty: e.target.value })} /></Field>
            <Field label="একক"><select value={customItem.unit} onChange={(e) => setCustomItem({ ...customItem, unit: e.target.value })}>{splitList(data.settings.units, ["পিস"]).map((u) => <option key={u}>{u}</option>)}</select></Field>
            <Field label={"বিক্রি দাম (" + cur + ")"}><input type="number" min="0" value={customItem.price} onChange={(e) => setCustomItem({ ...customItem, price: e.target.value })} /></Field>
            <Field label={"কেনা দাম (" + cur + ") — লাভ হিসাবের জন্য"}><input type="number" min="0" value={customItem.cost} onChange={(e) => setCustomItem({ ...customItem, cost: e.target.value })} /></Field>
            <Field label="শ্রেণি (স্টকে সেভ হলে)"><select value={customItem.cat} onChange={(e) => setCustomItem({ ...customItem, cat: e.target.value })}>{splitList(data.settings.categories, CATS).map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="স্টকে সেভ করব?">
              <select value={customItem.saveToStock ? "হ্যাঁ" : "না"} onChange={(e) => setCustomItem({ ...customItem, saveToStock: e.target.value === "হ্যাঁ" })}>
                <option>হ্যাঁ</option><option>না</option></select></Field>
          </div>
          <p className="muted">“স্টকে সেভ” হ্যাঁ হলে আইটেমটা পণ্যের তালিকায় বারকোডসহ যোগ হয়ে যাবে। না হলে শুধু এই বিলেই থাকবে।</p>
          <div className="row">
            <button className="btn" onClick={() => {
              if (!customItem.name.trim()) { toast("আইটেমের নাম দিন"); return; }
              const qty = Math.max(0.001, Number(customItem.qty) || 1);
              const price = Number(customItem.price) || 0, cost = Number(customItem.cost) || 0;
              if (customItem.saveToStock) {
                const np = { id: uid("p"), name: customItem.name.trim(), cat: customItem.cat, barcode: genBarcode(data.products, data.settings.barcodePrefix), plu: "", weighed: ["কেজি", "গ্রাম"].includes(customItem.unit), offerPrice: "", offerText: "", buyQty: "", freeQty: "", favourite: false, cost, price, stock: qty, unit: customItem.unit, expiry: "2099-12-31", low: Number(data.settings.defaultLow) || 10, online: true, mrp: price, wholesale: price, hsn: "", brand: "", taxRate: "", extra: {} };
                update((d) => { d.products.unshift(np); }, "✅ নতুন আইটেম বারকোডসহ স্টকে যোগ হয়েছে");
                setCart((c) => [...c, { pid: np.id, qty, price }]);
              } else {
                setCart((c) => [...c, { pid: uid("custom"), custom: true, name: customItem.name.trim(), unit: customItem.unit, qty, price, cost }]);
                toast("✅ আইটেম কার্টে যোগ হয়েছে");
              }
              setCustomItem(null); focusScan();
            }}>➕ কার্টে যোগ করুন</button>
            <button className="btn light" onClick={() => setCustomItem(null)}>বাতিল</button>
          </div>
        </Modal>
      )}
      {invoice && <InvoiceModal inv={invoice} data={data} cur={cur} onClose={() => { setInvoice(null); focusScan(); }} />}
      <SalesHistory data={data} cur={cur} update={update} toast={toast} />
    </div>
  );
}


// ইনভয়েস/কোটেশন/পারচেস বিলে কোম্পানির লোগো ও সব ডিটেইলস
function CompanyHead({ s, title, titleEn }) {
  return (
    <div className="inv-head">
      <div className="inv-company">
        <div className="inv-logo">{s.logoImage ? <img src={s.logoImage} alt="কোম্পানির লোগো" /> : (s.logo || "🛒")}</div>
        <div>
          <div className="inv-shop">{s.shop}</div>
          {s.tagline && <div className="inv-sub">{s.tagline}</div>}
          {s.address && <div className="inv-sub">ঠিকানা: {s.address}</div>}
          {(s.phone || s.email) && <div className="inv-sub">{s.phone ? "মোবাইল: " + bn(s.phone) : ""}{s.phone && s.email ? " · " : ""}{s.email || ""}</div>}
          {s.website && <div className="inv-sub">{s.website}</div>}
          {s.license && <div className="inv-sub">ট্রেড লাইসেন্স / TIN: {bn(s.license)}</div>}
        </div>
      </div>
      <div className="inv-badge"><div className="inv-title">{title}</div><div>{titleEn}</div></div>
    </div>
  );
}
const payTypeOf = (x) => x.payType || ((Number(x.due) || 0) > 0 ? "ক্রেডিট" : "ক্যাশ");

function InvoiceModal({ inv, data, cur, onClose }) {
  const s = data.settings;
  const icur = s.invCurrency || cur;
  const cust = data.customers.find((c) => c.id === inv.customerId);
  const subtotal = inv.subtotal ?? inv.items.reduce((a, i) => a + i.qty * i.price, 0);
  const prevDue = inv.prevDue ?? (cust ? Math.max(0, (cust.due || 0) - (inv.due || 0)) : 0);
  const totalDueAfter = inv.totalDueAfter ?? prevDue + (inv.due || 0);
  const unitOf = (i) => i.unit || data.products.find((x) => x.id === i.pid)?.unit || "পিস";
  const totalQty = inv.items.reduce((a, i) => a + (Number(i.qty) || 0), 0);
  const paidFull = (Number(inv.due) || 0) <= 0;
  const vatPct = s.vat ? bn(s.vat) + "%" : "—";
  const body = (
    <div className="invoice a4 tax-invoice">
      {s.showPaidStamp && paidFull && <div className="paid-stamp">PAID<br /><small>পরিশোধিত</small></div>}
      <div className="tax-title">{s.taxInvoice ? "Tax Invoice" : "Invoice"}<span>{s.taxInvoice ? "ট্যাক্স ইনভয়েস" : "ইনভয়েস"}</span></div>
      <CompanyHead s={s} title={s.taxInvoice ? "ট্যাক্স ইনভয়েস" : "ইনভয়েস"} titleEn={s.taxInvoice ? "TAX INVOICE" : "INVOICE"} />
      {(s.trn || s.license) && <div className="inv-trn">TRN / ট্যাক্স নম্বর: <b>{bn(s.trn || s.license)}</b></div>}
      <div className="inv-meta">
        <div className="inv-cust">
          <div className="inv-label">Bill To / ক্রেতা</div>
          <div className="inv-cust-name">{inv.customer}</div>
          {(inv.customerPhone || cust?.phone) && <div>মোবাইল: {bn(inv.customerPhone || cust.phone)}</div>}
          {(inv.customerAddress || cust?.address) && <div>ঠিকানা: {inv.customerAddress || cust.address}</div>}
          {s.partyTrn && (inv.customerTrn || cust?.trn) && <div>TRN: <b>{bn(inv.customerTrn || cust.trn)}</b></div>}
          {s.partyShipping && (inv.shippingAddress || cust?.shippingAddress) && <div>শিপিং ঠিকানা: {inv.shippingAddress || cust.shippingAddress}</div>}
        </div>
        <div className="inv-no">
          <div className="inv-label">Invoice Details</div>
          <div><span>নং / No:</span> <b>{bn(inv.no)}</b></div>
          <div><span>তারিখ / Date:</span> <b>{bn(inv.date)}</b></div>
          {inv.dueDate && <div><span>পরিশোধের শেষ তারিখ:</span> <b>{bn(inv.dueDate)}</b></div>}
          {(inv.dueTerms || s.dueTerms) && <div><span>শর্ত:</span> <b>{inv.dueTerms || s.dueTerms}</b></div>}
          <div><span>পেমেন্ট:</span> <b>{payTypeOf(inv) === "ক্রেডিট" ? "📒 ক্রেডিট (বাকি)" : "💵 ক্যাশ"}</b></div>
          <div><span>মাধ্যম:</span> <b>{inv.pay}</b></div>
          <div><span>মুদ্রা:</span> <b>{icur}</b></div>{inv.counter ? <div><span>কাউন্টার:</span> <b>{bn(inv.counter)}{inv.cashier ? " · " + inv.cashier : ""}</b></div> : null}
        </div>
      </div>
      <table className="inv-table">
        <thead><tr>
          <th style={{ width: 40 }}>#</th><th>Item Name / আইটেমের নাম</th>
          <th className="num" style={{ width: 100 }}>Quantity / পরিমাণ</th>
          {s.qtyUnitSeparate && <th style={{ width: 80 }}>Unit / একক</th>}
          <th className="num" style={{ width: 115 }}>Price/Unit</th>
          <th className="num" style={{ width: 75 }}>VAT %</th>
          <th className="num" style={{ width: 125 }}>Amount</th>
        </tr></thead>
        <tbody>
          {inv.items.map((i, k) => (
            <tr key={k}>
              <td>{bn(k + 1)}</td><td><b>{i.name}</b>{i.custom ? <small className="muted"> (নিজের আইটেম)</small> : null}{i.offerText ? <div><small style={{ color: "#b45309", fontWeight: 700 }}>🏷️ {i.offerText}</small></div> : null}{i.regularPrice > i.price ? <div><small className="muted">আগের দাম <s>{money(i.regularPrice, icur)}</s></small></div> : null}</td>
              <td className="num">{fmtQty(i.qty)}{s.qtyUnitSeparate ? "" : " " + unitOf(i)}</td>
              {s.qtyUnitSeparate && <td>{unitOf(i)}</td>}
              <td className="num">{money(i.price, icur)}</td>
              <td className="num">{i.taxRate !== "" && i.taxRate != null ? bn(i.taxRate) + "%" : vatPct}</td>
              <td className="num"><b>{money(i.lineTotal ?? i.qty * i.price, icur)}</b></td>
            </tr>
          ))}
          <tr className="inv-total-row"><td></td><td><b>Total / মোট</b></td>
            <td className="num"><b>{s.showTotalQty ? bn(totalQty) : ""}</b></td>
            {s.qtyUnitSeparate && <td></td>}<td></td><td></td>
            <td className="num"><b>{money(subtotal, icur)}</b></td></tr>
        </tbody>
      </table>
      <div className="inv-bottom">
        <div className="inv-words">
          <div className="inv-label">Invoice Amount in words / কথায়</div>
          <div>{bnWords(inv.total)} {icur === "৳" ? "টাকা" : icur} মাত্র</div>
          <div className="inv-barcode"><Barcode code={String(inv.no).replace(/\D/g, "")} h={36} /></div>
        </div>
        <div className="inv-totals">
          <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal, icur)}</span></div>
          {inv.offerSavings > 0 && <div className="total-line" style={{ color: "#b45309", fontWeight: 700 }}><span>🏷️ অফারে সাশ্রয়</span><span>{money(inv.offerSavings, icur)}</span></div>}
          <div className="total-line"><span>ডিসকাউন্ট</span><span>−{money(inv.discount || 0, icur)}</span></div>
          {inv.vat > 0 && <div className="total-line"><span>VAT / ভ্যাট</span><span>{money(inv.vat, icur)}</span></div>}
          <div className="total-line grand"><span>Total / সর্বমোট</span><span>{money(inv.total, icur)}</span></div>
          <div className="total-line"><span>Received / জমা ({inv.pay})</span><span>{money(inv.paid, icur)}</span></div>
          {s.showBalanceDue && <>
            <div className="total-line"><span>Balance / এই বিলে বাকি</span><span>{money(inv.due || 0, icur)}</span></div>
            <div className="total-line inv-prev"><span>আগের বাকি</span><span>{money(prevDue, icur)}</span></div>
            <div className="total-line inv-due-total"><span>সব মিলিয়ে মোট বাকি</span><span>{money(totalDueAfter, icur)}</span></div>
          </>}
        </div>
      </div>
      {(s.paymentInfo || s.terms) && (
        <div style={{ padding: "8px 24px 0", fontSize: 13.5, color: "#3c5a45" }}>
          {s.paymentInfo && <div><b>পেমেন্ট:</b> {bn(s.paymentInfo)}</div>}
          {s.terms && <div><b>শর্ত:</b> {s.terms}</div>}
        </div>
      )}
      <div className="inv-sign">
        <div><div className="inv-sign-line" />Customer's Seal &amp; Signature<br />ক্রেতার স্বাক্ষর</div>
        <div><div className="inv-sign-line" />For: {s.shop}<br />Authorized Signatory / বিক্রেতার স্বাক্ষর</div>
      </div>
      <div className="inv-footer">{s.footer}</div>
    </div>
  );
  return (
    <Modal title="🧾 Tax Invoice — A4 / PDF" onClose={onClose} wide>
      <div className="inv-scroll">{body}</div>
      <div id="print-area">{body}</div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" onClick={() => window.print()}>🖨️ A4 প্রিন্ট / PDF সেভ</button>
        <button className="btn light" onClick={onClose}>বন্ধ করুন</button>
      </div>
      <p className="muted" style={{ marginBottom: 0 }}>প্রিন্টের সময় কাগজ <b>ISO A4</b> বেছে “Save as PDF” দিলেই PDF হয়ে যাবে।</p>
    </Modal>
  );
}

function SalesHistory({ data, cur, update, toast, standalone }) {
  const [view, setView] = useState(null);
  const cancel = (s) => {
    if (!confirm("এই বিক্রি বাতিল করবেন? স্টক ফেরত যাবে।")) return;
    update((d) => {
      s.items.forEach((i) => { const p = d.products.find((x) => x.id === i.pid); if (p) p.stock += i.qty; logStock(d, i.pid, i.name, i.qty, "বিক্রি বাতিল", s.no); });
      if (s.customerId && s.due > 0) { const c = d.customers.find((x) => x.id === s.customerId); if (c) c.due = Math.max(0, c.due - s.due); }
      d.sales = d.sales.filter((x) => x.id !== s.id);
    }, "বিক্রি বাতিল হয়েছে, স্টক ফেরত গেছে");
  };
  return (
    <div className="card" style={{ gridColumn: "1/-1" }}>
      <h3>🧾 {standalone ? "বিক্রি বিল (Sale Bills)" : "বিক্রির ইতিহাস"}</h3>
      <div className="tblwrap"><table><thead><tr><th>বিল নং</th><th>তারিখ</th><th>ক্রেতা</th><th>পণ্য</th><th>পেমেন্ট</th><th className="num">মোট</th><th className="num">বাকি</th><th></th></tr></thead>
        <tbody>{data.sales.slice(0, 30).map((s) => (
          <tr key={s.id}><td>{bn(s.no)}</td><td>{bn(s.date)}</td><td>{s.customer}</td>
            <td>{bn(s.items.reduce((a, i) => a + i.qty, 0))}টি</td><td><span className="badge b-blue">{s.pay}</span></td>
            <td className="num"><b>{money(s.total, cur)}</b></td>
            <td className="num">{s.due > 0 ? <span className="badge b-amber">{money(s.due, cur)}</span> : "—"}</td>
            <td style={{ whiteSpace: "nowrap" }}>
              <button className="icon-btn" title="বিল দেখুন" onClick={() => setView(s)}>🧾</button>
              <button className="icon-btn" title="বাতিল" onClick={() => cancel(s)}>🗑️</button>
            </td></tr>
        ))}</tbody></table></div>
      {view && <InvoiceModal inv={view} data={data} cur={cur} onClose={() => setView(null)} />}
    </div>
  );
}

function Products({ data, cur, update, toast }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("সব");
  const [edit, setEdit] = useState(null);
  const [labels, setLabels] = useState(null);
  const [labelCopies, setLabelCopies] = useState(12);
  const [labelSize, setLabelSize] = useState("price");
  const [adjust, setAdjust] = useState(null);
  const [onlyLow, setOnlyLow] = useState(false);
  const [pnl, setPnl] = useState(null);
  const importRef = useRef(null);
  const settingCats = splitList(data.settings.categories, CATS);
  const settingUnits = splitList(data.settings.units, ["পিস", "কেজি", "লিটার", "প্যাকেট"]);
  const cats = ["সব", ...new Set([...settingCats, ...data.products.map((p) => p.cat)])];
  const list = data.products.filter((p) => (cat === "সব" || p.cat === cat) && (!onlyLow || p.stock <= (p.low ?? 10)) && (p.name.includes(q) || p.barcode.includes(q) || (p.brand || "").includes(q)));
  const itemPnl = (prod) => {
    let qty = 0, rev = 0, profit = 0, buyQty = 0, buyAmt = 0;
    data.sales.forEach((x) => x.items.forEach((i) => { if (i.pid === prod.id || i.name === prod.name) { qty += i.qty; rev += i.qty * i.price; profit += i.qty * (i.price - i.cost); } }));
    (data.purchases || []).forEach((x) => x.items.forEach((i) => { if (i.pid === prod.id) { buyQty += i.qty; buyAmt += i.qty * i.cost; } }));
    return { qty, rev, profit, buyQty, buyAmt };
  };
  const exportItems = () => {
    const fields = extraFields(data.settings, "item");
    const head = ["নাম", "শ্রেণি", "বারকোড", "ব্র্যান্ড", "HSN/SAC", "কেনা দাম", "বিক্রি দাম", "MRP", "পাইকারি দাম", "ভ্যাট %", "স্টক", "একক", "মেয়াদ", "কম স্টক সীমা", "অনলাইনে আছে", ...fields];
    const rows = data.products.map((x) => [x.name, x.cat, x.barcode, x.brand || "", x.hsn || "", x.cost, x.price, x.mrp ?? x.price, x.wholesale ?? x.price, x.taxRate ?? "", x.stock, x.unit, x.expiry, x.low, x.online === false ? "না" : "হ্যাঁ", ...fields.map((f) => (x.extra || {})[f] || "")]);
    downloadFile("smart-bazar-items.csv", [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n"));
    toast("⬇️ আইটেম এক্সপোর্ট হয়েছে (CSV/Excel)");
  };
  const importItems = (file) => {
    if (!file) return;
    file.text().then((text) => {
      const rows = parseCSV(text);
      if (rows.length < 2) { toast("⚠️ ফাইলে আইটেম পাওয়া যায়নি"); return; }
      const head = rows[0].map((h) => String(h).trim());
      const idx = (names) => head.findIndex((h) => names.some((n) => h.toLowerCase().includes(n)));
      const ix = { name: idx(["নাম", "name", "item"]), cat: idx(["শ্রেণি", "category"]), barcode: idx(["বারকোড", "barcode"]), brand: idx(["ব্র্যান্ড", "brand"]), hsn: idx(["hsn"]), cost: idx(["কেনা", "purchase", "cost"]), price: idx(["বিক্রি", "sale", "price"]), mrp: idx(["mrp"]), wholesale: idx(["পাইকারি", "wholesale"]), tax: idx(["ভ্যাট", "vat", "tax"]), stock: idx(["স্টক", "stock", "qty"]), unit: idx(["একক", "unit"]), expiry: idx(["মেয়াদ", "expiry"]) };
      if (ix.name < 0) { toast("⚠️ প্রথম সারিতে ‘নাম’ কলাম লাগবে — এক্সপোর্ট করা ফাইলটাই নমুনা"); return; }
      const fields = extraFields(data.settings, "item");
      let added = 0, updated = 0;
      const incoming = rows.slice(1).map((r) => {
        const get = (k) => ix[k] >= 0 ? String(r[ix[k]] || "").trim() : "";
        const num = (k) => Number(get(k).replace(/[^0-9.\-]/g, "")) || 0;
        const extra = {}; fields.forEach((f) => { const i = head.indexOf(f); if (i >= 0) extra[f] = r[i] || ""; });
        return { name: get("name"), cat: get("cat") || "অন্যান্য", barcode: get("barcode"), brand: get("brand"), hsn: get("hsn"), cost: num("cost"), price: num("price"), mrp: num("mrp"), wholesale: num("wholesale"), taxRate: get("tax"), stock: num("stock"), unit: get("unit") || "পিস", expiry: get("expiry") || "2099-12-31", extra };
      }).filter((x) => x.name);
      update((d) => {
        incoming.forEach((inc) => {
          const ex = d.products.find((x) => (inc.barcode && x.barcode === inc.barcode) || x.name === inc.name);
          if (ex) { Object.assign(ex, { ...inc, barcode: inc.barcode || ex.barcode, mrp: inc.mrp || ex.mrp, wholesale: inc.wholesale || ex.wholesale }); updated++; }
          else { d.products.unshift({ ...inc, id: uid("p"), barcode: inc.barcode || ("880" + Math.floor(100000000 + Math.random() * 900000000)), mrp: inc.mrp || inc.price, wholesale: inc.wholesale || inc.price, low: Number(d.settings.defaultLow) || 10, online: true }); added++; }
        });
      }, `✅ ইমপোর্ট শেষ — নতুন ${bn(added)}টি, আপডেট ${bn(updated)}টি`);
    }).catch(() => toast("⚠️ ফাইল পড়া যায়নি"));
  };
  const blank = { id: "", name: "", cat: settingCats[0] || "মুদি", barcode: genBarcode(data.products, data.settings.barcodePrefix), plu: "", weighed: false, offerPrice: "", offerText: "", buyQty: "", freeQty: "", favourite: false, cost: "", price: "", stock: "", unit: settingUnits[0] || "পিস", expiry: "", low: Number(data.settings.defaultLow) || 10, brand: "", hsn: "", mrp: "", wholesale: "", taxRate: "", online: true, extra: {}, newFieldName: "", newFieldValue: "" };
  const saveAdjust = () => {
    const qty = Number(adjust.qty) || 0;
    if (!qty) { toast("কত বাড়বে/কমবে লিখুন (কমাতে মাইনাস দিন)"); return; }
    update((d) => {
      const p = d.products.find((x) => x.id === adjust.id);
      if (p) p.stock = Math.max(0, p.stock + qty);
      logStock(d, adjust.id, adjust.name, qty, "স্টক সমন্বয়", adjust.reason || "");
    }, "✅ স্টক সমন্বয় হয়েছে");
    setAdjust(null);
  };
  const save = () => {
    if (!edit.name.trim()) { toast("পণ্যের নাম দিন"); return; }
    const extra = { ...(edit.extra || {}) };
    if (edit.newFieldName && edit.newFieldName.trim()) extra[edit.newFieldName.trim()] = edit.newFieldValue || "";
    const dup = data.products.find((x) => x.id !== edit.id && edit.barcode && String(x.barcode) === String(edit.barcode).trim());
    if (dup) { toast("⚠️ এই বারকোড আগেই আছে: " + dup.name + " — নতুন বারকোড বানিয়ে নিন"); return; }
    const p = { ...edit, extra, barcode: String(edit.barcode || "").trim() || genBarcode(data.products, data.settings.barcodePrefix), plu: String(edit.plu || "").trim(), weighed: !!edit.weighed, offerPrice: Number(edit.offerPrice) || "", offerText: edit.offerText || "", buyQty: Number(edit.buyQty) || "", freeQty: Number(edit.freeQty) || "", favourite: !!edit.favourite, cost: Number(edit.cost) || 0, price: Number(edit.price) || 0, stock: Number(edit.stock) || 0, low: Number(edit.low) || 10, expiry: edit.expiry || "2099-12-31", mrp: Number(edit.mrp) || Number(edit.price) || 0, wholesale: Number(edit.wholesale) || Number(edit.price) || 0 };
    delete p.newFieldName; delete p.newFieldValue;
    update((d) => {
      if (p.id) { const i = d.products.findIndex((x) => x.id === p.id); d.products[i] = p; }
      else d.products.unshift({ ...p, id: uid("p") });
    }, "✅ পণ্য সেভ হয়েছে");
    setEdit(null);
  };
  return (
    <div className="card">
      <div className="toolbar">
        <h3 style={{ margin: 0, flex: "none" }}>📦 পণ্য ও স্টক ({bn(data.products.length)}টি)</h3>
        <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 নাম বা বারকোড খুঁজুন" />
        <select style={{ width: 170, flex: "none" }} value={cat} onChange={(e) => setCat(e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <button className="btn" onClick={() => setEdit(blank)}>➕ নিজের মতো আইটেম যোগ</button>
        <button className={"btn " + (onlyLow ? "gold" : "light")} onClick={() => setOnlyLow(!onlyLow)}>📉 কম স্টক ({bn(data.products.filter((x) => x.stock <= (x.low ?? 10)).length)})</button>
        <button className="btn gold" onClick={() => { let n = 0; update((d) => { d.products.forEach((x) => { if (!x.barcode) { x.barcode = genBarcode(d.products, d.settings.barcodePrefix); n++; } }); }, n ? "🏷️ " + bn(n) + "টি পণ্যে নতুন বারকোড বসেছে" : "সব পণ্যেই বারকোড আছে"); }}>🏷️ বারকোড নেই এমন পণ্যে বানান</button>
        <button className="btn light" onClick={exportItems}>⬆️ এক্সপোর্ট</button>
        <button className="btn light" onClick={() => importRef.current && importRef.current.click()}>⬇️ ইমপোর্ট (CSV)</button>
        <input ref={importRef} type="file" accept=".csv,text/csv" style={{ display: "none" }} onChange={(e) => { importItems(e.target.files[0]); e.target.value = ""; }} />
      </div>
      <div className="tblwrap"><table>
        <thead><tr><th>পণ্য</th><th>শ্রেণি</th><th>বারকোড</th><th className="num">কেনা দাম</th><th className="num">বিক্রি দাম</th><th className="num">লাভ</th><th className="num">স্টক</th><th>মেয়াদ</th><th></th></tr></thead>
        <tbody>{list.map((p) => {
          const dl = daysTo(p.expiry);
          return (
            <tr key={p.id}>
              <td><b>{p.favourite ? "⭐ " : ""}{p.name}</b>{p.brand ? <div className="muted">{p.brand}</div> : null}<div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 3 }}>{isWeighed(p) && <span className="badge b-blue">⚖️ ওজন{p.plu ? " · PLU " + bn(p.plu) : ""}</span>}{effPrice(p) < p.price && <span className="badge b-amber">🏷️ অফার {money(effPrice(p), cur)}</span>}{Number(p.buyQty) > 0 && Number(p.freeQty) > 0 && <span className="badge b-green">{bn(p.buyQty)} কিনলে {bn(p.freeQty)} ফ্রি</span>}{p.online === false && <span className="badge b-gray">অনলাইনে নেই</span>}</div></td><td><span className="badge b-gray">{p.cat}</span></td>
              <td><Barcode code={p.barcode} h={26} /></td>
              <td className="num">{money(p.cost, cur)}</td><td className="num"><b>{money(effPrice(p), cur)}</b>{effPrice(p) < p.price ? <div className="muted"><s>{money(p.price, cur)}</s></div> : null}</td>
              <td className="num">{money(p.price - p.cost, cur)}</td>
              <td className="num">{p.stock <= (p.low ?? 10) ? <span className="badge b-amber">{bn(p.stock)} {p.unit} ⚠️</span> : <span className="badge b-green">{bn(p.stock)} {p.unit}</span>}</td>
              <td>{dl < 0 ? <span className="badge b-red">মেয়াদ শেষ</span> : dl <= 30 ? <span className="badge b-amber">{bn(dl)} দিন</span> : bn(p.expiry)}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="icon-btn" title="আইটেমভিত্তিক লাভ-লস" onClick={() => setPnl(p)}>📊</button>
                <button className="icon-btn" title="স্টক বাড়ান/কমান" onClick={() => setAdjust({ ...p, qty: "", reason: "" })}>⚖️</button>
                <button className="icon-btn" title="বারকোড লেবেল" onClick={() => setLabels(p)}>🏷️</button>
                <button className="icon-btn" title="সম্পাদনা" onClick={() => setEdit({ ...p })}>✏️</button>
                <button className="icon-btn" title="মুছুন" onClick={() => confirm(p.name + " মুছে ফেলবেন?") && update((d) => { d.products = d.products.filter((x) => x.id !== p.id); }, "পণ্য মোছা হয়েছে")}>🗑️</button>
              </td>
            </tr>
          );
        })}</tbody></table></div>
      {!list.length && <div className="empty">কোনো পণ্য নেই</div>}
      {edit && (
        <Modal title={edit.id ? "✏️ পণ্য সম্পাদনা" : "➕ নতুন পণ্য"} onClose={() => setEdit(null)}>
          <div className="fgrid">
            <Field label="পণ্যের নাম *" full><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="যেমন: মিনিকেট চাল ৫ কেজি" /></Field>
            <Field label="শ্রেণি"><select value={edit.cat} onChange={(e) => setEdit({ ...edit, cat: e.target.value })}>{[...new Set([...settingCats, edit.cat])].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="বারকোড নম্বর (EAN-13)"><div style={{ display: "flex", gap: 6 }}><input value={edit.barcode} onChange={(e) => setEdit({ ...edit, barcode: e.target.value })} placeholder="স্ক্যান করুন বা বানান" /><button type="button" className="btn gold sm" style={{ flex: "none" }} onClick={() => setEdit({ ...edit, barcode: genBarcode(data.products.filter((x) => x.id !== edit.id), data.settings.barcodePrefix) })}>🏷️ নতুন বানান</button></div>{edit.barcode && String(edit.barcode).length === 13 && !validEan13(edit.barcode) ? <small style={{ color: "#b91c1c", fontWeight: 700 }}>⚠️ চেক ডিজিট মিলছে না — স্ক্যানারে নাও পড়তে পারে</small> : edit.barcode && validEan13(edit.barcode) ? <small style={{ color: "#0b6e3f", fontWeight: 700 }}>✅ সঠিক EAN-13 বারকোড</small> : null}</Field>
            <Field label="PLU নম্বর (ওজন/সবজির দ্রুত কোড)"><input value={edit.plu || ""} onChange={(e) => setEdit({ ...edit, plu: e.target.value.replace(/\D/g, "") })} placeholder="যেমন: 101 (আলু)" /></Field>
            <Field label="⚖️ ওজন পণ্য? (কেজি/গ্রামে বিক্রি)"><select value={edit.weighed ? "হ্যাঁ" : "না"} onChange={(e) => setEdit({ ...edit, weighed: e.target.value === "হ্যাঁ", unit: e.target.value === "হ্যাঁ" && !["কেজি", "গ্রাম"].includes(edit.unit) ? "কেজি" : edit.unit })}><option>না</option><option>হ্যাঁ</option></select></Field>
            <Field label="⭐ কাউন্টারে বেশি বিক্রি (উপরে থাকবে)?"><select value={edit.favourite ? "হ্যাঁ" : "না"} onChange={(e) => setEdit({ ...edit, favourite: e.target.value === "হ্যাঁ" })}><option>না</option><option>হ্যাঁ</option></select></Field>
            <Field label={"🏷️ অফার দাম (" + cur + ") — ফাঁকা = অফার নেই"}><input type="number" min="0" value={edit.offerPrice ?? ""} onChange={(e) => setEdit({ ...edit, offerPrice: e.target.value })} placeholder="বিক্রি দামের চেয়ে কম" /></Field>
            <Field label="অফারের লেখা (বিলে দেখাবে)"><input value={edit.offerText || ""} onChange={(e) => setEdit({ ...edit, offerText: e.target.value })} placeholder="যেমন: ঈদ অফার / আজকের অফার" /></Field>
            <Field label="🎁 কয়টা কিনলে"><input type="number" min="0" value={edit.buyQty ?? ""} onChange={(e) => setEdit({ ...edit, buyQty: e.target.value })} placeholder="যেমন: 2" /></Field>
            <Field label="🎁 কয়টা ফ্রি"><input type="number" min="0" value={edit.freeQty ?? ""} onChange={(e) => setEdit({ ...edit, freeQty: e.target.value })} placeholder="যেমন: 1" /></Field>
            <Field label={"কেনা দাম (" + cur + ")"}><input type="number" value={edit.cost} onChange={(e) => setEdit({ ...edit, cost: e.target.value })} /></Field>
            <Field label={"বিক্রি দাম (" + cur + ")"}><input type="number" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></Field>
            <Field label="স্টক পরিমাণ"><input type="number" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: e.target.value })} /></Field>
            <Field label="একক"><select value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })}>{[...new Set([...settingUnits, edit.unit])].map((u) => <option key={u}>{u}</option>)}</select></Field>
            <Field label="মেয়াদ শেষের তারিখ"><input type="date" value={edit.expiry} onChange={(e) => setEdit({ ...edit, expiry: e.target.value })} /></Field>
            <Field label="কম স্টক সতর্কতা (এর নিচে গেলে)"><input type="number" value={edit.low} onChange={(e) => setEdit({ ...edit, low: e.target.value })} /></Field>
            <Field label="ব্র্যান্ড"><input value={edit.brand || ""} onChange={(e) => setEdit({ ...edit, brand: e.target.value })} /></Field>
            <Field label="HSN / SAC কোড"><input value={edit.hsn || ""} onChange={(e) => setEdit({ ...edit, hsn: e.target.value })} /></Field>
            <Field label={"MRP (" + cur + ")"}><input type="number" value={edit.mrp ?? ""} onChange={(e) => setEdit({ ...edit, mrp: e.target.value })} /></Field>
            <Field label={"পাইকারি দাম (" + cur + ")"}><input type="number" value={edit.wholesale ?? ""} onChange={(e) => setEdit({ ...edit, wholesale: e.target.value })} /></Field>
            <Field label="ভ্যাট / ট্যাক্স % (এই আইটেমে)"><input type="number" value={edit.taxRate ?? ""} onChange={(e) => setEdit({ ...edit, taxRate: e.target.value })} placeholder="ফাঁকা = সাধারণ ভ্যাট" /></Field>
            <Field label="অনলাইন স্টোরে দেখাবে?">
              <select value={edit.online === false ? "না" : "হ্যাঁ"} onChange={(e) => setEdit({ ...edit, online: e.target.value === "হ্যাঁ" })}><option>হ্যাঁ</option><option>না</option></select></Field>
            {extraFields(data.settings, "item").map((f) => (
              <Field key={f} label={f}><input value={(edit.extra || {})[f] || ""} onChange={(e) => setEdit({ ...edit, extra: { ...(edit.extra || {}), [f]: e.target.value } })} /></Field>
            ))}
            <Field label="✏️ নিজের নতুন ফিল্ডের নাম"><input value={edit.newFieldName || ""} onChange={(e) => setEdit({ ...edit, newFieldName: e.target.value })} placeholder="যেমন: রং / সাইজ / ওয়ারেন্টি" /></Field>
            <Field label="সেই ফিল্ডের মান"><input value={edit.newFieldValue || ""} onChange={(e) => setEdit({ ...edit, newFieldValue: e.target.value })} /></Field>
          </div>
          {Object.entries(edit.extra || {}).filter(([k]) => !extraFields(data.settings, "item").includes(k)).length > 0 && (
            <div className="prev-due">{Object.entries(edit.extra || {}).filter(([k]) => !extraFields(data.settings, "item").includes(k)).map(([k, v]) => <span key={k}>{k}: <b>{v}</b></span>)}</div>
          )}
          <div style={{ textAlign: "center", margin: "14px 0" }}><Barcode code={edit.barcode} /></div>
          <div className="row"><button className="btn" onClick={save}>💾 সেভ করুন</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
      {pnl && (() => { const v = itemPnl(pnl); return (
        <Modal title={"📊 আইটেমভিত্তিক লাভ-লস — " + pnl.name} onClose={() => setPnl(null)}>
          <div className="grid g2">
            <div className="card kpi blue"><div className="t">মোট বিক্রি</div><div className="n">{bn(v.qty)} {pnl.unit}</div><div className="muted">{money(v.rev, cur)}</div></div>
            <div className="card kpi"><div className="t">মোট লাভ</div><div className="n" style={{ color: v.profit >= 0 ? "#0b6e3f" : "#dc2626" }}>{money(v.profit, cur)}</div></div>
            <div className="card kpi warn"><div className="t">মোট কেনা</div><div className="n">{bn(v.buyQty)} {pnl.unit}</div><div className="muted">{money(v.buyAmt, cur)}</div></div>
            <div className="card kpi"><div className="t">এখন স্টক</div><div className="n">{bn(pnl.stock)} {pnl.unit}</div><div className="muted">মূল্য {money(pnl.stock * pnl.cost, cur)}</div></div>
          </div>
          <div className="total-line"><span>কেনা দাম / বিক্রি দাম</span><b>{money(pnl.cost, cur)} / {money(pnl.price, cur)}</b></div>
          <div className="total-line"><span>প্রতি {pnl.unit}-এ লাভ</span><b>{money(pnl.price - pnl.cost, cur)}</b></div>
          <button className="btn light" style={{ marginTop: 12 }} onClick={() => setPnl(null)}>বন্ধ করুন</button>
        </Modal>); })()}
      {labels && (
        <Modal title={"🏷️ বারকোড লেবেল প্রিন্ট — " + labels.name} onClose={() => setLabels(null)} wide>
          <div className="row" style={{ marginBottom: 12 }}>
            <div><label>কয়টা লেবেল ছাপাবেন</label>
              <select value={labelCopies} onChange={(e) => setLabelCopies(Number(e.target.value))}>
                {[6, 12, 24, 30, 48].map((n) => <option key={n} value={n}>{bn(n)}টি</option>)}
              </select></div>
            <div><label>লেবেলের ধরন</label>
              <select value={labelSize} onChange={(e) => setLabelSize(e.target.value)}>
                <option value="price">দামের লেবেল (পণ্যের গায়ে)</option>
                <option value="shelf">শেলফ লেবেল (বড় দাম)</option>
                <option value="offer">অফার লেবেল (লাল ব্যানার)</option>
              </select></div>
          </div>
          <div className={"label-sheet " + labelSize}>
            {[...Array(labelCopies)].map((_, i) => (
              <div key={i} className="price-label">
                {labelSize === "offer" && <div className="label-offer-band">🏷️ অফার{effPrice(labels) < labels.price ? " " + bn(Math.round((1 - effPrice(labels) / labels.price) * 100)) + "% ছাড়" : ""}</div>}
                <b>{labels.name}</b>
                <div className="label-price">{money(effPrice(labels), cur)}{isWeighed(labels) ? <small> /{labels.unit}</small> : null}{effPrice(labels) < labels.price ? <s>{money(labels.price, cur)}</s> : null}</div>
                {Number(labels.buyQty) > 0 && Number(labels.freeQty) > 0 && <div className="label-bundle">🎁 {bn(labels.buyQty)} কিনলে {bn(labels.freeQty)} ফ্রি</div>}
                {labels.plu ? <div className="label-plu">PLU {bn(labels.plu)}</div> : null}
                <Barcode code={labels.barcode} h={38} />
                <div className="label-shop">{data.settings.shop}</div>
              </div>
            ))}
          </div>
          <div id="print-area">
            <div className={"label-sheet " + labelSize}>
              {[...Array(labelCopies)].map((_, i) => (
                <div key={i} className="price-label">
                  {labelSize === "offer" && <div className="label-offer-band">🏷️ অফার{effPrice(labels) < labels.price ? " " + bn(Math.round((1 - effPrice(labels) / labels.price) * 100)) + "% ছাড়" : ""}</div>}
                  <b>{labels.name}</b>
                  <div className="label-price">{money(effPrice(labels), cur)}{isWeighed(labels) ? <small> /{labels.unit}</small> : null}{effPrice(labels) < labels.price ? <s>{money(labels.price, cur)}</s> : null}</div>
                  {Number(labels.buyQty) > 0 && Number(labels.freeQty) > 0 && <div className="label-bundle">🎁 {bn(labels.buyQty)} কিনলে {bn(labels.freeQty)} ফ্রি</div>}
                  {labels.plu ? <div className="label-plu">PLU {bn(labels.plu)}</div> : null}
                  <Barcode code={labels.barcode} h={38} />
                  <div className="label-shop">{data.settings.shop}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={() => window.print()}>🖨️ লেবেল প্রিন্ট / PDF</button>
            <button className="btn light" onClick={() => setLabels(null)}>বন্ধ করুন</button>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>A4 কাগজে ছাপিয়ে কেটে পণ্য/শেলফে লাগান। বারকোড না থাকলে পণ্য সম্পাদনায় “🏷️ নতুন বানান” চাপুন।</p>
        </Modal>
      )}
      {adjust && (
        <Modal title={"⚖️ স্টক সমন্বয় — " + adjust.name} onClose={() => setAdjust(null)}>
          <p>এখন স্টক: <b>{bn(adjust.stock)} {adjust.unit}</b></p>
          <div className="fgrid">
            <Field label="কত বাড়বে / কমবে (কমাতে -5 এভাবে)"><input type="number" value={adjust.qty} onChange={(e) => setAdjust({ ...adjust, qty: e.target.value })} placeholder="যেমন: 20 বা -3" /></Field>
            <Field label="কারণ"><input value={adjust.reason} onChange={(e) => setAdjust({ ...adjust, reason: e.target.value })} placeholder="নষ্ট / গোনায় ভুল / নতুন মাল" /></Field>
          </div>
          <div className="total-line grand"><span>নতুন স্টক হবে</span><span>{bn(Math.max(0, adjust.stock + (Number(adjust.qty) || 0)))} {adjust.unit}</span></div>
          <div className="row" style={{ marginTop: 12 }}><button className="btn" onClick={saveAdjust}>✅ সেভ করুন</button><button className="btn light" onClick={() => setAdjust(null)}>বাতিল</button></div>
        </Modal>
      )}
      <div className="card" style={{ marginTop: 14 }}>
        <h3>📦 স্টকের হিসাব (আসা-যাওয়ার ইতিহাস)</h3>
        <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th>পণ্য</th><th>ধরন</th><th className="num">পরিমাণ</th><th>নোট</th></tr></thead>
          <tbody>{(data.stockMoves || []).slice(0, 40).map((m) => (
            <tr key={m.id}><td>{bn(m.date)}</td><td><b>{m.name}</b></td>
              <td><span className={"badge " + (m.qty >= 0 ? "b-green" : "b-red")}>{m.kind}</span></td>
              <td className="num"><b>{m.qty >= 0 ? "+" : ""}{bn(m.qty)}</b></td><td>{m.note}</td></tr>
          ))}</tbody></table></div>
        {!(data.stockMoves || []).length && <div className="empty">এখনো স্টকের আসা-যাওয়া নেই</div>}
      </div>
    </div>
  );
}

function PartyFields({ data, value, setValue }) {
  const st = data.settings;
  return (<>
    {st.partyTrn && <Field label="TRN নম্বর"><input value={value.trn || ""} onChange={(e) => setValue({ ...value, trn: e.target.value })} placeholder="Tax Registration Number" /></Field>}
    {st.partyGrouping && <Field label="পার্টি গ্রুপ"><select value={value.group || ""} onChange={(e) => setValue({ ...value, group: e.target.value })}>
      <option value="">গ্রুপ নেই</option>{splitList(st.partyGroups, []).map((g) => <option key={g}>{g}</option>)}</select></Field>}
    <Field label="ইমেইল"><input value={value.email || ""} onChange={(e) => setValue({ ...value, email: e.target.value })} /></Field>
    {st.partyShipping && <Field label="শিপিং / ডেলিভারির ঠিকানা" full><input value={value.shippingAddress || ""} onChange={(e) => setValue({ ...value, shippingAddress: e.target.value })} placeholder="বিলের ঠিকানা থেকে আলাদা হলে" /></Field>}
    {extraFields(st, "party").map((f) => (
      <Field key={f} label={f}><input value={(value.extra || {})[f] || ""} onChange={(e) => setValue({ ...value, extra: { ...(value.extra || {}), [f]: e.target.value } })} /></Field>
    ))}
  </>);
}

function Purchase({ data, cur, update, toast }) {
  const [supEdit, setSupEdit] = useState(null);
  const [buy, setBuy] = useState(null); // {supplierId, date, items:[{pid,qty,cost}], paid, note}
  const [payTo, setPayTo] = useState(null);
  const [filterSup, setFilterSup] = useState("all");
  const [query, setQuery] = useState("");
  const [detailSup, setDetailSup] = useState(null);
  const [viewPur, setViewPur] = useState(null);
  const blankSup = { id: "", name: "", phone: "", address: "", due: 0, trn: "", group: "", shippingAddress: "", email: "", extra: {} };
  const purchases = data.purchases || [];
  const payments = data.payments || [];
  const unitOf = (i) => i.unit || data.products.find((p) => p.id === i.pid)?.unit || "";
  const supPurchases = (s) => purchases.filter((p) => p.supplierId === s.id || (!p.supplierId && p.supplier === s.name));
  const supStats = (s) => {
    const list = supPurchases(s);
    const pays = payments.filter((x) => x.type === "সাপ্লায়ার পরিশোধ" && x.party === s.name);
    return {
      count: list.length,
      total: list.reduce((a, p) => a + (Number(p.total) || 0), 0),
      // পারচেসে জমা + আলাদা পরিশোধ (যে অংশ কোনো পারচেসে বসেনি)
      paid: list.reduce((a, p) => a + (Number(p.paid) || 0), 0)
        + pays.reduce((a, x) => a + Math.max(0, (Number(x.amount) || 0) - (Number(x.allocated) || 0)), 0),
      qty: list.reduce((a, p) => a + p.items.reduce((b, i) => b + (Number(i.qty) || 0), 0), 0),
    };
  };
  const month = today().slice(0, 7);
  const totalPurchase = purchases.reduce((a, p) => a + (Number(p.total) || 0), 0);
  const monthPurchase = purchases.filter((p) => String(p.date).startsWith(month)).reduce((a, p) => a + (Number(p.total) || 0), 0);
  const totalDue = data.suppliers.reduce((a, s) => a + (Number(s.due) || 0), 0);
  const shown = purchases.filter((p) => {
    if (filterSup !== "all" && p.supplierId !== filterSup) return false;
    const q = query.trim();
    if (!q) return true;
    return p.supplier.includes(q) || String(p.no || "").includes(q) || p.items.some((i) => i.name.includes(q));
  });

  const saveSup = () => {
    if (!supEdit.name.trim()) { toast("সাপ্লায়ারের নাম দিন"); return; }
    update((d) => {
      if (supEdit.id) { const i = d.suppliers.findIndex((x) => x.id === supEdit.id); d.suppliers[i] = { ...supEdit, due: Number(supEdit.due) || 0 }; }
      else d.suppliers.push({ ...supEdit, id: uid("s"), due: Number(supEdit.due) || 0 });
    }, "✅ সাপ্লায়ার সেভ হয়েছে");
    setSupEdit(null);
  };
  const startBuy = (sup) => {
    if (!data.suppliers.length) { toast("আগে সাপ্লায়ার যোগ করুন"); setSupEdit(blankSup); return; }
    if (!data.products.length) { toast("আগে পণ্য যোগ করুন"); return; }
    setBuy({
      supplierId: sup?.id || data.suppliers[0].id, date: today(), note: "", paid: "",
      discount: 0, payType: "ক্যাশ", payMethod: "নগদ",
      items: [{ pid: data.products[0].id, qty: 10, cost: data.products[0].cost || 0 }],
    });
  };
  const buySup = buy ? data.suppliers.find((s) => s.id === buy.supplierId) : null;
  const buySubtotal = buy ? buy.items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.cost) || 0), 0) : 0;
  const buyDiscount = buy ? Math.min(Math.max(0, Number(buy.discount) || 0), buySubtotal) : 0;
  const buyTotal = buySubtotal - buyDiscount;
  const buyQty = buy ? buy.items.reduce((a, i) => a + (Number(i.qty) || 0), 0) : 0;
  // ক্যাশ: পুরো টাকা এখনই, সাপ্লায়ারের বাকি বাড়বে না। ক্রেডিট: বাকিটা সাপ্লায়ারের খাতায়
  const buyPaid = buy ? (buy.payType === "ক্যাশ" ? buyTotal : Math.min(Math.max(0, Number(buy.paid) || 0), buyTotal)) : 0;
  const buyDue = buyTotal - buyPaid;
  const saveBuy = () => {
    const raw = buy.items.filter((i) => i.pid && Number(i.qty) > 0 && Number(i.cost) >= 0);
    if (!buy.supplierId || !raw.length) { toast("সাপ্লায়ার ও আইটেম বেছে নিন"); return; }
    const sup = data.suppliers.find((s) => s.id === buy.supplierId);
    if (!sup) { toast("সাপ্লায়ার পাওয়া যায়নি"); return; }
    // একই আইটেম দুইবার থাকলে এক লাইনে মিলিয়ে দেওয়া হয়
    const merged = [];
    raw.forEach((i) => {
      const ex = merged.find((x) => x.pid === i.pid);
      if (ex) { const q = ex.qty + Number(i.qty); ex.cost = q ? Math.round(((ex.cost * ex.qty + Number(i.cost) * Number(i.qty)) / q) * 100) / 100 : ex.cost; ex.qty = q; }
      else merged.push({ pid: i.pid, qty: Number(i.qty), cost: Number(i.cost) || 0 });
    });
    const subtotal = merged.reduce((a, i) => a + i.qty * i.cost, 0);
    const discount = Math.min(Math.max(0, Number(buy.discount) || 0), subtotal);
    const total = subtotal - discount;
    const paid = buy.payType === "ক্যাশ" ? total : Math.min(Math.max(0, Number(buy.paid) || 0), total);
    const due = total - paid;
    const prevDue = Number(sup.due) || 0;
    const pur = {
      id: uid("pur"), no: "PUR-" + Date.now().toString().slice(-6),
      date: buy.date || today(), supplierId: sup.id, supplier: sup.name,
      supplierPhone: sup.phone || "", supplierAddress: sup.address || "",
      items: merged.map((i) => {
        const p = data.products.find((x) => x.id === i.pid);
        return { pid: i.pid, name: p?.name || "", unit: p?.unit || "", qty: i.qty, cost: i.cost, total: i.qty * i.cost };
      }),
      subtotal, discount, total, paid, due, prevDue, dueAfter: prevDue + due,
      payType: buy.payType || "ক্যাশ", payMethod: buy.payMethod || "নগদ", note: buy.note || "",
    };
    update((d) => {
      merged.forEach((i) => {
        const p = d.products.find((x) => x.id === i.pid);
        if (p) { p.stock += i.qty; if (i.cost > 0) p.cost = i.cost; logStock(d, i.pid, p.name, i.qty, "পারচেস", sup.name); }
      });
      const s = d.suppliers.find((x) => x.id === sup.id);
      if (s) s.due = prevDue + due; // ক্রেডিটের বাকি সাপ্লায়ারের খাতায় যোগ হয়
      d.purchases.unshift(pur);
    }, "✅ পারচেস সম্পন্ন — স্টক বেড়েছে" + (due > 0 ? ", বাকি " + money(due, cur) : ""));
    setBuy(null);
    setViewPur(pur);
  };
  const savePay = () => {
    const amt = Number(payTo.amount) || 0;
    const dueBefore = Number(payTo.due) || 0;
    if (amt <= 0) { toast("টাকার পরিমাণ দিন"); return; }
    if (amt > dueBefore) { toast("⚠️ বাকির (" + money(dueBefore, cur) + ") বেশি পেমেন্ট দেওয়া যাবে না"); return; }
    const dueAfter = dueBefore - amt;
    update((d) => {
      const s = d.suppliers.find((x) => x.id === payTo.id);
      if (s) s.due = Math.max(0, (Number(s.due) || 0) - amt); // পেমেন্ট দিলেই সাপ্লায়ারের বাকি থেকে অটো মাইনাস
      // পুরনো পারচেসের বাকি আগে কমে, সেই বিলের মোট বাকিও সঙ্গে সঙ্গে কমে দেখায়
      let left = amt, allocated = 0;
      [...d.purchases].reverse().forEach((p) => {
        if (left <= 0) return;
        if (p.supplierId !== payTo.id && p.supplier !== payTo.name) return;
        const cut = Math.min(left, Number(p.due) || 0);
        if (cut > 0) {
          p.due -= cut; p.paid = (Number(p.paid) || 0) + cut;
          if (p.dueAfter != null) p.dueAfter = Math.max(0, (Number(p.dueAfter) || 0) - cut);
          left -= cut; allocated += cut;
        }
      });
      d.payments.unshift({
        id: uid("pay"), date: payTo.date || today(), type: "সাপ্লায়ার পরিশোধ",
        party: payTo.name, supplierId: payTo.id, amount: amt, allocated,
        method: payTo.method || "নগদ", dueBefore, dueAfter, note: payTo.note || "",
      });
    }, "✅ পেমেন্ট হয়েছে — " + payTo.name + "-এর বাকি এখন " + money(dueAfter, cur));
    setPayTo(null);
  };
  const openPay = (s, amount) => setPayTo({ ...s, amount: amount ?? s.due, note: "", method: "নগদ", date: today() });
  const detailStats = detailSup ? supStats(detailSup) : null;
  const detailList = detailSup ? supPurchases(detailSup) : [];
  const detailPays = detailSup ? payments.filter((x) => x.type === "সাপ্লায়ার পরিশোধ" && x.party === detailSup.name) : [];

  return (
    <div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi blue"><div className="t">মোট সাপ্লায়ার</div><div className="n">{bn(data.suppliers.length)} জন</div></div>
        <div className="card kpi"><div className="t">মোট পারচেস (সব সময়)</div><div className="n">{money(totalPurchase, cur)}</div></div>
        <div className="card kpi warn"><div className="t">এ মাসে পারচেস</div><div className="n">{money(monthPurchase, cur)}</div></div>
        <div className="card kpi bad"><div className="t">সাপ্লায়ারকে মোট বাকি</div><div className="n">{money(totalDue, cur)}</div></div>
      </div>

      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0, flex: "none" }}>🚚 পারচেস ও সাপ্লায়ার লিস্ট</h3><div className="grow" />
          <button className="btn gold" onClick={() => startBuy()}>🛒 নতুন পারচেস</button>
          <button className="btn" onClick={() => setSupEdit(blankSup)}>➕ সাপ্লায়ার যোগ</button>
        </div>
        {data.suppliers.length === 0 ? <div className="empty">কোনো সাপ্লায়ার নেই — “➕ সাপ্লায়ার যোগ” চাপুন</div> : (
          <div className="tblwrap"><table>
            <thead><tr><th>সাপ্লায়ার</th><th className="num">পারচেস</th><th className="num">মোট কেনা</th><th className="num">মোট জমা</th><th className="num">বাকি (দেনা)</th><th></th></tr></thead>
            <tbody>{data.suppliers.map((s) => {
              const st = supStats(s);
              return (
                <tr key={s.id}>
                  <td><b>{s.name}</b>{s.group && data.settings.partyGrouping ? <span className="badge b-blue" style={{ marginLeft: 6 }}>{s.group}</span> : null}<div className="muted">{bn(s.phone)}{s.address ? " · " + s.address : ""}{s.trn && data.settings.partyTrn ? " · TRN " + bn(s.trn) : ""}</div></td>
                  <td className="num">{bn(st.count)} বার<div className="muted">{bn(st.qty)}টি আইটেম</div></td>
                  <td className="num"><b>{money(st.total, cur)}</b></td>
                  <td className="num">{money(st.paid, cur)}</td>
                  <td className="num">{s.due > 0 ? <span className="badge b-red">{money(s.due, cur)}</span> : <span className="badge b-green">বাকি নেই</span>}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn sm gold" onClick={() => startBuy(s)}>🛒 পারচেস</button>{" "}
                    <button className="btn sm light" onClick={() => setDetailSup(s)}>📋 হিসাব</button>{" "}
                    {s.due > 0 && <><button className="btn sm" onClick={() => openPay(s)}>💵 পেমেন্ট দিন</button>{" "}</>}
                    <button className="icon-btn" onClick={() => setSupEdit({ ...s })}>✏️</button>
                    <button className="icon-btn" onClick={() => confirm(s.name + " মুছে ফেলবেন? পারচেসের ইতিহাস থেকে যাবে।") && update((d) => { d.suppliers = d.suppliers.filter((x) => x.id !== s.id); }, "মোছা হয়েছে")}>🗑️</button>
                  </td>
                </tr>
              );
            })}</tbody>
          </table></div>
        )}
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="toolbar">
          <h3 style={{ margin: 0, flex: "none" }}>📥 পারচেসের বিস্তারিত হিসাব</h3><div className="grow" />
          <div style={{ minWidth: 190 }}><label>সাপ্লায়ার অনুযায়ী</label>
            <select value={filterSup} onChange={(e) => setFilterSup(e.target.value)}>
              <option value="all">সব সাপ্লায়ার</option>
              {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select></div>
          <div style={{ minWidth: 190 }}><label>আইটেম / সাপ্লায়ার খুঁজুন</label>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="যেমন: চাল" /></div>
        </div>
        {shown.length === 0 ? <div className="empty">কোনো পারচেস পাওয়া যায়নি</div> : shown.slice(0, 30).map((p) => (
          <div className="pur-card" key={p.id}>
            <div className="pur-head">
              <div>
                <b>🚚 {p.supplier}</b>
                <div className="muted">{bn(p.date)}{p.no ? " · " + bn(p.no) : ""}{p.note ? " · " + p.note : ""}</div>
              </div>
              <div className="pur-head-money">
                <span className={"badge " + (payTypeOf(p) === "ক্রেডিট" ? "b-amber" : "b-green")}>{payTypeOf(p) === "ক্রেডিট" ? "📒 ক্রেডিট" : "💵 ক্যাশ"}</span>
                <span>মোট কেনা <b>{money(p.total, cur)}</b></span>
                <span>জমা <b>{money(p.paid, cur)}</b></span>
                <span>{p.due > 0 ? <span className="badge b-amber">বাকি {money(p.due, cur)}</span> : <span className="badge b-green">পরিশোধিত</span>}</span>
              </div>
            </div>
            <div className="tblwrap"><table>
              <thead><tr><th>আইটেম</th><th className="num">কয়টা নিলাম</th><th className="num">একক দাম</th><th className="num">মোট টাকা</th></tr></thead>
              <tbody>{p.items.map((i, k) => (
                <tr key={k}><td>{i.name}</td>
                  <td className="num">{bn(i.qty)}{unitOf(i) ? " " + unitOf(i) : ""}</td>
                  <td className="num">{money(i.cost, cur)}</td>
                  <td className="num"><b>{money(i.total ?? i.qty * i.cost, cur)}</b></td></tr>
              ))}</tbody>
            </table></div>
            <div className="pur-foot">
              <span>সাবটোটাল: <b>{money(p.subtotal ?? p.total, cur)}</b></span>
              <span>ডিসকাউন্ট: <b>−{money(p.discount || 0, cur)}</b></span>
              <span>মোট: <b>{money(p.total, cur)}</b></span>
              <span>পেমেন্ট: <b>{payTypeOf(p)}{p.payMethod ? " · " + p.payMethod : ""}</b></span>
              <span>জমা: <b>{money(p.paid, cur)}</b></span>
              <span>এই পারচেসে বাকি: <b>{money(p.due, cur)}</b></span>
              {p.prevDue != null && <span>আগের বাকি: <b>{money(p.prevDue, cur)}</b></span>}
              {p.dueAfter != null && <span>সব মিলিয়ে বাকি: <b style={{ color: "#b91c1c" }}>{money(p.dueAfter, cur)}</b></span>}
              {(() => { const supNow = data.suppliers.find((x) => x.id === p.supplierId); return supNow ? <span>সাপ্লায়ারের এখন মোট বাকি: <b style={{ color: supNow.due > 0 ? "#b91c1c" : "#0b6e3f" }}>{money(supNow.due, cur)}</b></span> : null; })()}
            </div>
            <div className="row" style={{ marginTop: 10, alignItems: "center" }}>
              <button className="btn sm" onClick={() => setViewPur(p)}>🖨️ A4 পারচেস বিল</button>
              {p.due > 0 && (() => { const supNow = data.suppliers.find((x) => x.id === p.supplierId); return supNow && supNow.due > 0
                ? <button className="btn sm gold" onClick={() => openPay(supNow, Math.min(p.due, supNow.due))}>💵 পেমেন্ট দিন (বাকি থেকে মাইনাস হবে)</button> : null; })()}
            </div>
          </div>
        ))}
      </div>

      {supEdit && (
        <Modal title={supEdit.id ? "✏️ সাপ্লায়ার সম্পাদনা" : "➕ নতুন সাপ্লায়ার"} onClose={() => setSupEdit(null)}>
          <div className="fgrid">
            <Field label="নাম *" full><input value={supEdit.name} onChange={(e) => setSupEdit({ ...supEdit, name: e.target.value })} placeholder="সাপ্লায়ার / কোম্পানির নাম" /></Field>
            <Field label="মোবাইল"><input value={supEdit.phone} onChange={(e) => setSupEdit({ ...supEdit, phone: e.target.value })} /></Field>
            <Field label="ঠিকানা"><input value={supEdit.address} onChange={(e) => setSupEdit({ ...supEdit, address: e.target.value })} /></Field>
            <Field label={"আগের বাকি / দেনা (" + cur + ")"}><input type="number" value={supEdit.due} onChange={(e) => setSupEdit({ ...supEdit, due: e.target.value })} /></Field>
            <PartyFields data={data} value={supEdit} setValue={setSupEdit} />
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={saveSup}>💾 সেভ</button><button className="btn light" onClick={() => setSupEdit(null)}>বাতিল</button></div>
        </Modal>
      )}

      {buy && (
        <Modal title="🛒 নতুন পারচেস (স্টক অটোমেটিক বাড়বে)" onClose={() => setBuy(null)} wide>
          <div className="fgrid">
            <Field label="কার কাছ থেকে নিলাম (সাপ্লায়ার)">
              <select value={buy.supplierId} onChange={(e) => setBuy({ ...buy, supplierId: e.target.value })}>
                {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}{s.due > 0 ? ` (বাকি ${money(s.due, cur)})` : ""}</option>)}
              </select></Field>
            <Field label="তারিখ"><input type="date" value={buy.date} onChange={(e) => setBuy({ ...buy, date: e.target.value })} /></Field>
          </div>
          {buySup && (
            <div className="prev-due">
              <span>🏭 <b>{buySup.name}</b></span>
              {buySup.phone && <span>মোবাইল: <b>{bn(buySup.phone)}</b></span>}
              {buySup.address && <span>ঠিকানা: <b>{buySup.address}</b></span>}
              <span>আগের বাকি: <b>{money(buySup.due || 0, cur)}</b></span>
            </div>
          )}
          <div style={{ marginTop: 14 }}>
            <div className="pur-row-head"><span style={{ flex: 2 }}>আইটেম</span><span>কয়টা</span><span>একক দাম ({cur})</span><span>মোট</span><span className="fix" /></div>
            {buy.items.map((it, k) => {
              const prod = data.products.find((x) => x.id === it.pid);
              return (
                <div className="row" key={k} style={{ marginBottom: 8 }}>
                  <div style={{ flex: 2 }}>
                    <select value={it.pid} onChange={(e) => { const p = data.products.find((x) => x.id === e.target.value); const items = [...buy.items]; items[k] = { ...it, pid: e.target.value, cost: p ? p.cost : 0 }; setBuy({ ...buy, items }); }}>
                      {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} (স্টক {bn(p.stock)} {p.unit})</option>)}
                    </select></div>
                  <div><input type="number" min="0" value={it.qty} onChange={(e) => { const items = [...buy.items]; items[k] = { ...it, qty: e.target.value }; setBuy({ ...buy, items }); }} /></div>
                  <div><input type="number" min="0" value={it.cost} onChange={(e) => { const items = [...buy.items]; items[k] = { ...it, cost: e.target.value }; setBuy({ ...buy, items }); }} /></div>
                  <div className="pur-line-total">{money((Number(it.qty) || 0) * (Number(it.cost) || 0), cur)}{prod ? <small>{prod.unit} প্রতি</small> : null}</div>
                  <button className="icon-btn fix" onClick={() => setBuy({ ...buy, items: buy.items.filter((_, i) => i !== k) })}>🗑️</button>
                </div>
              );
            })}
            <button className="btn light" style={{ width: "100%" }} onClick={() => setBuy({ ...buy, items: [...buy.items, { pid: data.products[0]?.id || "", qty: 1, cost: data.products[0]?.cost || 0 }] })}>➕ একটার পর একটা আইটেম যোগ করুন</button>
          </div>
          <div className="fgrid" style={{ marginTop: 14 }}>
            <Field label={"ডিসকাউন্ট (" + cur + ")"}>
              <input type="number" min="0" value={buy.discount} onChange={(e) => setBuy({ ...buy, discount: e.target.value })} /></Field>
            <Field label="পেমেন্ট মাধ্যম">
              <select value={buy.payMethod} onChange={(e) => setBuy({ ...buy, payMethod: e.target.value })}>
                {["নগদ", "ব্যাংক", "বিকাশ", "নগদ (মোবাইল)", "চেক", "কার্ড"].map((x) => <option key={x}>{x}</option>)}
              </select></Field>
            <Field label={buy.payType === "ক্যাশ" ? "জমা (ক্যাশে পুরো টাকা)" : "এখন কত টাকা জমা দিলেন (" + cur + ")"}>
              <input type="number" min="0" value={buy.payType === "ক্যাশ" ? buyTotal : buy.paid} disabled={buy.payType === "ক্যাশ"}
                placeholder={String(buyTotal)} onChange={(e) => setBuy({ ...buy, paid: e.target.value })} /></Field>
            <Field label="নোট / চালান নং (ঐচ্ছিক)">
              <input value={buy.note} onChange={(e) => setBuy({ ...buy, note: e.target.value })} placeholder="চালান নং" /></Field>
          </div>
          <label style={{ marginTop: 12 }}>পেমেন্টের ধরন</label>
          <div className="pay-toggle">
            <button type="button" className={buy.payType === "ক্যাশ" ? "on cash" : ""} onClick={() => setBuy({ ...buy, payType: "ক্যাশ", paid: "" })}>💵 ক্যাশ পেমেন্ট<br /><small>পুরো টাকা এখনই, বাকি বাড়বে না</small></button>
            <button type="button" className={buy.payType === "ক্রেডিট" ? "on credit" : ""} onClick={() => setBuy({ ...buy, payType: "ক্রেডিট", paid: "" })}>📒 ক্রেডিট (বাকি)<br /><small>বাকি টাকা সাপ্লায়ারের খাতায় যাবে</small></button>
          </div>
          <div className="total-line"><span>মোট আইটেম</span><span>{bn(buy.items.length)} ধরনের, {bn(buyQty)}টি</span></div>
          <div className="total-line"><span>সাবটোটাল</span><span>{money(buySubtotal, cur)}</span></div>
          <div className="total-line"><span>ডিসকাউন্ট</span><span>−{money(buyDiscount, cur)}</span></div>
          <div className="total-line grand"><span>মোট কত টাকার নিলাম</span><span>{money(buyTotal, cur)}</span></div>
          <div className="total-line"><span>পেমেন্ট</span><b>{buy.payType === "ক্রেডিট" ? "📒 ক্রেডিট" : "💵 ক্যাশ"} · {buy.payMethod}</b></div>
          <div className="total-line"><span>এখন জমা</span><span>{money(buyPaid, cur)}</span></div>
          <div className="total-line" style={{ color: "#d97706", fontWeight: 700 }}><span>এই পারচেসে বাকি থাকবে</span><span>{money(buyDue, cur)}</span></div>
          {buySup && <div className="total-line" style={{ color: "#b91c1c", fontWeight: 800 }}><span>আগের বাকিসহ সব মিলিয়ে বাকি</span><span>{money((Number(buySup.due) || 0) + buyDue, cur)}</span></div>}
          <div className="row" style={{ marginTop: 12 }}><button className="btn" onClick={saveBuy}>✅ পারচেস সম্পন্ন</button><button className="btn light" onClick={() => setBuy(null)}>বাতিল</button></div>
        </Modal>
      )}

      {detailSup && (
        <Modal title={"📋 হিসাব — " + detailSup.name} onClose={() => setDetailSup(null)} wide>
          <div className="muted" style={{ marginBottom: 10 }}>{bn(detailSup.phone)}{detailSup.address ? " · " + detailSup.address : ""}</div>
          <div className="grid g4" style={{ marginBottom: 14 }}>
            <div className="card kpi blue"><div className="t">পারচেস</div><div className="n">{bn(detailStats.count)} বার</div></div>
            <div className="card kpi"><div className="t">মোট কেনা</div><div className="n">{money(detailStats.total, cur)}</div></div>
            <div className="card kpi warn"><div className="t">মোট জমা</div><div className="n">{money(detailStats.paid, cur)}</div></div>
            <div className="card kpi bad"><div className="t">এখন বাকি</div><div className="n">{money(detailSup.due, cur)}</div></div>
          </div>
          <h4 style={{ margin: "6px 0 8px" }}>কী কী আইটেম নিলাম</h4>
          {detailList.length === 0 ? <div className="empty">এই সাপ্লায়ারের কাছ থেকে এখনো পারচেস হয়নি</div> : (
            <div className="tblwrap"><table>
              <thead><tr><th>তারিখ</th><th>আইটেম</th><th className="num">কয়টা</th><th className="num">একক দাম</th><th className="num">মোট</th></tr></thead>
              <tbody>{detailList.flatMap((p) => p.items.map((i, k) => (
                <tr key={p.id + k}><td>{k === 0 ? bn(p.date) : ""}</td><td>{i.name}</td>
                  <td className="num">{bn(i.qty)}{unitOf(i) ? " " + unitOf(i) : ""}</td>
                  <td className="num">{money(i.cost, cur)}</td>
                  <td className="num"><b>{money(i.total ?? i.qty * i.cost, cur)}</b></td></tr>
              )))}</tbody>
            </table></div>
          )}
          {detailPays.length > 0 && <>
            <h4 style={{ margin: "16px 0 8px" }}>পরিশোধের ইতিহাস</h4>
            <div className="tblwrap"><table>
              <thead><tr><th>তারিখ</th><th>মাধ্যম</th><th className="num">পেমেন্ট</th><th className="num">পেমেন্টের পর বাকি</th><th>নোট</th></tr></thead>
              <tbody>{detailPays.map((x) => (
                <tr key={x.id}><td>{bn(x.date)}</td><td>{x.method || "—"}</td><td className="num"><b>{money(x.amount, cur)}</b></td>
                  <td className="num">{x.dueAfter != null ? money(x.dueAfter, cur) : "—"}</td><td>{x.note}</td></tr>
              ))}</tbody>
            </table></div>
          </>}
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn gold" onClick={() => { const s = detailSup; setDetailSup(null); startBuy(s); }}>🛒 এই সাপ্লায়ারের কাছে পারচেস</button>
            {detailSup.due > 0 && <button className="btn" onClick={() => { openPay(detailSup); setDetailSup(null); }}>💵 পেমেন্ট দিন</button>}
            <button className="btn light" onClick={() => setDetailSup(null)}>বন্ধ করুন</button>
          </div>
        </Modal>
      )}

      {payTo && (
        <Modal title={"💵 সাপ্লায়ারকে পেমেন্ট — " + payTo.name} onClose={() => setPayTo(null)}>
          <div className="prev-due" style={{ marginTop: 0 }}>
            <span>🏭 <b>{payTo.name}</b></span>
            {payTo.phone && <span>মোবাইল: <b>{bn(payTo.phone)}</b></span>}
            <span>এখন মোট বাকি: <b>{money(payTo.due, cur)}</b></span>
          </div>
          <div className="fgrid" style={{ marginTop: 14 }}>
            <Field label={"কত টাকা পেমেন্ট দিলেন (" + cur + ")"}>
              <input type="number" min="0" value={payTo.amount} onChange={(e) => setPayTo({ ...payTo, amount: e.target.value })} /></Field>
            <Field label="পেমেন্ট মাধ্যম">
              <select value={payTo.method || "নগদ"} onChange={(e) => setPayTo({ ...payTo, method: e.target.value })}>
                {["নগদ", "ব্যাংক", "বিকাশ", "নগদ (মোবাইল)", "চেক", "কার্ড"].map((x) => <option key={x}>{x}</option>)}
              </select></Field>
            <Field label="তারিখ"><input type="date" value={payTo.date || today()} onChange={(e) => setPayTo({ ...payTo, date: e.target.value })} /></Field>
            <Field label="নোট"><input value={payTo.note} onChange={(e) => setPayTo({ ...payTo, note: e.target.value })} placeholder="রসিদ / চালান নং" /></Field>
          </div>
          <button className="btn light sm" style={{ marginTop: 10 }} onClick={() => setPayTo({ ...payTo, amount: payTo.due })}>পুরো বাকি {money(payTo.due, cur)} দিয়ে দিন</button>
          <div className="total-line" style={{ marginTop: 10 }}><span>আগের বাকি</span><span>{money(payTo.due, cur)}</span></div>
          <div className="total-line"><span>পেমেন্ট (অটো মাইনাস হবে)</span><span>−{money(Math.min(Number(payTo.amount) || 0, Number(payTo.due) || 0), cur)}</span></div>
          <div className="total-line" style={{ fontWeight: 800, fontSize: 18, color: (Number(payTo.due) || 0) - (Number(payTo.amount) || 0) > 0 ? "#b91c1c" : "#0b6e3f" }}>
            <span>পেমেন্টের পর বাকি থাকবে</span><span>{money(Math.max(0, (Number(payTo.due) || 0) - (Number(payTo.amount) || 0)), cur)}</span></div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={savePay}>✅ পেমেন্ট করুন</button><button className="btn light" onClick={() => setPayTo(null)}>বাতিল</button></div>
        </Modal>
      )}
      {viewPur && <PurchaseInvoiceModal pur={viewPur} data={data} cur={cur} onClose={() => setViewPur(null)} />}
    </div>
  );
}

// A4 পারচেস বিল: কোম্পানির লোগো-ডিটেইলস, সাপ্লায়ারের ডিটেইলস, তারিখ, আইটেম, ডিসকাউন্ট, ক্যাশ/ক্রেডিট, বাকি
function PurchaseInvoiceModal({ pur, data, cur, onClose }) {
  const s = data.settings;
  const sup = data.suppliers.find((x) => x.id === pur.supplierId);
  const subtotal = pur.subtotal ?? pur.items.reduce((a, i) => a + i.qty * i.cost, 0);
  const prevDue = pur.prevDue ?? 0;
  const dueAfter = pur.dueAfter ?? prevDue + (pur.due || 0);
  const body = (
    <div className="invoice a4">
      <CompanyHead s={s} title="পারচেস বিল" titleEn="PURCHASE INVOICE" />
      <div className="inv-meta">
        <div className="inv-cust">
          <div className="inv-label">সাপ্লায়ার</div>
          <div className="inv-cust-name">{pur.supplier}</div>
          {(pur.supplierPhone || sup?.phone) && <div>মোবাইল: {bn(pur.supplierPhone || sup.phone)}</div>}
          {(pur.supplierAddress || sup?.address) && <div>ঠিকানা: {pur.supplierAddress || sup.address}</div>}
        </div>
        <div className="inv-no">
          <div><span>পারচেস নং:</span> <b>{bn(pur.no || "")}</b></div>
          <div><span>তারিখ:</span> <b>{bn(pur.date)}</b></div>
          <div><span>পেমেন্ট:</span> <b>{payTypeOf(pur) === "ক্রেডিট" ? "📒 ক্রেডিট (বাকি)" : "💵 ক্যাশ"}</b></div>
          {pur.payMethod && <div><span>মাধ্যম:</span> <b>{pur.payMethod}</b></div>}
        </div>
      </div>
      <table className="inv-table">
        <thead><tr>
          <th style={{ width: 44 }}>ক্রম</th><th>আইটেম / পণ্যের নাম</th>
          <th className="num" style={{ width: 110 }}>পরিমাণ</th>
          <th className="num" style={{ width: 120 }}>একক দাম</th>
          <th className="num" style={{ width: 130 }}>মোট টাকা</th>
        </tr></thead>
        <tbody>
          {pur.items.map((i, k) => (
            <tr key={k}>
              <td>{bn(k + 1)}</td><td><b>{i.name}</b></td>
              <td className="num">{bn(i.qty)} {i.unit || ""}</td>
              <td className="num">{money(i.cost, cur)}</td>
              <td className="num"><b>{money(i.total ?? i.qty * i.cost, cur)}</b></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="inv-bottom">
        <div className="inv-words">
          <div className="inv-label">কথায় (সর্বমোট)</div>
          <div>{bnWords(pur.total)} টাকা মাত্র</div>
          {pur.note && <div style={{ marginTop: 10 }}><b>নোট:</b> {pur.note}</div>}
          <div className="inv-barcode"><Barcode code={String(pur.no || "").replace(/\D/g, "")} h={36} /></div>
        </div>
        <div className="inv-totals">
          <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal, cur)}</span></div>
          <div className="total-line"><span>ডিসকাউন্ট</span><span>−{money(pur.discount || 0, cur)}</span></div>
          <div className="total-line grand"><span>সর্বমোট</span><span>{money(pur.total, cur)}</span></div>
          <div className="total-line"><span>পেমেন্টের ধরন</span><b>{payTypeOf(pur) === "ক্রেডিট" ? "📒 ক্রেডিট (বাকি)" : "💵 ক্যাশ পেমেন্ট"}</b></div>
          <div className="total-line"><span>জমা দিলাম{pur.payMethod ? " (" + pur.payMethod + ")" : ""}</span><span>{money(pur.paid, cur)}</span></div>
          <div className="total-line"><span>এই পারচেসে বাকি</span><span>{money(pur.due || 0, cur)}</span></div>
          <div className="total-line inv-prev"><span>আগের বাকি</span><span>{money(prevDue, cur)}</span></div>
          <div className="total-line inv-due-total"><span>সব মিলিয়ে মোট বাকি</span><span>{money(dueAfter, cur)}</span></div>
          {sup && <div className="total-line"><span>সাপ্লায়ারের এখন মোট বাকি</span><b>{money(sup.due || 0, cur)}</b></div>}
        </div>
      </div>
      <div className="inv-sign">
        <div><div className="inv-sign-line" />সাপ্লায়ারের স্বাক্ষর</div>
        <div><div className="inv-sign-line" />ক্রেতার স্বাক্ষর</div>
      </div>
      <div className="inv-footer">{s.footer}</div>
    </div>
  );
  return (
    <Modal title="🧾 A4 পারচেস বিল" onClose={onClose} wide>
      <div className="inv-scroll">{body}</div>
      <div id="print-area">{body}</div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" onClick={() => window.print()}>🖨️ A4 প্রিন্ট করুন</button>
        <button className="btn light" onClick={onClose}>বন্ধ করুন</button>
      </div>
      <p className="muted" style={{ marginBottom: 0 }}>প্রিন্টের সময় কাগজের সাইজ <b>A4</b> বেছে নিন। পেমেন্ট দিলে সাপ্লায়ারের বাকি থেকে অটোমেটিক মাইনাস হয়ে যাবে।</p>
    </Modal>
  );
}

function Customers({ data, cur, update, toast }) {
  const [edit, setEdit] = useState(null);
  const [collect, setCollect] = useState(null);
  const [ledger, setLedger] = useState(null);
  const blank = { id: "", name: "", phone: "", address: "", due: 0, points: 0, trn: "", group: "", shippingAddress: "", email: "", extra: {} };
  const save = () => {
    if (!edit.name.trim()) { toast("নাম দিন"); return; }
    update((d) => {
      if (edit.id) { const i = d.customers.findIndex((x) => x.id === edit.id); d.customers[i] = { ...edit, due: Number(edit.due) || 0, points: Number(edit.points) || 0 }; }
      else d.customers.push({ ...edit, id: uid("c"), due: Number(edit.due) || 0, points: 0 });
    }, "✅ কাস্টমার সেভ হয়েছে");
    setEdit(null);
  };
  const saveCollect = () => {
    const amt = Number(collect.amount) || 0;
    if (amt <= 0) { toast("টাকার পরিমাণ দিন"); return; }
    update((d) => {
      const c = d.customers.find((x) => x.id === collect.id);
      if (c) c.due = Math.max(0, c.due - amt);
      d.payments.unshift({ id: uid("pay"), date: today(), type: "কাস্টমার বাকি আদায়", party: collect.name, amount: amt, note: collect.note || "" });
    }, "✅ বাকি আদায় হয়েছে");
    setCollect(null);
  };
  const totalDue = data.customers.reduce((a, c) => a + c.due, 0);
  return (
    <div>
      <div className="grid g3">
        <div className="card kpi warn"><div className="t">মোট বাকি পাওনা</div><div className="n">{money(totalDue, cur)}</div></div>
        <div className="card kpi blue"><div className="t">মোট কাস্টমার</div><div className="n">{bn(data.customers.length)} জন</div></div>
        <div className="card kpi"><div className="t">বাকি আছে এমন কাস্টমার</div><div className="n">{bn(data.customers.filter((c) => c.due > 0).length)} জন</div></div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>👥 কাস্টমার ও বাকি খাতা</h3><div className="grow" />
          <button className="btn" onClick={() => setEdit(blank)}>➕ নতুন কাস্টমার</button></div>
        <div className="tblwrap"><table><thead><tr><th>নাম</th><th>মোবাইল</th><th>ঠিকানা</th><th className="num">পয়েন্ট</th><th className="num">বাকি</th><th></th></tr></thead>
          <tbody>{data.customers.map((c) => (
            <tr key={c.id}><td><b>{c.name}</b>{c.group && data.settings.partyGrouping ? <span className="badge b-blue" style={{ marginLeft: 6 }}>{c.group}</span> : null}
                {c.trn && data.settings.partyTrn ? <div className="muted">TRN {bn(c.trn)}</div> : null}</td><td>{bn(c.phone)}</td><td>{c.address}{c.shippingAddress && data.settings.partyShipping ? <div className="muted">শিপিং: {c.shippingAddress}</div> : null}</td>
              <td className="num">{data.settings.loyaltyPoints ? <span className="badge b-blue">⭐ {bn(c.points || 0)}</span> : "—"}</td>
              <td className="num">{c.due > 0 ? <span className="badge b-amber">{money(c.due, cur)}</span> : <span className="badge b-green">বাকি নেই</span>}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="btn sm light" onClick={() => setLedger(c)}>📋 হিসাব</button>{" "}
                {c.due > 0 && <button className="btn sm" onClick={() => setCollect({ ...c, amount: c.due, note: "" })}>💵 আদায়</button>}
                {c.phone && <a className="icon-btn" title="WhatsApp-এ বাকির কথা জানান" target="_blank" rel="noreferrer"
                  href={"https://wa.me/" + c.phone.replace(/\D/g, "").replace(/^0/, "880") + "?text=" + encodeURIComponent("আসসালামু আলাইকুম " + c.name + ", " + data.settings.shop + " থেকে বলছি। আপনার বাকি আছে " + money(c.due, cur) + "। সুবিধামতো পরিশোধ করলে কৃতজ্ঞ থাকব। ধন্যবাদ।")}>💬</a>}
                <button className="icon-btn" onClick={() => setEdit({ ...c })}>✏️</button>
                <button className="icon-btn" onClick={() => confirm(c.name + " মুছে ফেলবেন?") && update((d) => { d.customers = d.customers.filter((x) => x.id !== c.id); }, "মোছা হয়েছে")}>🗑️</button>
              </td></tr>
          ))}</tbody></table></div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>💵 লেনদেনের ইতিহাস</h3>
        <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th>ধরন</th><th>নাম</th><th className="num">টাকা</th><th>নোট</th></tr></thead>
          <tbody>{data.payments.slice(0, 30).map((p) => (
            <tr key={p.id}><td>{bn(p.date)}</td><td><span className={"badge " + (p.type.includes("আদায়") ? "b-green" : "b-red")}>{p.type}</span></td>
              <td>{p.party}</td><td className="num"><b>{money(p.amount, cur)}</b></td><td>{p.note}</td></tr>
          ))}</tbody></table></div>
        {!data.payments.length && <div className="empty">এখনো লেনদেন নেই</div>}
      </div>
      {edit && (
        <Modal title={edit.id ? "✏️ কাস্টমার সম্পাদনা" : "➕ নতুন কাস্টমার"} onClose={() => setEdit(null)}>
          <div className="fgrid">
            <Field label="নাম *" full><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="মোবাইল"><input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="ঠিকানা"><input value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></Field>
            <Field label={"আগের বাকি (" + cur + ")"}><input type="number" value={edit.due} onChange={(e) => setEdit({ ...edit, due: e.target.value })} /></Field>
            <PartyFields data={data} value={edit} setValue={setEdit} />
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>💾 সেভ</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
      {ledger && (() => {
        const mySales = data.sales.filter((s) => s.customerId === ledger.id || s.customer === ledger.name);
        const myPays = data.payments.filter((p) => p.party === ledger.name);
        return (
          <Modal title={"📋 হিসাব — " + ledger.name} onClose={() => setLedger(null)} wide>
            <div className="grid g3" style={{ marginBottom: 14 }}>
              <div className="card kpi blue"><div className="t">মোট কেনাকাটা</div><div className="n">{money(mySales.reduce((a, s) => a + s.total, 0), cur)}</div></div>
              <div className="card kpi"><div className="t">মোট জমা</div><div className="n">{money(mySales.reduce((a, s) => a + s.paid, 0) + myPays.reduce((a, p) => a + p.amount, 0), cur)}</div></div>
              <div className="card kpi warn"><div className="t">এখন বাকি</div><div className="n">{money(ledger.due, cur)}</div></div>
            </div>
            <h4 style={{ margin: "6px 0 8px" }}>কেনাকাটার বিল</h4>
            {mySales.length ? <div className="tblwrap"><table><thead><tr><th>বিল</th><th>তারিখ</th><th className="num">মোট</th><th className="num">জমা</th><th className="num">বাকি</th></tr></thead>
              <tbody>{mySales.map((s) => <tr key={s.id}><td>{bn(s.no)}</td><td>{bn(s.date)}</td><td className="num">{money(s.total, cur)}</td><td className="num">{money(s.paid, cur)}</td><td className="num">{money(s.due, cur)}</td></tr>)}</tbody></table></div>
              : <div className="empty">এখনো কেনাকাটা নেই</div>}
            {myPays.length > 0 && <>
              <h4 style={{ margin: "16px 0 8px" }}>বাকি আদায়</h4>
              <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th className="num">টাকা</th><th>নোট</th></tr></thead>
                <tbody>{myPays.map((p) => <tr key={p.id}><td>{bn(p.date)}</td><td className="num"><b>{money(p.amount, cur)}</b></td><td>{p.note}</td></tr>)}</tbody></table></div>
            </>}
            <div className="row" style={{ marginTop: 14 }}>
              {ledger.due > 0 && <button className="btn" onClick={() => { setCollect({ ...ledger, amount: ledger.due, note: "" }); setLedger(null); }}>💵 বাকি আদায়</button>}
              <button className="btn light" onClick={() => setLedger(null)}>বন্ধ করুন</button>
            </div>
          </Modal>
        );
      })()}
      {collect && (
        <Modal title={"💵 বাকি আদায় — " + collect.name} onClose={() => setCollect(null)}>
          <p>মোট বাকি: <b>{money(collect.due, cur)}</b></p>
          <div className="fgrid">
            <Field label={"আদায়ের পরিমাণ (" + cur + ")"}><input type="number" value={collect.amount} onChange={(e) => setCollect({ ...collect, amount: e.target.value })} /></Field>
            <Field label="নোট"><input value={collect.note} onChange={(e) => setCollect({ ...collect, note: e.target.value })} placeholder="নগদ / বিকাশ" /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={saveCollect}>✅ আদায় করুন</button><button className="btn light" onClick={() => setCollect(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

function Staff({ data, cur, update, toast }) {
  const [edit, setEdit] = useState(null);
  const [pay, setPay] = useState(null);
  const blank = { id: "", name: "", role: "সেলসম্যান", phone: "", salary: "", joined: today() };
  const month = today().slice(0, 7);
  const paidThis = (id) => data.salaryPayments.filter((s) => s.empId === id && s.month === month).reduce((a, s) => a + s.amount, 0);
  const save = () => {
    if (!edit.name.trim()) { toast("নাম দিন"); return; }
    update((d) => {
      if (edit.id) { const i = d.employees.findIndex((x) => x.id === edit.id); d.employees[i] = { ...edit, salary: Number(edit.salary) || 0 }; }
      else d.employees.push({ ...edit, id: uid("e"), salary: Number(edit.salary) || 0 });
    }, "✅ কর্মচারী সেভ হয়েছে");
    setEdit(null);
  };
  const savePay = () => {
    const amt = Number(pay.amount) || 0;
    if (amt <= 0) { toast("টাকার পরিমাণ দিন"); return; }
    update((d) => {
      d.salaryPayments.unshift({ id: uid("sal"), date: today(), empId: pay.id, name: pay.name, month: pay.month, amount: amt, note: pay.note || "বেতন" });
    }, "✅ বেতন দেওয়া হয়েছে");
    setPay(null);
  };
  return (
    <div>
      <div className="grid g3">
        <div className="card kpi blue"><div className="t">মোট কর্মচারী</div><div className="n">{bn(data.employees.length)} জন</div></div>
        <div className="card kpi"><div className="t">মাসিক বেতন মোট</div><div className="n">{money(data.employees.reduce((a, e) => a + e.salary, 0), cur)}</div></div>
        <div className="card kpi warn"><div className="t">এই মাসে দেওয়া হয়েছে</div><div className="n">{money(data.salaryPayments.filter((s) => s.month === month).reduce((a, s) => a + s.amount, 0), cur)}</div></div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>🧑‍💼 কর্মচারী ও বেতন</h3><div className="grow" />
          <button className="btn" onClick={() => setEdit(blank)}>➕ নতুন কর্মচারী</button></div>
        <div className="tblwrap"><table><thead><tr><th>নাম</th><th>পদ</th><th>মোবাইল</th><th>যোগদান</th><th className="num">মাসিক বেতন</th><th className="num">এ মাসে পেয়েছেন</th><th></th></tr></thead>
          <tbody>{data.employees.map((e) => (
            <tr key={e.id}><td><b>{e.name}</b></td><td><span className="badge b-blue">{e.role}</span></td><td>{bn(e.phone)}</td><td>{bn(e.joined)}</td>
              <td className="num"><b>{money(e.salary, cur)}</b></td>
              <td className="num">{paidThis(e.id) >= e.salary && e.salary > 0 ? <span className="badge b-green">{money(paidThis(e.id), cur)} ✓</span> : <span className="badge b-amber">{money(paidThis(e.id), cur)}</span>}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="btn sm" onClick={() => setPay({ ...e, amount: Math.max(0, e.salary - paidThis(e.id)) || e.salary, month, note: "মাসিক বেতন" })}>💵 বেতন দিন</button>
                <button className="icon-btn" onClick={() => setEdit({ ...e })}>✏️</button>
                <button className="icon-btn" onClick={() => confirm(e.name + " মুছে ফেলবেন?") && update((d) => { d.employees = d.employees.filter((x) => x.id !== e.id); }, "মোছা হয়েছে")}>🗑️</button>
              </td></tr>
          ))}</tbody></table></div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>💵 বেতন দেওয়ার ইতিহাস</h3>
        <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th>নাম</th><th>মাস</th><th className="num">টাকা</th><th>নোট</th></tr></thead>
          <tbody>{data.salaryPayments.slice(0, 30).map((s) => (
            <tr key={s.id}><td>{bn(s.date)}</td><td>{s.name}</td><td>{bn(s.month)}</td><td className="num"><b>{money(s.amount, cur)}</b></td><td>{s.note}</td></tr>
          ))}</tbody></table></div>
        {!data.salaryPayments.length && <div className="empty">এখনো বেতন দেওয়া হয়নি</div>}
      </div>
      {edit && (
        <Modal title={edit.id ? "✏️ কর্মচারী সম্পাদনা" : "➕ নতুন কর্মচারী"} onClose={() => setEdit(null)}>
          <div className="fgrid">
            <Field label="নাম *" full><input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="পদ"><select value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })}>{["মালিক / ম্যানেজার", "ক্যাশিয়ার", "সেলসম্যান", "গুদাম ও ডেলিভারি", "পরিষ্কারকর্মী", "অন্যান্য"].map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label="মোবাইল"><input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label={"মাসিক বেতন (" + cur + ")"}><input type="number" value={edit.salary} onChange={(e) => setEdit({ ...edit, salary: e.target.value })} /></Field>
            <Field label="যোগদানের তারিখ"><input type="date" value={edit.joined} onChange={(e) => setEdit({ ...edit, joined: e.target.value })} /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>💾 সেভ</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
      {pay && (
        <Modal title={"💵 বেতন — " + pay.name} onClose={() => setPay(null)}>
          <div className="fgrid">
            <Field label={"পরিমাণ (" + cur + ")"}><input type="number" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></Field>
            <Field label="কোন মাসের"><input type="month" value={pay.month} onChange={(e) => setPay({ ...pay, month: e.target.value })} /></Field>
            <Field label="নোট" full><input value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} placeholder="মাসিক বেতন / অগ্রিম / বোনাস" /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={savePay}>✅ বেতন দিন</button><button className="btn light" onClick={() => setPay(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

function Expenses({ data, cur, update, toast }) {
  const [edit, setEdit] = useState(null);
  const blank = { id: "", date: today(), cat: "পরিবহন", note: "", amount: "" };
  const month = today().slice(0, 7);
  const save = () => {
    if (!(Number(edit.amount) > 0)) { toast("টাকার পরিমাণ দিন"); return; }
    update((d) => {
      if (edit.id) { const i = d.expenses.findIndex((x) => x.id === edit.id); d.expenses[i] = { ...edit, amount: Number(edit.amount) }; }
      else d.expenses.unshift({ ...edit, id: uid("x"), amount: Number(edit.amount) });
    }, "✅ খরচ সেভ হয়েছে");
    setEdit(null);
  };
  const byCat = {};
  data.expenses.filter((x) => x.date.startsWith(month)).forEach((x) => { byCat[x.cat] = (byCat[x.cat] || 0) + x.amount; });
  return (
    <div>
      <div className="grid g3">
        <div className="card kpi bad"><div className="t">এই মাসের খরচ</div><div className="n">{money(data.expenses.filter((x) => x.date.startsWith(month)).reduce((a, x) => a + x.amount, 0), cur)}</div></div>
        <div className="card kpi warn"><div className="t">আজকের খরচ</div><div className="n">{money(data.expenses.filter((x) => x.date === today()).reduce((a, x) => a + x.amount, 0), cur)}</div></div>
        <div className="card"><h3 style={{ marginBottom: 6 }}>শ্রেণি অনুযায়ী (এই মাস)</h3>
          {Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => <div className="total-line" key={c}><span>{c}</span><b>{money(v, cur)}</b></div>)}
          {!Object.keys(byCat).length && <div className="muted">এই মাসে খরচ নেই</div>}
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>💸 সব খরচ</h3><div className="grow" />
          <button className="btn" onClick={() => setEdit(blank)}>➕ নতুন খরচ</button></div>
        <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th>শ্রেণি</th><th>বিবরণ</th><th className="num">টাকা</th><th></th></tr></thead>
          <tbody>{data.expenses.slice(0, 40).map((x) => (
            <tr key={x.id}><td>{bn(x.date)}</td><td><span className="badge b-gray">{x.cat}</span></td><td>{x.note}</td>
              <td className="num"><b>{money(x.amount, cur)}</b></td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="icon-btn" onClick={() => setEdit({ ...x })}>✏️</button>
                <button className="icon-btn" onClick={() => confirm("খরচটি মুছে ফেলবেন?") && update((d) => { d.expenses = d.expenses.filter((y) => y.id !== x.id); }, "মোছা হয়েছে")}>🗑️</button>
              </td></tr>
          ))}</tbody></table></div>
        {!data.expenses.length && <div className="empty">এখনো খরচ নেই</div>}
      </div>
      {edit && (
        <Modal title={edit.id ? "✏️ খরচ সম্পাদনা" : "➕ নতুন খরচ"} onClose={() => setEdit(null)}>
          <div className="fgrid">
            <Field label="শ্রেণি"><select value={edit.cat} onChange={(e) => setEdit({ ...edit, cat: e.target.value })}>{[...new Set([...splitList(data.settings.expCats, EXP_CATS), edit.cat])].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="তারিখ"><input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
            <Field label={"টাকা (" + cur + ")"}><input type="number" value={edit.amount} onChange={(e) => setEdit({ ...edit, amount: e.target.value })} /></Field>
            <Field label="বিবরণ"><input value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} placeholder="কিসের খরচ" /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>💾 সেভ</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

function Reports({ data, cur }) {
  const [range, setRange] = useState("month");
  const [report, setReport] = useState("profit");
  const inRange = (date) => {
    if (!date) return range === "all";
    if (range === "today") return date === today();
    if (range === "month") return String(date).startsWith(today().slice(0, 7));
    if (range === "week") { const d = new Date(); d.setDate(d.getDate() - 6); return date >= d.toISOString().slice(0, 10); }
    return true;
  };
  const sum = (arr, f) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
  const sales = data.sales.filter((s) => inRange(s.date));
  const purchases = (data.purchases || []).filter((s) => inRange(s.date));
  const expenses = data.expenses.filter((s) => inRange(s.date));
  const salaries = data.salaryPayments.filter((s) => inRange(s.date));
  const returns = (data.returns || []).filter((s) => inRange(s.date));
  const payments = (data.payments || []).filter((s) => inRange(s.date));
  const cash = (data.cashEntries || []).filter((s) => inRange(s.date));
  const orders = (data.orders || []).filter((s) => inRange(s.date));
  const revenue = sum(sales, (s) => s.total);
  const cogs = sales.reduce((a, s) => a + s.items.reduce((x, i) => x + i.cost * i.qty, 0), 0);
  const gross = revenue - cogs;
  const exp = sum(expenses, (x) => x.amount), sal = sum(salaries, (x) => x.amount);
  const net = gross - exp - sal;
  const stockValue = sum(data.products, (p) => p.stock * p.cost);
  const custDue = sum(data.customers, (c) => c.due), supDue = sum(data.suppliers, (c) => c.due);
  const accBalance = (acc) => (Number(acc.opening) || 0) + (data.cashEntries || []).filter((e) => e.accountId === acc.id)
    .reduce((a, e) => a + (e.kind === "জমা" ? Number(e.amount) || 0 : -(Number(e.amount) || 0)), 0);
  const cashTotal = sum(data.accounts || [], accBalance);
  const chequeIn = sum((data.cheques || []).filter((c) => c.kind === "পাওয়া চেক" && c.status === "অপেক্ষমাণ"), (c) => c.amount);
  const chequeOut = sum((data.cheques || []).filter((c) => c.kind === "দেওয়া চেক" && c.status === "অপেক্ষমাণ"), (c) => c.amount);

  const groups = [
    ["লেনদেন (Transaction)", [["sale", "বিক্রি রিপোর্ট"], ["purchase", "পারচেস রিপোর্ট"], ["daybook", "ডে বুক"], ["alltrans", "সব লেনদেন"], ["billprofit", "বিলভিত্তিক লাভ"], ["profit", "লাভ-ক্ষতি (Profit & Loss)"], ["cashflow", "ক্যাশফ্লো"], ["balancesheet", "ব্যালান্স শিট"], ["trial", "ট্রায়াল ব্যালান্স"]]],
    ["পার্টি রিপোর্ট", [["partystatement", "পার্টি স্টেটমেন্ট"], ["partyprofit", "পার্টিভিত্তিক লাভ-ক্ষতি"], ["allparties", "সব পার্টি রিপোর্ট"], ["partyitems", "পার্টি অনুযায়ী আইটেম"], ["salepurchaseparty", "পার্টি অনুযায়ী বিক্রি/কেনা"]]],
    ["আইটেম / স্টক রিপোর্ট", [["stocksummary", "স্টক সারসংক্ষেপ"], ["itemparty", "আইটেম অনুযায়ী পার্টি"], ["itemprofit", "আইটেমভিত্তিক লাভ-ক্ষতি"], ["lowstock", "কম স্টক সারসংক্ষেপ"], ["itemdetail", "আইটেম বিস্তারিত"], ["stockdetail", "স্টক বিস্তারিত"], ["catstock", "শ্রেণি অনুযায়ী স্টক ও বিক্রি/কেনা"], ["itemdiscount", "আইটেমভিত্তিক ছাড়"]]],
    ["ট্যাক্স রিপোর্ট", [["tax", "ট্যাক্স রিপোর্ট"], ["taxrate", "ট্যাক্স হার অনুযায়ী"], ["vat201", "VAT 201 রিটার্ন রিপোর্ট"]]],
    ["খরচ রিপোর্ট", [["exptrans", "খরচের লেনদেন"], ["expcat", "খরচ শ্রেণি অনুযায়ী"], ["expitem", "খরচের আইটেম অনুযায়ী"]]],
    ["অর্ডার ও ঋণ", [["ordertrans", "বিক্রি/পারচেস অর্ডার লেনদেন"], ["orderitem", "অর্ডারের আইটেম রিপোর্ট"], ["loan", "ঋণ / বাকি স্টেটমেন্ট"]]],
  ];
  const reportLabel = Object.fromEntries(groups.flatMap(([, items]) => items));

  const itemAgg = {};
  sales.forEach((s) => s.items.forEach((i) => {
    const p = data.products.find((x) => x.id === i.pid);
    const k = i.pid || i.name;
    itemAgg[k] = itemAgg[k] || { name: i.name, cat: p?.cat || "অন্যান্য", unit: i.unit || p?.unit || "", qty: 0, rev: 0, profit: 0, buyQty: 0, buyAmt: 0, discount: 0, stock: p?.stock ?? 0, cost: p?.cost ?? i.cost, price: p?.price ?? i.price };
    itemAgg[k].qty += i.qty; itemAgg[k].rev += i.qty * i.price; itemAgg[k].profit += i.qty * (i.price - i.cost);
  }));
  purchases.forEach((s) => s.items.forEach((i) => {
    const p = data.products.find((x) => x.id === i.pid);
    const k = i.pid || i.name;
    itemAgg[k] = itemAgg[k] || { name: i.name, cat: p?.cat || "অন্যান্য", unit: i.unit || p?.unit || "", qty: 0, rev: 0, profit: 0, buyQty: 0, buyAmt: 0, discount: 0, stock: p?.stock ?? 0, cost: p?.cost ?? i.cost, price: p?.price ?? 0 };
    itemAgg[k].buyQty += i.qty; itemAgg[k].buyAmt += i.qty * i.cost;
  }));
  const itemRows = Object.values(itemAgg).sort((a, b) => b.rev - a.rev);
  const partyAgg = {};
  const addParty = (name, kind, amt, profit) => {
    partyAgg[name] = partyAgg[name] || { name, sale: 0, purchase: 0, profit: 0, bills: 0 };
    partyAgg[name][kind] += amt; partyAgg[name].profit += profit || 0; partyAgg[name].bills++;
  };
  sales.forEach((s) => addParty(s.customer, "sale", s.total, s.items.reduce((a, i) => a + (i.price - i.cost) * i.qty, 0) - (s.discount || 0)));
  purchases.forEach((s) => addParty(s.supplier, "purchase", s.total, 0));
  const partyRows = Object.values(partyAgg).sort((a, b) => (b.sale + b.purchase) - (a.sale + a.purchase));
  const dayBook = [
    ...sales.map((s) => ({ date: s.date, kind: "বিক্রি", party: s.customer, no: s.no, inAmt: s.paid, outAmt: 0, total: s.total })),
    ...purchases.map((s) => ({ date: s.date, kind: "পারচেস", party: s.supplier, no: s.no, inAmt: 0, outAmt: s.paid, total: s.total })),
    ...expenses.map((s) => ({ date: s.date, kind: "খরচ", party: s.cat, no: s.note, inAmt: 0, outAmt: s.amount, total: s.amount })),
    ...salaries.map((s) => ({ date: s.date, kind: "বেতন", party: s.name, no: s.month, inAmt: 0, outAmt: s.amount, total: s.amount })),
    ...payments.map((s) => ({ date: s.date, kind: s.type, party: s.party, no: s.method || "", inAmt: s.type.includes("আদায়") ? s.amount : 0, outAmt: s.type.includes("পরিশোধ") ? s.amount : 0, total: s.amount })),
    ...returns.map((s) => ({ date: s.date, kind: s.type, party: s.party, no: s.no, inAmt: s.type === "কেনা ফেরত" ? s.refund : 0, outAmt: s.type === "বিক্রি ফেরত" ? s.refund : 0, total: s.total })),
  ].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const Table = ({ head, rows }) => (
    <div className="tblwrap"><table><thead><tr>{head.map((h, i) => <th key={i} className={i > 0 && typeof h === "object" ? "num" : ""}>{typeof h === "object" ? h.t : h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j > 0 && typeof head[j] === "object" ? "num" : ""}>{c}</td>)}</tr>)}</tbody></table>
      {!rows.length && <div className="empty">এই সময়ে তথ্য নেই</div>}</div>
  );
  const N = (t) => ({ t });
  const Lines = ({ rows }) => <div>{rows.map(([k, v, bold, color], i) => (
    <div className={"total-line" + (bold ? " grand" : "")} key={i}><span>{k}</span><b style={color ? { color } : {}}>{v}</b></div>))}</div>;
  const vatCollected = sum(sales, (s) => s.vat || 0);
  const vatPaid = Math.round(sum(purchases, (s) => s.total) * (Number(data.settings.vat) || 0) / (100 + (Number(data.settings.vat) || 0)));

  let body = null;
  if (report === "profit") body = <Lines rows={[
    ["মোট বিক্রি (" + bn(sales.length) + "টি বিল)", money(revenue, cur)],
    ["পণ্যের কেনা খরচ", "−" + money(cogs, cur)],
    ["মোট লাভ (গ্রস)", money(gross, cur), false, "#0b6e3f"],
    ["দোকানের খরচ", "−" + money(exp, cur)],
    ["কর্মচারী বেতন", "−" + money(sal, cur)],
    ["নিট লাভ", money(net, cur), true, net >= 0 ? "#0b6e3f" : "#dc2626"],
    ["নগদ আদায়", money(sum(sales, (s) => s.paid), cur)],
    ["বাকি রয়ে গেছে", money(revenue - sum(sales, (s) => s.paid), cur)],
    ["মোট পারচেস", money(sum(purchases, (s) => s.total), cur)],
    ["ফেরত", money(sum(returns, (s) => s.total), cur)],
  ]} />;
  else if (report === "sale") body = <Table head={["বিল নং", "তারিখ", "ক্রেতা", "পেমেন্ট", N("মোট"), N("জমা"), N("বাকি")]}
    rows={sales.map((s) => [bn(s.no), bn(s.date), s.customer, s.pay, money(s.total, cur), money(s.paid, cur), money(s.due, cur)])} />;
  else if (report === "purchase") body = <Table head={["পারচেস নং", "তারিখ", "সাপ্লায়ার", N("মোট"), N("জমা"), N("বাকি")]}
    rows={purchases.map((s) => [bn(s.no || ""), bn(s.date), s.supplier, money(s.total, cur), money(s.paid, cur), money(s.due, cur)])} />;
  else if (report === "daybook" || report === "alltrans") body = <>
    <Lines rows={[["মোট ঢুকেছে", money(sum(dayBook, (x) => x.inAmt), cur), false, "#0b6e3f"], ["মোট বেরিয়েছে", money(sum(dayBook, (x) => x.outAmt), cur), false, "#dc2626"], ["নিট", money(sum(dayBook, (x) => x.inAmt) - sum(dayBook, (x) => x.outAmt), cur), true]]} />
    <Table head={["তারিখ", "ধরন", "নাম", "নং/নোট", N("ঢুকেছে"), N("বেরিয়েছে")]}
      rows={dayBook.map((x) => [bn(x.date), x.kind, x.party, bn(x.no || ""), x.inAmt ? money(x.inAmt, cur) : "—", x.outAmt ? money(x.outAmt, cur) : "—"])} /></>;
  else if (report === "billprofit") body = <Table head={["বিল নং", "তারিখ", "ক্রেতা", N("বিক্রি"), N("কেনা খরচ"), N("লাভ")]}
    rows={sales.map((s) => { const c = s.items.reduce((a, i) => a + i.cost * i.qty, 0); return [bn(s.no), bn(s.date), s.customer, money(s.total, cur), money(c, cur), money(s.total - c - (s.discount || 0), cur)]; })} />;
  else if (report === "cashflow") body = <Lines rows={[
    ["বিক্রি থেকে আদায়", money(sum(sales, (s) => s.paid), cur)],
    ["বাকি আদায়", money(sum(payments.filter((p) => p.type.includes("আদায়")), (p) => p.amount), cur)],
    ["ক্যাশ খাতায় জমা", money(sum(cash.filter((e) => e.kind === "জমা"), (e) => e.amount), cur)],
    ["পারচেসে জমা", "−" + money(sum(purchases, (s) => s.paid), cur)],
    ["সাপ্লায়ার পরিশোধ", "−" + money(sum(payments.filter((p) => p.type.includes("পরিশোধ")), (p) => p.amount), cur)],
    ["খরচ + বেতন", "−" + money(exp + sal, cur)],
    ["ক্যাশ খাতায় খরচ", "−" + money(sum(cash.filter((e) => e.kind === "খরচ"), (e) => e.amount), cur)],
    ["এখন ক্যাশ ও ব্যাংক ব্যালেন্স", money(cashTotal, cur), true, "#1d4ed8"],
    ...(data.accounts || []).map((a) => ["— " + a.name, money(accBalance(a), cur)]),
  ]} />;
  else if (report === "balancesheet") body = <div className="grid g2">
    <div><h4>সম্পদ (Assets)</h4><Lines rows={[
      ["ক্যাশ ও ব্যাংক", money(cashTotal, cur)], ["স্টকের মূল্য", money(stockValue, cur)],
      ["কাস্টমারের কাছে পাওনা", money(custDue, cur)], ["পাওয়া চেক (অপেক্ষমাণ)", money(chequeIn, cur)],
      ["মোট সম্পদ", money(cashTotal + stockValue + custDue + chequeIn, cur), true]]} /></div>
    <div><h4>দেনা ও মূলধন (Liabilities)</h4><Lines rows={[
      ["সাপ্লায়ারকে দেনা", money(supDue, cur)], ["দেওয়া চেক (অপেক্ষমাণ)", money(chequeOut, cur)],
      ["মোট দেনা", money(supDue + chequeOut, cur)],
      ["মালিকের মূলধন (সম্পদ − দেনা)", money(cashTotal + stockValue + custDue + chequeIn - supDue - chequeOut, cur), true, "#0b6e3f"]]} /></div>
  </div>;
  else if (report === "trial") body = <Table head={["হিসাবের খাত", N("ডেবিট"), N("ক্রেডিট")]} rows={[
    ["বিক্রি", "—", money(revenue, cur)], ["কেনা খরচ (COGS)", money(cogs, cur), "—"],
    ["পারচেস", money(sum(purchases, (s) => s.total), cur), "—"], ["খরচ", money(exp, cur), "—"],
    ["বেতন", money(sal, cur), "—"], ["স্টক", money(stockValue, cur), "—"],
    ["কাস্টমার বাকি", money(custDue, cur), "—"], ["সাপ্লায়ার দেনা", "—", money(supDue, cur)],
    ["ক্যাশ ও ব্যাংক", money(cashTotal, cur), "—"], ["ভ্যাট আদায়", "—", money(vatCollected, cur)],
  ]} />;
  else if (report === "partystatement" || report === "allparties") body = <Table
    head={["পার্টি", "ধরন", ...(data.settings.partyGrouping ? ["গ্রুপ"] : []), N("বাকি/দেনা"), ...(data.settings.loyaltyPoints ? [N("পয়েন্ট")] : [])]}
    rows={[...data.customers.map((c) => [c.name, "কাস্টমার", ...(data.settings.partyGrouping ? [c.group || "—"] : []), money(c.due, cur), ...(data.settings.loyaltyPoints ? [bn(c.points || 0)] : [])]),
           ...data.suppliers.map((c) => [c.name, "সাপ্লায়ার", ...(data.settings.partyGrouping ? [c.group || "—"] : []), money(c.due, cur), ...(data.settings.loyaltyPoints ? ["—"] : [])])]} />;
  else if (report === "partyprofit" || report === "salepurchaseparty") body = <Table head={["পার্টি", N("বিল"), N("বিক্রি"), N("কেনা"), N("লাভ")]}
    rows={partyRows.map((x) => [x.name, bn(x.bills), money(x.sale, cur), money(x.purchase, cur), money(x.profit, cur)])} />;
  else if (report === "partyitems" || report === "itemparty") body = <Table head={["পার্টি", "আইটেম", "ধরন", N("পরিমাণ"), N("টাকা")]} rows={[
    ...sales.flatMap((s) => s.items.map((i) => [s.customer, i.name, "বিক্রি", bn(i.qty), money(i.qty * i.price, cur)])),
    ...purchases.flatMap((s) => s.items.map((i) => [s.supplier, i.name, "কেনা", bn(i.qty), money(i.qty * i.cost, cur)])),
  ]} />;
  else if (report === "stocksummary" || report === "itemdetail" || report === "stockdetail") body = <Table
    head={["আইটেম", "শ্রেণি", N("স্টক"), N("কেনা দাম"), N("স্টকের মূল্য"), N("বিক্রি দাম")]}
    rows={data.products.map((p) => [p.name, p.cat, bn(p.stock) + " " + p.unit, money(p.cost, cur), money(p.stock * p.cost, cur), money(p.price, cur)])} />;
  else if (report === "itemprofit") body = <Table head={["আইটেম", N("বিক্রি পরিমাণ"), N("বিক্রির টাকা"), N("কেনা পরিমাণ"), N("লাভ")]}
    rows={itemRows.map((x) => [x.name, bn(x.qty) + " " + x.unit, money(x.rev, cur), bn(x.buyQty), money(x.profit, cur)])} />;
  else if (report === "lowstock") body = <Table head={["আইটেম", "শ্রেণি", N("স্টক"), N("সতর্কতা সীমা"), N("আটকে থাকা টাকা")]}
    rows={data.products.filter((p) => p.stock <= (p.low ?? 10)).sort((a, b) => a.stock - b.stock)
      .map((p) => [p.name, p.cat, bn(p.stock) + " " + p.unit, bn(p.low ?? 10), money(p.stock * p.cost, cur)])} />;
  else if (report === "catstock") {
    const cats = {};
    data.products.forEach((p) => { cats[p.cat] = cats[p.cat] || { stock: 0, value: 0, sale: 0, buy: 0 }; cats[p.cat].stock += p.stock; cats[p.cat].value += p.stock * p.cost; });
    itemRows.forEach((x) => { if (cats[x.cat]) { cats[x.cat].sale += x.rev; cats[x.cat].buy += x.buyAmt; } });
    body = <Table head={["শ্রেণি", N("স্টক"), N("স্টকের মূল্য"), N("বিক্রি"), N("কেনা")]}
      rows={Object.entries(cats).map(([k, v]) => [k, bn(v.stock), money(v.value, cur), money(v.sale, cur), money(v.buy, cur)])} />;
  }
  else if (report === "itemdiscount") body = <Table head={["বিল নং", "তারিখ", "ক্রেতা", N("সাবটোটাল"), N("ছাড়"), N("মোট")]}
    rows={sales.filter((s) => (s.discount || 0) > 0).map((s) => [bn(s.no), bn(s.date), s.customer, money(s.subtotal ?? s.total, cur), money(s.discount, cur), money(s.total, cur)])} />;
  else if (report === "tax" || report === "vat201") body = <Lines rows={[
    ["ভ্যাটের হার", bn(data.settings.vat || 0) + "%"],
    ["বিক্রির উপর আদায় করা ভ্যাট (Output VAT)", money(vatCollected, cur)],
    ["কেনার উপর দেওয়া ভ্যাট (Input VAT, আনুমানিক)", money(vatPaid, cur)],
    ["সরকারকে দিতে হবে (Output − Input)", money(vatCollected - vatPaid, cur), true, "#b91c1c"],
    ["TRN নম্বর", bn(data.settings.trn || data.settings.license || "সেটিংসে বসান")],
    ["মোট বিক্রি (ভ্যাটসহ)", money(revenue, cur)],
    ["মোট পারচেস", money(sum(purchases, (s) => s.total), cur)],
  ]} />;
  else if (report === "taxrate") {
    const byRate = {};
    sales.forEach((s) => s.items.forEach((i) => { const r = i.taxRate !== "" && i.taxRate != null ? i.taxRate : (data.settings.vat || 0); byRate[r] = (byRate[r] || 0) + i.qty * i.price; }));
    body = <Table head={["ভ্যাটের হার", N("বিক্রির টাকা"), N("ভ্যাটের টাকা")]}
      rows={Object.entries(byRate).map(([r, v]) => [bn(r) + "%", money(v, cur), money(Math.round(v * Number(r) / (100 + Number(r))), cur)])} />;
  }
  else if (report === "exptrans" || report === "expitem") body = <Table head={["তারিখ", "শ্রেণি", "বিবরণ", N("টাকা")]}
    rows={expenses.map((x) => [bn(x.date), x.cat, x.note, money(x.amount, cur)])} />;
  else if (report === "expcat") {
    const byCat = {}; expenses.forEach((x) => { byCat[x.cat] = (byCat[x.cat] || 0) + x.amount; });
    body = <Table head={["খরচের শ্রেণি", N("টাকা")]} rows={Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, money(v, cur)])} />;
  }
  else if (report === "ordertrans") body = <Table head={["অর্ডার নং", "ধরন", "পার্টি", "তারিখ", "ডেলিভারি", "অবস্থা", N("মোট"), N("অগ্রিম")]}
    rows={orders.map((o) => [bn(o.no), o.type, o.party, bn(o.date), bn(o.deliveryDate), o.status, money(o.total, cur), money(o.advance || 0, cur)])} />;
  else if (report === "orderitem") body = <Table head={["অর্ডার নং", "ধরন", "আইটেম", N("পরিমাণ"), N("টাকা")]}
    rows={orders.flatMap((o) => o.items.map((i) => [bn(o.no), o.type, i.name, bn(i.qty) + " " + (i.unit || ""), money(i.qty * i.price, cur)]))} />;
  else if (report === "loan") body = <div className="grid g2">
    <div><h4>পাবো — কাস্টমারের বাকি</h4><Table head={["নাম", N("বাকি")]} rows={data.customers.filter((c) => c.due > 0).map((c) => [c.name, money(c.due, cur)])} /></div>
    <div><h4>দেবো — সাপ্লায়ারের দেনা</h4><Table head={["নাম", N("দেনা")]} rows={data.suppliers.filter((c) => c.due > 0).map((c) => [c.name, money(c.due, cur)])} /></div>
  </div>;

  const exportCsv = () => {
    const rows = [["বিল নং", "তারিখ", "ক্রেতা", "পেমেন্ট", "মোট", "জমা", "বাকি"], ...sales.map((s) => [s.no, s.date, s.customer, s.pay, s.total, s.paid, s.due])];
    downloadFile("smart-bazar-sales.csv", rows.map((r) => r.map(csvCell).join(",")).join("\n"));
  };
  return (
    <div>
      <div className="toolbar">
        <h3 style={{ margin: 0, flex: "none" }}>📊 রিপোর্ট</h3>
        {[["today", "আজ"], ["week", "৭ দিন"], ["month", "এই মাস"], ["all", "সব সময়"]].map(([k, l]) => (
          <button key={k} className={"tab" + (range === k ? " on" : "")} onClick={() => setRange(k)}>{l}</button>
        ))}
        <div className="grow" />
        <button className="btn light" onClick={exportCsv}>⬇️ বিক্রি CSV</button>
        <button className="btn light" onClick={() => window.print()}>🖨️ প্রিন্ট</button>
      </div>
      <div className="report-layout">
        <div className="card report-menu">
          {groups.map(([g, items]) => (
            <div key={g}><div className="side-group-title">{g}</div>
              {items.map(([k, label]) => (
                <button key={k} className={"report-item" + (report === k ? " on" : "")} onClick={() => setReport(k)}>{label}</button>
              ))}</div>
          ))}
        </div>
        <div className="card report-body">
          <h3>{reportLabel[report]}</h3>
          {body}
        </div>
      </div>
      <div className="grid g3" style={{ marginTop: 14 }}>
        <div className="card kpi blue"><div className="t">স্টকের মূল্য (কেনা দামে)</div><div className="n">{money(stockValue, cur)}</div></div>
        <div className="card kpi warn"><div className="t">কাস্টমারের কাছে মোট বাকি</div><div className="n">{money(custDue, cur)}</div></div>
        <div className="card kpi bad"><div className="t">সাপ্লায়ারকে মোট দেনা</div><div className="n">{money(supDue, cur)}</div></div>
      </div>
    </div>
  );
}


function Alerts({ data, cur, go }) {
  const expired = data.products.filter((p) => daysTo(p.expiry) < 0);
  const soon = data.products.filter((p) => daysTo(p.expiry) >= 0 && daysTo(p.expiry) <= 30).sort((a, b) => daysTo(a.expiry) - daysTo(b.expiry));
  const low = data.products.filter((p) => p.stock <= (p.low ?? 10)).sort((a, b) => a.stock - b.stock);
  const Row = ({ p, right }) => (
    <tr><td><b>{p.name}</b></td><td>{p.cat}</td><td className="num">{bn(p.stock)} {p.unit}</td>
      <td className="num">{money(p.stock * p.cost, cur)}</td><td>{right}</td></tr>
  );
  return (
    <div>
      <div className="grid g3">
        <div className="card kpi bad"><div className="t">মেয়াদ শেষ হয়ে গেছে</div><div className="n">{bn(expired.length)}টি</div></div>
        <div className="card kpi warn"><div className="t">৩০ দিনের মধ্যে মেয়াদ শেষ</div><div className="n">{bn(soon.length)}টি</div></div>
        <div className="card kpi warn"><div className="t">কম স্টক</div><div className="n">{bn(low.length)}টি</div></div>
      </div>
      {expired.length > 0 && (
        <div className="card" style={{ marginTop: 14, borderColor: "#dc2626" }}><h3>🚫 মেয়াদ শেষ — এখনই সরিয়ে ফেলুন</h3>
          <div className="tblwrap"><table><thead><tr><th>পণ্য</th><th>শ্রেণি</th><th className="num">স্টক</th><th className="num">আটকে থাকা টাকা</th><th>মেয়াদ</th></tr></thead>
            <tbody>{expired.map((p) => <Row key={p.id} p={p} right={<span className="badge b-red">{bn(p.expiry)} (শেষ)</span>} />)}</tbody></table></div>
        </div>
      )}
      <div className="card" style={{ marginTop: 14 }}><h3>⏰ মেয়াদ শেষের কাছাকাছি (৩০ দিন)</h3>
        <div className="tblwrap"><table><thead><tr><th>পণ্য</th><th>শ্রেণি</th><th className="num">স্টক</th><th className="num">আটকে থাকা টাকা</th><th>বাকি</th></tr></thead>
          <tbody>{soon.map((p) => <Row key={p.id} p={p} right={<span className="badge b-amber">{bn(daysTo(p.expiry))} দিন ({bn(p.expiry)})</span>} />)}</tbody></table></div>
        {!soon.length && <div className="empty">✅ কোনো পণ্যের মেয়াদ কাছাকাছি নয়</div>}
      </div>
      <div className="card" style={{ marginTop: 14 }}><h3>📉 কম স্টক — অর্ডার করুন</h3>
        <div className="tblwrap"><table><thead><tr><th>পণ্য</th><th>শ্রেণি</th><th className="num">স্টক</th><th className="num">আটকে থাকা টাকা</th><th>অবস্থা</th></tr></thead>
          <tbody>{low.map((p) => <Row key={p.id} p={p} right={p.stock <= 0 ? <span className="badge b-red">স্টক শেষ</span> : <span className="badge b-amber">কম আছে</span>} />)}</tbody></table></div>
        {!low.length && <div className="empty">✅ সব পণ্যের স্টক ঠিক আছে</div>}
        <button className="btn gold sm" style={{ marginTop: 12 }} onClick={() => go("purchase")}>🚚 এখনই কেনা করুন →</button>
      </div>
    </div>
  );
}

function QuotePrint({ quo, data, cur, onClose }) {
  const s = data.settings;
  const subtotal = quo.items.reduce((a, i) => a + i.qty * i.price, 0);
  const body = (
    <div className="invoice a4">
      <CompanyHead s={s} title="কোটেশন" titleEn="QUOTATION" />
      <div className="inv-meta">
        <div>
          <div className="inv-label">যার জন্য কোটেশন</div>
          <div className="inv-cust-name">{quo.customer}</div>
          {quo.phone && <div>মোবাইল: {bn(quo.phone)}</div>}
          {quo.address && <div>ঠিকানা: {quo.address}</div>}
        </div>
        <div className="inv-no">
          <div><span>কোটেশন নং:</span> <b>{bn(quo.no)}</b></div>
          <div><span>তারিখ:</span> <b>{bn(quo.date)}</b></div>
          <div><span>মেয়াদ পর্যন্ত:</span> <b>{bn(quo.validTill)}</b></div>
          <div><span>অবস্থা:</span> <b>{quo.status}</b></div>
        </div>
      </div>
      <table className="inv-table">
        <thead><tr><th style={{ width: 44 }}>ক্রম</th><th>আইটেম / পণ্যের নাম</th>
          <th className="num" style={{ width: 110 }}>পরিমাণ</th>
          <th className="num" style={{ width: 120 }}>একক দাম</th>
          <th className="num" style={{ width: 130 }}>মোট টাকা</th></tr></thead>
        <tbody>{quo.items.map((i, k) => (
          <tr key={k}><td>{bn(k + 1)}</td><td><b>{i.name}</b></td>
            <td className="num">{bn(i.qty)} {i.unit || ""}</td>
            <td className="num">{money(i.price, cur)}</td>
            <td className="num"><b>{money(i.qty * i.price, cur)}</b></td></tr>
        ))}</tbody>
      </table>
      <div className="inv-bottom">
        <div className="inv-words">
          <div className="inv-label">কথায় (সর্বমোট)</div>
          <div>{bnWords(quo.total)} টাকা মাত্র</div>
          {quo.note && <div style={{ marginTop: 10 }}><b>নোট:</b> {quo.note}</div>}
          <div className="inv-barcode"><Barcode code={quo.no.replace(/\D/g, "")} h={36} /></div>
        </div>
        <div className="inv-totals">
          <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal, cur)}</span></div>
          {quo.discount > 0 && <div className="total-line"><span>ছাড়</span><span>−{money(quo.discount, cur)}</span></div>}
          {quo.vat > 0 && <div className="total-line"><span>ভ্যাট</span><span>{money(quo.vat, cur)}</span></div>}
          <div className="total-line grand"><span>সর্বমোট</span><span>{money(quo.total, cur)}</span></div>
        </div>
      </div>
      {(s.paymentInfo || s.quoteTerms) && (
        <div style={{ padding: "8px 24px 0", fontSize: 13.5, color: "#3c5a45" }}>
          {s.paymentInfo && <div><b>পেমেন্ট:</b> {bn(s.paymentInfo)}</div>}
          {s.quoteTerms && <div><b>শর্ত:</b> {s.quoteTerms}</div>}
        </div>
      )}
      <div className="inv-sign">
        <div><div className="inv-sign-line" />ক্রেতার স্বাক্ষর</div>
        <div><div className="inv-sign-line" />বিক্রেতার স্বাক্ষর</div>
      </div>
      <div className="inv-footer">{s.footer}</div>
    </div>
  );
  const waText = encodeURIComponent(
    "আসসালামু আলাইকুম " + quo.customer + ",\n" + s.shop + " থেকে কোটেশন " + quo.no + "\n" +
    quo.items.map((i, k) => (k + 1) + ". " + i.name + " — " + i.qty + " " + (i.unit || "") + " × " + money(i.price, cur) + " = " + money(i.qty * i.price, cur)).join("\n") +
    "\nসর্বমোট: " + money(quo.total, cur) + "\nমেয়াদ: " + quo.validTill + "\nধন্যবাদ।");
  return (
    <Modal title="📝 A4 কোটেশন" onClose={onClose} wide>
      <div className="inv-scroll">{body}</div>
      <div id="print-area">{body}</div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" onClick={() => window.print()}>🖨️ A4 প্রিন্ট করুন</button>
        {quo.phone && <a className="btn gold" style={{ textAlign: "center", textDecoration: "none" }} target="_blank" rel="noreferrer"
          href={"https://wa.me/" + quo.phone.replace(/\D/g, "").replace(/^0/, "880") + "?text=" + waText}>💬 WhatsApp-এ পাঠান</a>}
        <button className="btn light" onClick={onClose}>বন্ধ করুন</button>
      </div>
    </Modal>
  );
}

function Quotations({ data, cur, update, toast }) {
  const [edit, setEdit] = useState(null);
  const [view, setView] = useState(null);
  const [convert, setConvert] = useState(null);
  const [q, setQ] = useState("");
  const [statusF, setStatusF] = useState("সব");
  const quotes = data.quotations || [];
  const validDefault = () => { const t = new Date(); t.setDate(t.getDate() + 15); return t.toISOString().slice(0, 10); };
  const blank = () => ({
    id: "", customerId: "", customer: "", phone: "", address: "", date: today(), validTill: validDefault(),
    items: data.products.length ? [{ pid: data.products[0].id, qty: 1, price: data.products[0].price }] : [],
    discount: 0, status: "খসড়া", note: "",
  });
  const editSubtotal = edit ? edit.items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.price) || 0), 0) : 0;
  const editVat = edit ? Math.round((editSubtotal - (Number(edit.discount) || 0)) * (data.settings.vat || 0) / 100) : 0;
  const editTotal = Math.max(0, editSubtotal - (Number(edit?.discount) || 0) + editVat);
  const save = () => {
    if (!edit.customer.trim()) { toast("কার জন্য কোটেশন, নাম দিন"); return; }
    const items = edit.items.filter((i) => i.pid && Number(i.qty) > 0).map((i) => {
      const p = data.products.find((x) => x.id === i.pid);
      return { pid: i.pid, name: p?.name || "", unit: p?.unit || "", qty: Number(i.qty), price: Number(i.price) || 0, cost: p?.cost || 0 };
    });
    if (!items.length) { toast("আইটেম যোগ করুন"); return; }
    const quo = {
      ...edit, items, discount: Number(edit.discount) || 0, vat: editVat, total: editTotal,
      no: edit.no || "QUO-" + (1000 + quotes.length + 1),
    };
    update((d) => {
      if (quo.id) { const i = d.quotations.findIndex((x) => x.id === quo.id); d.quotations[i] = quo; }
      else d.quotations.unshift({ ...quo, id: uid("quo") });
    }, "✅ কোটেশন সেভ হয়েছে");
    setEdit(null);
  };
  const setStatus = (quo, status) => update((d) => {
    const x = d.quotations.find((y) => y.id === quo.id); if (x) x.status = status;
  }, "অবস্থা: " + status);
  const doConvert = () => {
    const quo = convert.quo;
    const paid = Math.min(Number(convert.paid) || 0, quo.total);
    const due = quo.total - paid;
    const short = quo.items.find((i) => {
      const p = data.products.find((x) => x.id === i.pid);
      return !p || p.stock < i.qty;
    });
    if (short) { toast("⚠️ স্টক কম: " + short.name + " — আগে পারচেস করুন"); return; }
    const invNo = "INV-" + (10000 + data.sales.length + 1);
    update((d) => {
      let cust = d.customers.find((c) => c.id === quo.customerId);
      if (!cust && due > 0) {
        cust = { id: uid("c"), name: quo.customer, phone: quo.phone || "", address: quo.address || "", due: 0, points: 0 };
        d.customers.push(cust);
      }
      const prevDue = cust ? cust.due || 0 : 0;
      quo.items.forEach((i) => {
        const p = d.products.find((x) => x.id === i.pid);
        if (p) p.stock = Math.max(0, p.stock - i.qty);
        logStock(d, i.pid, i.name, -i.qty, "বিক্রি (কোটেশন)", quo.no);
      });
      if (cust && due > 0) cust.due += due;
      d.sales.unshift({
        id: uid("inv"), no: invNo, date: today(), customerId: cust ? cust.id : "",
        customer: quo.customer, customerPhone: quo.phone || "", customerAddress: quo.address || "",
        items: quo.items.map((i) => ({ pid: i.pid, name: i.name, qty: i.qty, unit: i.unit, price: i.price, cost: i.cost || 0 })),
        subtotal: quo.items.reduce((a, i) => a + i.qty * i.price, 0),
        discount: quo.discount || 0, vat: quo.vat || 0, total: quo.total, paid, due,
        prevDue, totalDueAfter: prevDue + due, payType: due > 0 ? "ক্রেডিট" : "ক্যাশ", pay: due > 0 && paid === 0 ? "বাকি" : convert.pay,
      });
      const x = d.quotations.find((y) => y.id === quo.id);
      if (x) { x.status = "বিক্রি হয়েছে"; x.invoiceNo = invNo; }
    }, "✅ কোটেশন থেকে বিক্রি হয়েছে — স্টক কমেছে");
    setConvert(null);
  };
  const shown = quotes.filter((x) =>
    (statusF === "সব" || x.status === statusF) &&
    (x.customer.includes(q) || x.no.includes(q) || x.items.some((i) => i.name.includes(q))));
  const statusBadge = (st) => st === "বিক্রি হয়েছে" ? "b-green" : st === "গ্রহণ করেছে" ? "b-blue" : st === "বাতিল" ? "b-red" : st === "পাঠানো" ? "b-amber" : "b-gray";
  return (
    <div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi blue"><div className="t">মোট কোটেশন</div><div className="n">{bn(quotes.length)}টি</div></div>
        <div className="card kpi warn"><div className="t">বাকি আছে (খসড়া/পাঠানো)</div><div className="n">{bn(quotes.filter((x) => x.status === "খসড়া" || x.status === "পাঠানো").length)}টি</div></div>
        <div className="card kpi"><div className="t">বাকি কোটেশনের টাকা</div><div className="n">{money(quotes.filter((x) => x.status === "খসড়া" || x.status === "পাঠানো").reduce((a, x) => a + x.total, 0), cur)}</div></div>
        <div className="card kpi"><div className="t">বিক্রি হয়েছে</div><div className="n">{bn(quotes.filter((x) => x.status === "বিক্রি হয়েছে").length)}টি</div></div>
      </div>
      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0, flex: "none" }}>📝 কোটেশন</h3>
          <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 নাম / আইটেম / নং খুঁজুন" />
          <select style={{ width: 160, flex: "none" }} value={statusF} onChange={(e) => setStatusF(e.target.value)}>
            {["সব", "খসড়া", "পাঠানো", "গ্রহণ করেছে", "বিক্রি হয়েছে", "বাতিল"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="btn" onClick={() => data.products.length ? setEdit(blank()) : toast("আগে পণ্য যোগ করুন")}>➕ নতুন কোটেশন</button>
        </div>
        {shown.length === 0 ? <div className="empty">কোনো কোটেশন নেই</div> : shown.map((quo) => (
          <div className="pur-card" key={quo.id}>
            <div className="pur-head">
              <div><b>📝 {quo.customer}</b>
                <div className="muted">{bn(quo.no)} · {bn(quo.date)} · মেয়াদ {bn(quo.validTill)}{quo.phone ? " · " + bn(quo.phone) : ""}</div></div>
              <div className="pur-head-money">
                <span className={"badge " + statusBadge(quo.status)}>{quo.status}</span>
                <span>মোট <b>{money(quo.total, cur)}</b></span>
              </div>
            </div>
            <div className="muted" style={{ marginBottom: 8 }}>
              {quo.items.map((i) => i.name + " × " + bn(i.qty)).join(" · ")}
              {quo.invoiceNo ? " · বিল " + bn(quo.invoiceNo) : ""}
            </div>
            <div className="row" style={{ alignItems: "center" }}>
              <button className="btn sm" onClick={() => setView(quo)}>🖨️ দেখুন / প্রিন্ট</button>
              {quo.status !== "বিক্রি হয়েছে" && <button className="btn sm gold" onClick={() => setConvert({ quo, paid: quo.total, pay: "নগদ" })}>🧾 বিক্রিতে বদলান</button>}
              <select style={{ width: 150, flex: "none" }} value={quo.status} onChange={(e) => setStatus(quo, e.target.value)}>
                {["খসড়া", "পাঠানো", "গ্রহণ করেছে", "বিক্রি হয়েছে", "বাতিল"].map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="icon-btn fix" title="সম্পাদনা" onClick={() => setEdit({ ...quo, items: quo.items.map((i) => ({ pid: i.pid, qty: i.qty, price: i.price })) })}>✏️</button>
              <button className="icon-btn fix" title="মুছুন" onClick={() => confirm("কোটেশনটি মুছে ফেলবেন?") && update((d) => { d.quotations = d.quotations.filter((x) => x.id !== quo.id); }, "মোছা হয়েছে")}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
      {edit && (
        <Modal title={edit.id ? "✏️ কোটেশন সম্পাদনা" : "➕ নতুন কোটেশন"} onClose={() => setEdit(null)} wide>
          <div className="fgrid">
            <Field label="আগের কাস্টমার থেকে নিন (ঐচ্ছিক)">
              <select value={edit.customerId} onChange={(e) => {
                const c = data.customers.find((x) => x.id === e.target.value);
                setEdit({ ...edit, customerId: e.target.value, customer: c ? c.name : edit.customer, phone: c ? c.phone : edit.phone, address: c ? c.address : edit.address });
              }}>
                <option value="">নতুন / হাতে লিখব</option>
                {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></Field>
            <Field label="কার জন্য কোটেশন *"><input value={edit.customer} onChange={(e) => setEdit({ ...edit, customer: e.target.value })} placeholder="নাম / প্রতিষ্ঠান" /></Field>
            <Field label="মোবাইল (WhatsApp)"><input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="ঠিকানা"><input value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></Field>
            <Field label="তারিখ"><input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
            <Field label="মেয়াদ পর্যন্ত"><input type="date" value={edit.validTill} onChange={(e) => setEdit({ ...edit, validTill: e.target.value })} /></Field>
          </div>
          <div style={{ marginTop: 14 }}>
            <div className="pur-row-head"><span style={{ flex: 2 }}>আইটেম</span><span>পরিমাণ</span><span>একক দাম ({cur})</span><span>মোট</span><span className="fix" /></div>
            {edit.items.map((it, k) => (
              <div className="row" key={k} style={{ marginBottom: 8 }}>
                <div style={{ flex: 2 }}>
                  <select value={it.pid} onChange={(e) => { const p = data.products.find((x) => x.id === e.target.value); const items = [...edit.items]; items[k] = { ...it, pid: e.target.value, price: p ? p.price : 0 }; setEdit({ ...edit, items }); }}>
                    {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} (স্টক {bn(p.stock)} {p.unit})</option>)}
                  </select></div>
                <div><input type="number" min="0" value={it.qty} onChange={(e) => { const items = [...edit.items]; items[k] = { ...it, qty: e.target.value }; setEdit({ ...edit, items }); }} /></div>
                <div><input type="number" min="0" value={it.price} onChange={(e) => { const items = [...edit.items]; items[k] = { ...it, price: e.target.value }; setEdit({ ...edit, items }); }} /></div>
                <div className="pur-line-total">{money((Number(it.qty) || 0) * (Number(it.price) || 0), cur)}</div>
                <button className="icon-btn fix" onClick={() => setEdit({ ...edit, items: edit.items.filter((_, i) => i !== k) })}>🗑️</button>
              </div>
            ))}
            <button className="btn light sm" onClick={() => setEdit({ ...edit, items: [...edit.items, { pid: data.products[0]?.id || "", qty: 1, price: data.products[0]?.price || 0 }] })}>➕ আরেকটি আইটেম</button>
          </div>
          <div className="fgrid" style={{ marginTop: 14 }}>
            <Field label={"ছাড় (" + cur + ")"}><input type="number" value={edit.discount} onChange={(e) => setEdit({ ...edit, discount: e.target.value })} /></Field>
            <Field label="অবস্থা"><select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
              {["খসড়া", "পাঠানো", "গ্রহণ করেছে", "বাতিল"].map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="নোট" full><input value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} placeholder="ডেলিভারি / বিশেষ কথা" /></Field>
          </div>
          <div className="total-line"><span>সাবটোটাল</span><span>{money(editSubtotal, cur)}</span></div>
          {editVat > 0 && <div className="total-line"><span>ভ্যাট</span><span>{money(editVat, cur)}</span></div>}
          <div className="total-line grand"><span>সর্বমোট</span><span>{money(editTotal, cur)}</span></div>
          <div className="row" style={{ marginTop: 12 }}><button className="btn" onClick={save}>💾 কোটেশন সেভ</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
      {view && <QuotePrint quo={view} data={data} cur={cur} onClose={() => setView(null)} />}
      {convert && (
        <Modal title={"🧾 কোটেশন থেকে বিক্রি — " + convert.quo.customer} onClose={() => setConvert(null)}>
          <p>মোট: <b>{money(convert.quo.total, cur)}</b> · স্টক অটোমেটিক কমবে, বাকি থাকলে কাস্টমারের খাতায় যাবে।</p>
          <div className="fgrid">
            <Field label={"জমা দিলেন (" + cur + ")"}><input type="number" value={convert.paid} onChange={(e) => setConvert({ ...convert, paid: e.target.value })} /></Field>
            <Field label="পেমেন্ট মাধ্যম"><select value={convert.pay} onChange={(e) => setConvert({ ...convert, pay: e.target.value })}>
              {["নগদ", "বিকাশ", "নগদ (মোবাইল)", "রকেট", "কার্ড", "ব্যাংক"].map((x) => <option key={x}>{x}</option>)}</select></Field>
          </div>
          {convert.quo.total - (Number(convert.paid) || 0) > 0 && (
            <div className="total-line" style={{ color: "#d97706", fontWeight: 700 }}><span>বাকি থাকবে</span><span>{money(convert.quo.total - (Number(convert.paid) || 0), cur)}</span></div>
          )}
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={doConvert}>✅ বিক্রি সম্পন্ন</button><button className="btn light" onClick={() => setConvert(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

function CashBook({ data, cur, update, toast }) {
  const [entry, setEntry] = useState(null);
  const [accEdit, setAccEdit] = useState(null);
  const accounts = data.accounts || [];
  const entries = data.cashEntries || [];
  const balance = (acc) => (Number(acc.opening) || 0) + entries.filter((e) => e.accountId === acc.id)
    .reduce((a, e) => a + (e.kind === "জমা" ? Number(e.amount) || 0 : -(Number(e.amount) || 0)), 0);
  const month = today().slice(0, 7);
  const monthIn = entries.filter((e) => e.date.startsWith(month) && e.kind === "জমা").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const monthOut = entries.filter((e) => e.date.startsWith(month) && e.kind === "খরচ").reduce((a, e) => a + (Number(e.amount) || 0), 0);
  const blankEntry = (kind) => ({ id: "", date: today(), accountId: accounts[0]?.id || "", kind, cat: kind === "জমা" ? "বিক্রি" : "অন্যান্য", party: "", amount: "", note: "" });
  const saveEntry = () => {
    if (!(Number(entry.amount) > 0)) { toast("টাকার পরিমাণ দিন"); return; }
    if (!entry.accountId) { toast("অ্যাকাউন্ট বেছে নিন"); return; }
    update((d) => {
      const e = { ...entry, amount: Number(entry.amount) };
      if (e.id) { const i = d.cashEntries.findIndex((x) => x.id === e.id); d.cashEntries[i] = e; }
      else d.cashEntries.unshift({ ...e, id: uid("cash") });
    }, "✅ ক্যাশ হিসাব সেভ হয়েছে");
    setEntry(null);
  };
  const saveAcc = () => {
    if (!accEdit.name.trim()) { toast("অ্যাকাউন্টের নাম দিন"); return; }
    update((d) => {
      const a = { ...accEdit, opening: Number(accEdit.opening) || 0 };
      if (a.id) { const i = d.accounts.findIndex((x) => x.id === a.id); d.accounts[i] = a; }
      else d.accounts.push({ ...a, id: uid("acc") });
    }, "✅ অ্যাকাউন্ট সেভ হয়েছে");
    setAccEdit(null);
  };
  return (
    <div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi blue"><div className="t">সব মিলিয়ে ব্যালেন্স</div><div className="n">{money(accounts.reduce((a, x) => a + balance(x), 0), cur)}</div></div>
        <div className="card kpi"><div className="t">এই মাসে জমা</div><div className="n">{money(monthIn, cur)}</div></div>
        <div className="card kpi bad"><div className="t">এই মাসে খরচ</div><div className="n">{money(monthOut, cur)}</div></div>
        <div className="card kpi warn"><div className="t">এই মাসে নিট</div><div className="n">{money(monthIn - monthOut, cur)}</div></div>
      </div>
      <div className="card">
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>💰 ক্যাশ ও ব্যাংক অ্যাকাউন্ট</h3><div className="grow" />
          <button className="btn" onClick={() => setEntry(blankEntry("জমা"))}>➕ টাকা জমা</button>
          <button className="btn gold" onClick={() => setEntry(blankEntry("খরচ"))}>➖ টাকা খরচ</button>
          <button className="btn light" onClick={() => setAccEdit({ id: "", name: "", type: "নগদ", opening: "" })}>➕ অ্যাকাউন্ট</button>
        </div>
        <div className="grid g3">
          {accounts.map((acc) => (
            <div className="card kpi" key={acc.id} style={{ boxShadow: "none" }}>
              <div className="t">{acc.type === "ব্যাংক" ? "🏦" : acc.type === "মোবাইল ব্যাংকিং" ? "📱" : "💵"} {acc.name} ({acc.type})</div>
              <div className="n">{money(balance(acc), cur)}</div>
              <div className="muted">শুরুর ব্যালেন্স {money(acc.opening, cur)}</div>
              <div style={{ marginTop: 8 }}>
                <button className="icon-btn" title="সম্পাদনা" onClick={() => setAccEdit({ ...acc })}>✏️</button>
                <button className="icon-btn" title="মুছুন" onClick={() => confirm(acc.name + " মুছে ফেলবেন?") && update((d) => { d.accounts = d.accounts.filter((x) => x.id !== acc.id); }, "মোছা হয়েছে")}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>📒 ক্যাশ খাতা (জমা-খরচের ইতিহাস)</h3>
        <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th>অ্যাকাউন্ট</th><th>ধরন</th><th>শ্রেণি</th><th>কার কাছে / কার থেকে</th><th className="num">টাকা</th><th>নোট</th><th></th></tr></thead>
          <tbody>{entries.slice(0, 50).map((e) => (
            <tr key={e.id}><td>{bn(e.date)}</td><td>{accounts.find((a) => a.id === e.accountId)?.name || "—"}</td>
              <td><span className={"badge " + (e.kind === "জমা" ? "b-green" : "b-red")}>{e.kind}</span></td>
              <td>{e.cat}</td><td>{e.party}</td>
              <td className="num"><b>{e.kind === "জমা" ? "+" : "−"}{money(e.amount, cur)}</b></td><td>{e.note}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="icon-btn" onClick={() => setEntry({ ...e })}>✏️</button>
                <button className="icon-btn" onClick={() => confirm("এই হিসাব মুছে ফেলবেন?") && update((d) => { d.cashEntries = d.cashEntries.filter((x) => x.id !== e.id); }, "মোছা হয়েছে")}>🗑️</button>
              </td></tr>
          ))}</tbody></table></div>
        {!entries.length && <div className="empty">এখনো জমা-খরচ নেই</div>}
      </div>
      {entry && (
        <Modal title={entry.kind === "জমা" ? "➕ টাকা জমা" : "➖ টাকা খরচ"} onClose={() => setEntry(null)}>
          <div className="fgrid">
            <Field label="অ্যাকাউন্ট"><select value={entry.accountId} onChange={(e) => setEntry({ ...entry, accountId: e.target.value })}>
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({money(balance(a), cur)})</option>)}</select></Field>
            <Field label="তারিখ"><input type="date" value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} /></Field>
            <Field label={"টাকা (" + cur + ")"}><input type="number" value={entry.amount} onChange={(e) => setEntry({ ...entry, amount: e.target.value })} /></Field>
            <Field label="শ্রেণি"><select value={entry.cat} onChange={(e) => setEntry({ ...entry, cat: e.target.value })}>
              {(entry.kind === "জমা"
                ? ["বিক্রি", "বাকি আদায়", "অন্য আয়", "মালিকের জমা", "অন্যান্য"]
                : ["পারচেস", "সাপ্লায়ার পরিশোধ", "বেতন", "দোকান ভাড়া", "পরিবহন", "বিদ্যুৎ বিল", "অন্যান্য"]
              ).map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label={entry.kind === "জমা" ? "কার থেকে পেলাম" : "কাকে দিলাম"} full>
              <input value={entry.party} onChange={(e) => setEntry({ ...entry, party: e.target.value })} placeholder="নাম লিখুন" /></Field>
            <Field label="নোট" full><input value={entry.note} onChange={(e) => setEntry({ ...entry, note: e.target.value })} /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={saveEntry}>💾 সেভ করুন</button><button className="btn light" onClick={() => setEntry(null)}>বাতিল</button></div>
        </Modal>
      )}
      {accEdit && (
        <Modal title={accEdit.id ? "✏️ অ্যাকাউন্ট সম্পাদনা" : "➕ নতুন অ্যাকাউন্ট"} onClose={() => setAccEdit(null)}>
          <div className="fgrid">
            <Field label="নাম *" full><input value={accEdit.name} onChange={(e) => setAccEdit({ ...accEdit, name: e.target.value })} placeholder="যেমন: নগদ ক্যাশ / বিকাশ / ব্যাংক" /></Field>
            <Field label="ধরন"><select value={accEdit.type} onChange={(e) => setAccEdit({ ...accEdit, type: e.target.value })}>
              {["নগদ", "মোবাইল ব্যাংকিং", "ব্যাংক"].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label={"শুরুর ব্যালেন্স (" + cur + ")"}><input type="number" value={accEdit.opening} onChange={(e) => setAccEdit({ ...accEdit, opening: e.target.value })} /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={saveAcc}>💾 সেভ</button><button className="btn light" onClick={() => setAccEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

function Returns({ data, cur, update, toast, onlyType }) {
  const [edit, setEdit] = useState(null);
  const returns = (data.returns || []).filter((r) => !onlyType || r.type === onlyType);
  const blank = (type) => ({
    id: "", type, date: today(), party: "", customerId: "", supplierId: "",
    items: data.products.length ? [{ pid: data.products[0].id, qty: 1, price: type === "বিক্রি ফেরত" ? data.products[0].price : data.products[0].cost }] : [],
    refund: "", reason: "",
  });
  const editTotal = edit ? edit.items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.price) || 0), 0) : 0;
  const save = () => {
    const items = edit.items.filter((i) => i.pid && Number(i.qty) > 0).map((i) => {
      const p = data.products.find((x) => x.id === i.pid);
      return { pid: i.pid, name: p?.name || "", unit: p?.unit || "", qty: Number(i.qty), price: Number(i.price) || 0 };
    });
    if (!items.length) { toast("আইটেম যোগ করুন"); return; }
    if (edit.type === "কেনা ফেরত") {
      const short = items.find((i) => (data.products.find((p) => p.id === i.pid)?.stock || 0) < i.qty);
      if (short) { toast("⚠️ স্টকে এত নেই: " + short.name); return; }
    }
    const refund = edit.refund === "" ? editTotal : Number(edit.refund) || 0;
    update((d) => {
      items.forEach((i) => {
        const p = d.products.find((x) => x.id === i.pid);
        if (p) p.stock = edit.type === "বিক্রি ফেরত" ? p.stock + i.qty : Math.max(0, p.stock - i.qty);
        logStock(d, i.pid, i.name, edit.type === "বিক্রি ফেরত" ? i.qty : -i.qty, edit.type, edit.party);
      });
      // বাকি থেকে ফেরত হলে বাকি কমে (ফেরতের টাকা নগদ না দিলে)
      if (edit.type === "বিক্রি ফেরত" && edit.customerId) {
        const c = d.customers.find((x) => x.id === edit.customerId);
        if (c) c.due = Math.max(0, c.due - Math.max(0, editTotal - refund));
      }
      if (edit.type === "কেনা ফেরত" && edit.supplierId) {
        const s = d.suppliers.find((x) => x.id === edit.supplierId);
        if (s) s.due = Math.max(0, s.due - Math.max(0, editTotal - refund));
      }
      d.returns.unshift({
        id: uid("ret"), no: "RET-" + (1000 + returns.length + 1), date: edit.date || today(),
        type: edit.type, party: edit.party, customerId: edit.customerId, supplierId: edit.supplierId,
        items, total: editTotal, refund, reason: edit.reason,
      });
    }, "✅ ফেরত সেভ হয়েছে — স্টক ঠিক হয়েছে");
    setEdit(null);
  };
  const remove = (r) => {
    if (!confirm("ফেরতটি বাতিল করবেন? স্টক আগের মতো হয়ে যাবে।")) return;
    update((d) => {
      r.items.forEach((i) => {
        const p = d.products.find((x) => x.id === i.pid);
        if (p) p.stock = r.type === "বিক্রি ফেরত" ? Math.max(0, p.stock - i.qty) : p.stock + i.qty;
        logStock(d, i.pid, i.name, r.type === "বিক্রি ফেরত" ? -i.qty : i.qty, "ফেরত বাতিল", r.no);
      });
      d.returns = d.returns.filter((x) => x.id !== r.id);
    }, "ফেরত বাতিল হয়েছে");
  };
  return (
    <div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="card kpi warn"><div className="t">বিক্রি ফেরত মোট</div><div className="n">{money(returns.filter((r) => r.type === "বিক্রি ফেরত").reduce((a, r) => a + r.total, 0), cur)}</div></div>
        <div className="card kpi blue"><div className="t">কেনা ফেরত মোট</div><div className="n">{money(returns.filter((r) => r.type === "কেনা ফেরত").reduce((a, r) => a + r.total, 0), cur)}</div></div>
        <div className="card kpi"><div className="t">মোট ফেরত</div><div className="n">{bn(returns.length)}টি</div></div>
      </div>
      <div className="card">
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>↩️ {onlyType || "ফেরত (রিটার্ন)"}</h3><div className="grow" />
          {(!onlyType || onlyType === "বিক্রি ফেরত") && <button className="btn" onClick={() => data.products.length ? setEdit(blank("বিক্রি ফেরত")) : toast("আগে পণ্য যোগ করুন")}>↩️ বিক্রি ফেরত (Credit Note)</button>}
          {(!onlyType || onlyType === "কেনা ফেরত") && <button className="btn gold" onClick={() => data.products.length ? setEdit(blank("কেনা ফেরত")) : toast("আগে পণ্য যোগ করুন")}>🚚 কেনা ফেরত (Debit Note)</button>}
        </div>
        {returns.length === 0 ? <div className="empty">কোনো ফেরত নেই</div> : returns.map((r) => (
          <div className="pur-card" key={r.id}>
            <div className="pur-head">
              <div><b>{r.type === "বিক্রি ফেরত" ? "↩️" : "🚚"} {r.type}{r.party ? " — " + r.party : ""}</b>
                <div className="muted">{bn(r.no)} · {bn(r.date)}{r.reason ? " · " + r.reason : ""}</div></div>
              <div className="pur-head-money">
                <span>মোট <b>{money(r.total, cur)}</b></span>
                <span>ফেরত টাকা <b>{money(r.refund, cur)}</b></span>
                <button className="icon-btn" title="বাতিল" onClick={() => remove(r)}>🗑️</button>
              </div>
            </div>
            <div className="muted">{r.items.map((i) => i.name + " × " + bn(i.qty) + " (" + money(i.qty * i.price, cur) + ")").join(" · ")}</div>
          </div>
        ))}
      </div>
      {edit && (
        <Modal title={edit.type === "বিক্রি ফেরত" ? "↩️ বিক্রি ফেরত (স্টক বাড়বে)" : "🚚 কেনা ফেরত (স্টক কমবে)"} onClose={() => setEdit(null)} wide>
          <div className="fgrid">
            {edit.type === "বিক্রি ফেরত" ? (
              <Field label="কাস্টমার (বাকি থাকলে বেছে নিন)">
                <select value={edit.customerId} onChange={(e) => {
                  const c = data.customers.find((x) => x.id === e.target.value);
                  setEdit({ ...edit, customerId: e.target.value, party: c ? c.name : edit.party });
                }}>
                  <option value="">সাধারণ ক্রেতা</option>
                  {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name} (বাকি {money(c.due, cur)})</option>)}
                </select></Field>
            ) : (
              <Field label="সাপ্লায়ার">
                <select value={edit.supplierId} onChange={(e) => {
                  const s = data.suppliers.find((x) => x.id === e.target.value);
                  setEdit({ ...edit, supplierId: e.target.value, party: s ? s.name : edit.party });
                }}>
                  <option value="">বেছে নিন</option>
                  {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name} (দেনা {money(s.due, cur)})</option>)}
                </select></Field>
            )}
            <Field label="তারিখ"><input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
            <Field label="কারণ" full><input value={edit.reason} onChange={(e) => setEdit({ ...edit, reason: e.target.value })} placeholder="নষ্ট / মেয়াদ শেষ / ভুল পণ্য" /></Field>
          </div>
          <div style={{ marginTop: 14 }}>
            <div className="pur-row-head"><span style={{ flex: 2 }}>আইটেম</span><span>পরিমাণ</span><span>একক দাম ({cur})</span><span>মোট</span><span className="fix" /></div>
            {edit.items.map((it, k) => (
              <div className="row" key={k} style={{ marginBottom: 8 }}>
                <div style={{ flex: 2 }}>
                  <select value={it.pid} onChange={(e) => {
                    const p = data.products.find((x) => x.id === e.target.value);
                    const items = [...edit.items];
                    items[k] = { ...it, pid: e.target.value, price: p ? (edit.type === "বিক্রি ফেরত" ? p.price : p.cost) : 0 };
                    setEdit({ ...edit, items });
                  }}>
                    {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} (স্টক {bn(p.stock)} {p.unit})</option>)}
                  </select></div>
                <div><input type="number" min="0" value={it.qty} onChange={(e) => { const items = [...edit.items]; items[k] = { ...it, qty: e.target.value }; setEdit({ ...edit, items }); }} /></div>
                <div><input type="number" min="0" value={it.price} onChange={(e) => { const items = [...edit.items]; items[k] = { ...it, price: e.target.value }; setEdit({ ...edit, items }); }} /></div>
                <div className="pur-line-total">{money((Number(it.qty) || 0) * (Number(it.price) || 0), cur)}</div>
                <button className="icon-btn fix" onClick={() => setEdit({ ...edit, items: edit.items.filter((_, i) => i !== k) })}>🗑️</button>
              </div>
            ))}
            <button className="btn light sm" onClick={() => setEdit({ ...edit, items: [...edit.items, { pid: data.products[0]?.id || "", qty: 1, price: data.products[0]?.price || 0 }] })}>➕ আরেকটি আইটেম</button>
          </div>
          <div className="fgrid" style={{ marginTop: 14 }}>
            <Field label={"নগদ ফেরত দিলেন (" + cur + ") — ফাঁকা রাখলে পুরোটা"}>
              <input type="number" value={edit.refund} placeholder={String(editTotal)} onChange={(e) => setEdit({ ...edit, refund: e.target.value })} /></Field>
          </div>
          <div className="total-line grand"><span>ফেরতের মোট</span><span>{money(editTotal, cur)}</span></div>
          <p className="muted">নগদ কম দিলে বাকি অংশটা কাস্টমার/সাপ্লায়ারের বাকি থেকে কমে যাবে।</p>
          <div className="row" style={{ marginTop: 10 }}><button className="btn" onClick={save}>✅ ফেরত সম্পন্ন</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

// ---------- পার্টি (কাস্টমার + সাপ্লায়ার এক জায়গায়) ----------
function Parties({ data, cur, update, toast, go }) {
  const [kind, setKind] = useState("কাস্টমার");
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("সব");
  const list = (kind === "কাস্টমার" ? data.customers : data.suppliers)
    .filter((x) => (group === "সব" || x.group === group) && (x.name.includes(q) || (x.phone || "").includes(q) || (x.trn || "").includes(q)));
  const groups = ["সব", ...new Set([...splitList(data.settings.partyGroups, []), ...data.customers.map((x) => x.group), ...data.suppliers.map((x) => x.group)].filter(Boolean))];
  const invite = () => {
    const text = "আসসালামু আলাইকুম, " + data.settings.shop + " থেকে। অনুগ্রহ করে আপনার নাম, মোবাইল, ঠিকানা" +
      (data.settings.partyTrn ? ", TRN নম্বর" : "") + (data.settings.partyShipping ? " ও ডেলিভারির ঠিকানা" : "") +
      " পাঠান, আমরা আমাদের খাতায় যোগ করে নেব। ধন্যবাদ।";
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    toast("📋 আমন্ত্রণের লেখা কপি হয়েছে — WhatsApp-এ পাঠান");
  };
  return (
    <div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi blue"><div className="t">মোট কাস্টমার</div><div className="n">{bn(data.customers.length)} জন</div></div>
        <div className="card kpi"><div className="t">মোট সাপ্লায়ার</div><div className="n">{bn(data.suppliers.length)} জন</div></div>
        <div className="card kpi warn"><div className="t">পাবো (কাস্টমার বাকি)</div><div className="n">{money(data.customers.reduce((a, c) => a + c.due, 0), cur)}</div></div>
        <div className="card kpi bad"><div className="t">দেবো (সাপ্লায়ার দেনা)</div><div className="n">{money(data.suppliers.reduce((a, c) => a + c.due, 0), cur)}</div></div>
      </div>
      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0, flex: "none" }}>👥 পার্টি</h3>
          {["কাস্টমার", "সাপ্লায়ার"].map((k) => <button key={k} className={"tab" + (kind === k ? " on" : "")} onClick={() => setKind(k)}>{k}</button>)}
          <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 নাম / মোবাইল / TRN খুঁজুন" />
          {data.settings.partyGrouping && <select style={{ width: 170, flex: "none" }} value={group} onChange={(e) => setGroup(e.target.value)}>{groups.map((g) => <option key={g}>{g}</option>)}</select>}
          <button className="btn light" onClick={invite}>✉️ পার্টিকে আমন্ত্রণ</button>
          <button className="btn" onClick={() => go(kind === "কাস্টমার" ? "customers" : "purchase")}>➕ নতুন {kind}</button>
        </div>
        <div className="tblwrap"><table>
          <thead><tr><th>নাম</th><th>মোবাইল</th>{data.settings.partyTrn && <th>TRN</th>}{data.settings.partyGrouping && <th>গ্রুপ</th>}<th>ঠিকানা</th>{kind === "কাস্টমার" && data.settings.loyaltyPoints && <th className="num">লয়ালটি পয়েন্ট</th>}<th className="num">{kind === "কাস্টমার" ? "বাকি পাবো" : "দেনা দেবো"}</th><th></th></tr></thead>
          <tbody>{list.map((x) => (
            <tr key={x.id}><td><b>{x.name}</b>{x.email ? <div className="muted">{x.email}</div> : null}</td>
              <td>{bn(x.phone || "")}</td>
              {data.settings.partyTrn && <td>{bn(x.trn || "—")}</td>}
              {data.settings.partyGrouping && <td>{x.group ? <span className="badge b-blue">{x.group}</span> : "—"}</td>}
              <td>{x.address}{x.shippingAddress && data.settings.partyShipping ? <div className="muted">শিপিং: {x.shippingAddress}</div> : null}
                {Object.entries(x.extra || {}).map(([k, v]) => v ? <div className="muted" key={k}>{k}: {v}</div> : null)}</td>
              {kind === "কাস্টমার" && data.settings.loyaltyPoints && <td className="num"><span className="badge b-blue">⭐ {bn(x.points || 0)}</span></td>}
              <td className="num">{x.due > 0 ? <span className="badge b-amber">{money(x.due, cur)}</span> : <span className="badge b-green">বাকি নেই</span>}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                {x.phone && <a className="icon-btn" title="WhatsApp" target="_blank" rel="noreferrer" href={"https://wa.me/" + String(x.phone).replace(/\D/g, "").replace(/^0/, "880")}>💬</a>}
                <button className="btn sm light" onClick={() => go(kind === "কাস্টমার" ? "customers" : "purchase")}>হিসাব</button>
              </td></tr>
          ))}</tbody></table></div>
        {!list.length && <div className="empty">কোনো {kind} পাওয়া যায়নি</div>}
        <p className="muted">TRN, গ্রুপিং, শিপিং ঠিকানা, অতিরিক্ত ফিল্ড ও লয়ালটি পয়েন্ট চালু/বন্ধ করতে সেটিংস → পার্টি সেটিংসে যান।</p>
      </div>
    </div>
  );
}

// ---------- পেমেন্ট-ইন / পেমেন্ট-আউট ----------
function PaymentsPage({ data, cur, update, toast, kind, go }) {
  const isIn = kind === "in";
  const pays = (data.payments || []).filter((p) => isIn ? p.type.includes("আদায়") : p.type.includes("পরিশোধ"));
  const month = today().slice(0, 7);
  const total = pays.reduce((a, p) => a + (Number(p.amount) || 0), 0);
  const monthTotal = pays.filter((p) => String(p.date).startsWith(month)).reduce((a, p) => a + (Number(p.amount) || 0), 0);
  const dueTotal = isIn ? data.customers.reduce((a, c) => a + c.due, 0) : data.suppliers.reduce((a, c) => a + c.due, 0);
  return (
    <div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="card kpi"><div className="t">{isIn ? "মোট পেমেন্ট-ইন (বাকি আদায়)" : "মোট পেমেন্ট-আউট (সাপ্লায়ার পরিশোধ)"}</div><div className="n">{money(total, cur)}</div></div>
        <div className="card kpi blue"><div className="t">এই মাসে</div><div className="n">{money(monthTotal, cur)}</div></div>
        <div className="card kpi warn"><div className="t">{isIn ? "এখনো পাবো" : "এখনো দেবো"}</div><div className="n">{money(dueTotal, cur)}</div></div>
      </div>
      <div className="card">
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>{isIn ? "💵 পেমেন্ট-ইন" : "💸 পেমেন্ট-আউট"}</h3><div className="grow" />
          <button className="btn" onClick={() => go(isIn ? "customers" : "purchase")}>{isIn ? "➕ বাকি আদায় করুন" : "➕ সাপ্লায়ারকে পেমেন্ট দিন"}</button></div>
        <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th>কার {isIn ? "কাছ থেকে" : "কাছে"}</th><th>মাধ্যম</th><th className="num">টাকা</th><th className="num">এরপর বাকি</th><th>নোট</th></tr></thead>
          <tbody>{pays.map((p) => (
            <tr key={p.id}><td>{bn(p.date)}</td><td><b>{p.party}</b></td><td>{p.method || "—"}</td>
              <td className="num"><b>{money(p.amount, cur)}</b></td>
              <td className="num">{p.dueAfter != null ? money(p.dueAfter, cur) : "—"}</td><td>{p.note}</td></tr>
          ))}</tbody></table></div>
        {!pays.length && <div className="empty">এখনো {isIn ? "পেমেন্ট-ইন" : "পেমেন্ট-আউট"} নেই</div>}
      </div>
    </div>
  );
}

// ---------- বিক্রি অর্ডার / পারচেস অর্ডার ----------
function Orders({ data, cur, update, toast, type }) {
  const isSale = type === "বিক্রি অর্ডার";
  const [edit, setEdit] = useState(null);
  const [statusF, setStatusF] = useState("সব");
  const orders = (data.orders || []).filter((o) => o.type === type);
  const shown = orders.filter((o) => statusF === "সব" || o.status === statusF);
  const parties = isSale ? data.customers : data.suppliers;
  const blank = () => ({
    id: "", type, date: today(), deliveryDate: addDays(today(), 3), partyId: parties[0]?.id || "", party: parties[0]?.name || "",
    phone: parties[0]?.phone || "", address: parties[0]?.shippingAddress || parties[0]?.address || "",
    items: data.products.length ? [{ pid: data.products[0].id, qty: 1, price: isSale ? data.products[0].price : data.products[0].cost }] : [],
    discount: 0, advance: 0, status: "নতুন", note: "",
  });
  const editSubtotal = edit ? edit.items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.price) || 0), 0) : 0;
  const editTotal = Math.max(0, editSubtotal - (Number(edit?.discount) || 0));
  const save = () => {
    if (!edit.party.trim()) { toast("কার অর্ডার, নাম দিন"); return; }
    const items = edit.items.filter((i) => i.pid && Number(i.qty) > 0).map((i) => {
      const p = data.products.find((x) => x.id === i.pid);
      return { pid: i.pid, name: p?.name || "", unit: p?.unit || "", qty: Number(i.qty), price: Number(i.price) || 0, cost: p?.cost || 0 };
    });
    if (!items.length) { toast("আইটেম যোগ করুন"); return; }
    const ord = { ...edit, items, discount: Number(edit.discount) || 0, advance: Number(edit.advance) || 0, total: editTotal, no: edit.no || (isSale ? "SO-" : "PO-") + (1000 + (data.orders || []).length + 1) };
    update((d) => {
      if (!Array.isArray(d.orders)) d.orders = [];
      if (ord.id) { const i = d.orders.findIndex((x) => x.id === ord.id); d.orders[i] = ord; }
      else d.orders.unshift({ ...ord, id: uid("ord") });
    }, "✅ অর্ডার সেভ হয়েছে");
    setEdit(null);
  };
  const setStatus = (o, status) => update((d) => { const x = d.orders.find((y) => y.id === o.id); if (x) x.status = status; }, "অবস্থা: " + status);
  const convert = (o) => {
    if (isSale) {
      const short = o.items.find((i) => (data.products.find((p) => p.id === i.pid)?.stock || 0) < i.qty);
      if (short) { toast("⚠️ স্টক কম: " + short.name); return; }
    }
    if (!confirm(o.no + " — " + (isSale ? "বিক্রি বিলে" : "পারচেস বিলে") + " বদলে ফেলবেন? স্টক অটো ঠিক হয়ে যাবে।")) return;
    const paid = Math.min(Number(o.advance) || 0, o.total);
    const due = o.total - paid;
    update((d) => {
      if (isSale) {
        let cust = d.customers.find((c) => c.id === o.partyId);
        if (!cust && due > 0) { cust = { id: uid("c"), name: o.party, phone: o.phone || "", address: o.address || "", due: 0, points: 0, trn: "", group: "", shippingAddress: "", email: "", extra: {} }; d.customers.push(cust); }
        const prevDue = cust ? cust.due || 0 : 0;
        o.items.forEach((i) => { const p = d.products.find((x) => x.id === i.pid); if (p) p.stock = Math.max(0, p.stock - i.qty); logStock(d, i.pid, i.name, -i.qty, "বিক্রি (অর্ডার)", o.no); });
        if (cust && due > 0) cust.due += due;
        d.sales.unshift({ id: uid("inv"), no: nextInvNo(d), date: today(), dueDate: addDays(today(), d.settings.dueDays), dueTerms: d.settings.dueTerms || "", customerId: cust ? cust.id : "", customer: o.party, customerPhone: o.phone || "", customerAddress: o.address || "", customerTrn: cust?.trn || "", shippingAddress: cust?.shippingAddress || "", items: o.items.map((i) => ({ pid: i.pid, name: i.name, qty: i.qty, unit: i.unit, price: i.price, cost: i.cost || 0 })), subtotal: o.items.reduce((a, i) => a + i.qty * i.price, 0), discount: o.discount || 0, vat: 0, total: o.total, paid, due, prevDue, totalDueAfter: prevDue + due, payType: due > 0 ? "ক্রেডিট" : "ক্যাশ", pay: due > 0 && paid === 0 ? "বাকি" : "নগদ" });
      } else {
        let sup = d.suppliers.find((c) => c.id === o.partyId);
        if (!sup) { sup = { id: uid("s"), name: o.party, phone: o.phone || "", address: o.address || "", due: 0, trn: "", group: "", shippingAddress: "", email: "", extra: {} }; d.suppliers.push(sup); }
        const prevDue = sup.due || 0;
        o.items.forEach((i) => { const p = d.products.find((x) => x.id === i.pid); if (p) { p.stock += i.qty; if (i.price > 0) p.cost = i.price; } logStock(d, i.pid, i.name, i.qty, "পারচেস (অর্ডার)", o.no); });
        sup.due = prevDue + due;
        d.purchases.unshift({ id: uid("pur"), no: "PUR-" + Date.now().toString().slice(-6), date: today(), supplierId: sup.id, supplier: o.party, supplierPhone: o.phone || "", supplierAddress: o.address || "", items: o.items.map((i) => ({ pid: i.pid, name: i.name, unit: i.unit, qty: i.qty, cost: i.price, total: i.qty * i.price })), subtotal: o.items.reduce((a, i) => a + i.qty * i.price, 0), discount: o.discount || 0, total: o.total, paid, due, prevDue, dueAfter: prevDue + due, payType: due > 0 ? "ক্রেডিট" : "ক্যাশ", payMethod: "নগদ", note: "অর্ডার " + o.no });
      }
      const x = d.orders.find((y) => y.id === o.id); if (x) x.status = "সম্পন্ন";
    }, isSale ? "✅ অর্ডার থেকে বিক্রি বিল হয়েছে" : "✅ অর্ডার থেকে পারচেস বিল হয়েছে");
  };
  const badge = (st) => st === "সম্পন্ন" ? "b-green" : st === "বাতিল" ? "b-red" : st === "চলমান" ? "b-blue" : "b-amber";
  return (
    <div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi blue"><div className="t">মোট {type}</div><div className="n">{bn(orders.length)}টি</div></div>
        <div className="card kpi warn"><div className="t">বাকি অর্ডার</div><div className="n">{bn(orders.filter((o) => o.status === "নতুন" || o.status === "চলমান").length)}টি</div></div>
        <div className="card kpi"><div className="t">বাকি অর্ডারের টাকা</div><div className="n">{money(orders.filter((o) => o.status === "নতুন" || o.status === "চলমান").reduce((a, o) => a + o.total, 0), cur)}</div></div>
        <div className="card kpi"><div className="t">সম্পন্ন</div><div className="n">{bn(orders.filter((o) => o.status === "সম্পন্ন").length)}টি</div></div>
      </div>
      <div className="card">
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>📋 {type}</h3>
          <select style={{ width: 150, flex: "none" }} value={statusF} onChange={(e) => setStatusF(e.target.value)}>
            {["সব", "নতুন", "চলমান", "সম্পন্ন", "বাতিল"].map((x) => <option key={x}>{x}</option>)}</select>
          <div className="grow" />
          <button className="btn" onClick={() => data.products.length ? setEdit(blank()) : toast("আগে আইটেম যোগ করুন")}>➕ নতুন {type}</button></div>
        {shown.length === 0 ? <div className="empty">কোনো {type} নেই</div> : shown.map((o) => (
          <div className="pur-card" key={o.id}>
            <div className="pur-head">
              <div><b>📋 {o.party}</b><div className="muted">{bn(o.no)} · অর্ডার {bn(o.date)} · ডেলিভারি {bn(o.deliveryDate)}{o.phone ? " · " + bn(o.phone) : ""}</div></div>
              <div className="pur-head-money"><span className={"badge " + badge(o.status)}>{o.status}</span>
                <span>মোট <b>{money(o.total, cur)}</b></span>
                {o.advance > 0 && <span>অগ্রিম <b>{money(o.advance, cur)}</b></span>}
                <span>বাকি <b>{money(Math.max(0, o.total - (o.advance || 0)), cur)}</b></span></div>
            </div>
            <div className="muted" style={{ marginBottom: 8 }}>{o.items.map((i) => i.name + " × " + bn(i.qty)).join(" · ")}{o.note ? " · " + o.note : ""}</div>
            <div className="row" style={{ alignItems: "center" }}>
              {o.status !== "সম্পন্ন" && o.status !== "বাতিল" && <button className="btn sm gold" onClick={() => convert(o)}>{isSale ? "🧾 বিক্রি বিল করুন" : "🚚 পারচেস বিল করুন"}</button>}
              <select style={{ width: 140, flex: "none" }} value={o.status} onChange={(e) => setStatus(o, e.target.value)}>
                {["নতুন", "চলমান", "সম্পন্ন", "বাতিল"].map((x) => <option key={x}>{x}</option>)}</select>
              {o.phone && <a className="btn sm light" style={{ textAlign: "center", textDecoration: "none" }} target="_blank" rel="noreferrer"
                href={"https://wa.me/" + String(o.phone).replace(/\D/g, "").replace(/^0/, "880") + "?text=" + encodeURIComponent("আসসালামু আলাইকুম " + o.party + ", আপনার অর্ডার " + o.no + " মোট " + money(o.total, cur) + ", ডেলিভারি " + o.deliveryDate + "। ধন্যবাদ — " + data.settings.shop)}>💬 WhatsApp</a>}
              <button className="icon-btn fix" onClick={() => setEdit({ ...o, items: o.items.map((i) => ({ pid: i.pid, qty: i.qty, price: i.price })) })}>✏️</button>
              <button className="icon-btn fix" onClick={() => confirm("অর্ডারটি মুছে ফেলবেন?") && update((d) => { d.orders = d.orders.filter((x) => x.id !== o.id); }, "মোছা হয়েছে")}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
      {edit && (
        <Modal title={(edit.id ? "✏️ " : "➕ নতুন ") + type} onClose={() => setEdit(null)} wide>
          <div className="fgrid">
            <Field label={isSale ? "কাস্টমার থেকে নিন" : "সাপ্লায়ার থেকে নিন"}>
              <select value={edit.partyId} onChange={(e) => { const x = parties.find((y) => y.id === e.target.value); setEdit({ ...edit, partyId: e.target.value, party: x ? x.name : edit.party, phone: x ? x.phone : edit.phone, address: x ? (x.shippingAddress || x.address) : edit.address }); }}>
                <option value="">নতুন / হাতে লিখব</option>{parties.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
            <Field label="নাম *"><input value={edit.party} onChange={(e) => setEdit({ ...edit, party: e.target.value })} /></Field>
            <Field label="মোবাইল"><input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="ডেলিভারির ঠিকানা"><input value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></Field>
            <Field label="অর্ডারের তারিখ"><input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
            <Field label="ডেলিভারির তারিখ"><input type="date" value={edit.deliveryDate} onChange={(e) => setEdit({ ...edit, deliveryDate: e.target.value })} /></Field>
          </div>
          <div style={{ marginTop: 14 }}>
            <div className="pur-row-head"><span style={{ flex: 2 }}>আইটেম</span><span>পরিমাণ</span><span>একক দাম ({cur})</span><span>মোট</span><span className="fix" /></div>
            {edit.items.map((it, k) => (
              <div className="row" key={k} style={{ marginBottom: 8 }}>
                <div style={{ flex: 2 }}><select value={it.pid} onChange={(e) => { const p = data.products.find((x) => x.id === e.target.value); const items = [...edit.items]; items[k] = { ...it, pid: e.target.value, price: p ? (isSale ? p.price : p.cost) : 0 }; setEdit({ ...edit, items }); }}>
                  {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} (স্টক {bn(p.stock)} {p.unit})</option>)}</select></div>
                <div><input type="number" min="0" value={it.qty} onChange={(e) => { const items = [...edit.items]; items[k] = { ...it, qty: e.target.value }; setEdit({ ...edit, items }); }} /></div>
                <div><input type="number" min="0" value={it.price} onChange={(e) => { const items = [...edit.items]; items[k] = { ...it, price: e.target.value }; setEdit({ ...edit, items }); }} /></div>
                <div className="pur-line-total">{money((Number(it.qty) || 0) * (Number(it.price) || 0), cur)}</div>
                <button className="icon-btn fix" onClick={() => setEdit({ ...edit, items: edit.items.filter((_, i) => i !== k) })}>🗑️</button>
              </div>
            ))}
            <button className="btn light sm" onClick={() => setEdit({ ...edit, items: [...edit.items, { pid: data.products[0]?.id || "", qty: 1, price: data.products[0]?.price || 0 }] })}>➕ আরেকটি আইটেম</button>
          </div>
          <div className="fgrid" style={{ marginTop: 14 }}>
            <Field label={"ছাড় (" + cur + ")"}><input type="number" value={edit.discount} onChange={(e) => setEdit({ ...edit, discount: e.target.value })} /></Field>
            <Field label={"অগ্রিম জমা (" + cur + ")"}><input type="number" value={edit.advance} onChange={(e) => setEdit({ ...edit, advance: e.target.value })} /></Field>
            <Field label="অবস্থা"><select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>{["নতুন", "চলমান", "সম্পন্ন", "বাতিল"].map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label="নোট"><input value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></Field>
          </div>
          <div className="total-line grand"><span>সর্বমোট</span><span>{money(editTotal, cur)}</span></div>
          <div className="row" style={{ marginTop: 12 }}><button className="btn" onClick={save}>💾 অর্ডার সেভ</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

// ---------- চেক ----------
function Cheques({ data, cur, update, toast }) {
  const [edit, setEdit] = useState(null);
  const [statusF, setStatusF] = useState("সব");
  const cheques = data.cheques || [];
  const shown = cheques.filter((c) => statusF === "সব" || c.status === statusF);
  const blank = (kind) => ({ id: "", kind, party: "", bank: "", number: "", date: today(), dueDate: addDays(today(), 7), amount: "", status: "অপেক্ষমাণ", accountId: (data.accounts || [])[0]?.id || "", note: "" });
  const save = () => {
    if (!edit.party.trim() || !(Number(edit.amount) > 0)) { toast("নাম ও টাকার পরিমাণ দিন"); return; }
    update((d) => {
      if (!Array.isArray(d.cheques)) d.cheques = [];
      const c = { ...edit, amount: Number(edit.amount) };
      if (c.id) { const i = d.cheques.findIndex((x) => x.id === c.id); d.cheques[i] = c; }
      else d.cheques.unshift({ ...c, id: uid("chq") });
    }, "✅ চেক সেভ হয়েছে");
    setEdit(null);
  };
  const setStatus = (c, status) => {
    update((d) => {
      const x = d.cheques.find((y) => y.id === c.id); if (!x) return;
      const was = x.status; x.status = status;
      if (status === "ক্লিয়ার হয়েছে" && was !== "ক্লিয়ার হয়েছে" && x.accountId) {
        d.cashEntries.unshift({ id: uid("cash"), date: today(), accountId: x.accountId, kind: x.kind === "পাওয়া চেক" ? "জমা" : "খরচ", cat: "চেক", party: x.party, amount: x.amount, note: "চেক নং " + x.number });
      }
    }, status === "ক্লিয়ার হয়েছে" ? "✅ চেক ক্লিয়ার — ক্যাশ খাতায় যোগ হয়েছে" : "অবস্থা: " + status);
  };
  const sumKind = (kind, status) => cheques.filter((c) => c.kind === kind && (!status || c.status === status)).reduce((a, c) => a + (Number(c.amount) || 0), 0);
  const soon = cheques.filter((c) => c.status === "অপেক্ষমাণ" && daysTo(c.dueDate) <= 7);
  return (
    <div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi"><div className="t">পাওয়া চেক (অপেক্ষমাণ)</div><div className="n">{money(sumKind("পাওয়া চেক", "অপেক্ষমাণ"), cur)}</div></div>
        <div className="card kpi bad"><div className="t">দেওয়া চেক (অপেক্ষমাণ)</div><div className="n">{money(sumKind("দেওয়া চেক", "অপেক্ষমাণ"), cur)}</div></div>
        <div className="card kpi blue"><div className="t">ক্লিয়ার হয়েছে মোট</div><div className="n">{money(cheques.filter((c) => c.status === "ক্লিয়ার হয়েছে").reduce((a, c) => a + c.amount, 0), cur)}</div></div>
        <div className="card kpi warn"><div className="t">৭ দিনের মধ্যে তারিখ</div><div className="n">{bn(soon.length)}টি</div></div>
      </div>
      <div className="card">
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>🧾 চেকের হিসাব</h3>
          <select style={{ width: 170, flex: "none" }} value={statusF} onChange={(e) => setStatusF(e.target.value)}>
            {["সব", "অপেক্ষমাণ", "ক্লিয়ার হয়েছে", "বাউন্স হয়েছে", "বাতিল"].map((x) => <option key={x}>{x}</option>)}</select>
          <div className="grow" />
          <button className="btn" onClick={() => setEdit(blank("পাওয়া চেক"))}>➕ পাওয়া চেক</button>
          <button className="btn gold" onClick={() => setEdit(blank("দেওয়া চেক"))}>➕ দেওয়া চেক</button></div>
        <div className="tblwrap"><table><thead><tr><th>ধরন</th><th>কার {""}নাম</th><th>ব্যাংক / চেক নং</th><th>তারিখ</th><th>জমার তারিখ</th><th className="num">টাকা</th><th>অবস্থা</th><th></th></tr></thead>
          <tbody>{shown.map((c) => (
            <tr key={c.id}><td><span className={"badge " + (c.kind === "পাওয়া চেক" ? "b-green" : "b-red")}>{c.kind}</span></td>
              <td><b>{c.party}</b>{c.note ? <div className="muted">{c.note}</div> : null}</td>
              <td>{c.bank}<div className="muted">নং {bn(c.number)}</div></td>
              <td>{bn(c.date)}</td>
              <td>{bn(c.dueDate)}{c.status === "অপেক্ষমাণ" && daysTo(c.dueDate) <= 7 ? <div><span className="badge b-amber">{daysTo(c.dueDate) < 0 ? "তারিখ পেরিয়ে গেছে" : bn(daysTo(c.dueDate)) + " দিন বাকি"}</span></div> : null}</td>
              <td className="num"><b>{money(c.amount, cur)}</b></td>
              <td><select style={{ width: 150 }} value={c.status} onChange={(e) => setStatus(c, e.target.value)}>
                {["অপেক্ষমাণ", "ক্লিয়ার হয়েছে", "বাউন্স হয়েছে", "বাতিল"].map((x) => <option key={x}>{x}</option>)}</select></td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="icon-btn" onClick={() => setEdit({ ...c })}>✏️</button>
                <button className="icon-btn" onClick={() => confirm("চেকটি মুছে ফেলবেন?") && update((d) => { d.cheques = d.cheques.filter((x) => x.id !== c.id); }, "মোছা হয়েছে")}>🗑️</button>
              </td></tr>
          ))}</tbody></table></div>
        {!shown.length && <div className="empty">কোনো চেক নেই</div>}
        <p className="muted">চেক “ক্লিয়ার হয়েছে” করলেই টাকাটা বেছে দেওয়া ক্যাশ/ব্যাংক অ্যাকাউন্টে অটো যোগ বা বাদ হয়ে যাবে।</p>
      </div>
      {edit && (
        <Modal title={(edit.id ? "✏️ " : "➕ ") + edit.kind} onClose={() => setEdit(null)}>
          <div className="fgrid">
            <Field label="কার নাম *"><input value={edit.party} onChange={(e) => setEdit({ ...edit, party: e.target.value })} placeholder="কাস্টমার / সাপ্লায়ারের নাম" /></Field>
            <Field label={"টাকা (" + cur + ")"}><input type="number" value={edit.amount} onChange={(e) => setEdit({ ...edit, amount: e.target.value })} /></Field>
            <Field label="ব্যাংকের নাম"><input value={edit.bank} onChange={(e) => setEdit({ ...edit, bank: e.target.value })} /></Field>
            <Field label="চেক নম্বর"><input value={edit.number} onChange={(e) => setEdit({ ...edit, number: e.target.value })} /></Field>
            <Field label="চেকের তারিখ"><input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
            <Field label="ব্যাংকে জমার তারিখ"><input type="date" value={edit.dueDate} onChange={(e) => setEdit({ ...edit, dueDate: e.target.value })} /></Field>
            <Field label="কোন অ্যাকাউন্টে যাবে/থেকে যাবে"><select value={edit.accountId} onChange={(e) => setEdit({ ...edit, accountId: e.target.value })}>
              {(data.accounts || []).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
            <Field label="অবস্থা"><select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
              {["অপেক্ষমাণ", "ক্লিয়ার হয়েছে", "বাউন্স হয়েছে", "বাতিল"].map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label="নোট" full><input value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={save}>💾 সেভ করুন</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

// ---------- অনলাইন স্টোর (অ্যাডমিন) ----------
function OnlineStore({ data, cur, update, toast }) {
  const s = data.settings;
  const [q, setQ] = useState("");
  const online = data.products.filter((p) => p.online !== false);
  const shown = data.products.filter((p) => p.name.includes(q) || p.cat.includes(q));
  const storeUrl = typeof window !== "undefined" ? window.location.origin + "/store" : "/store";
  const copyLink = () => { if (navigator.clipboard) navigator.clipboard.writeText(storeUrl).catch(() => {}); toast("🔗 স্টোরের লিংক কপি হয়েছে"); };
  const shareText = encodeURIComponent("আসসালামু আলাইকুম, " + s.shop + "-এর অনলাইন স্টোর থেকে অর্ডার করুন: " + storeUrl);
  return (
    <div>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="card kpi blue"><div className="t">স্টোরের অবস্থা</div><div className="n">{s.storeEnabled ? "✅ চালু" : "⏸️ বন্ধ"}</div></div>
        <div className="card kpi"><div className="t">অনলাইনে পণ্য</div><div className="n">{bn(online.length)} / {bn(data.products.length)}টি</div></div>
        <div className="card kpi warn"><div className="t">ডেলিভারি চার্জ</div><div className="n">{money(s.deliveryCharge || 0, cur)}</div></div>
        <div className="card kpi"><div className="t">ফ্রি ডেলিভারি</div><div className="n">{money(s.freeDeliveryOver || 0, cur)}+</div></div>
      </div>
      <div className="card" style={{ marginBottom: 14 }}>
        <h3>🛍️ আমার অনলাইন স্টোর</h3>
        <p className="muted">এই লিংকটা কাস্টমারকে পাঠালে তারা লগইন ছাড়াই পণ্য দেখে কার্টে যোগ করে WhatsApp-এ অর্ডার পাঠাতে পারবে। দোকানের হিসাবের তথ্য তারা দেখতে পাবে না, শুধু অনলাইনে রাখা পণ্য দেখাবে।</p>
        <div className="row" style={{ alignItems: "center" }}>
          <input readOnly value={storeUrl} onFocus={(e) => e.target.select()} />
          <button className="btn fix" onClick={copyLink}>🔗 লিংক কপি</button>
          <a className="btn gold fix" style={{ textAlign: "center", textDecoration: "none" }} target="_blank" rel="noreferrer" href={"https://wa.me/?text=" + shareText}>💬 WhatsApp-এ শেয়ার</a>
          <a className="btn light fix" style={{ textAlign: "center", textDecoration: "none" }} target="_blank" rel="noreferrer" href="/store">👀 স্টোর দেখুন</a>
        </div>
        <div className="row" style={{ marginTop: 14, alignItems: "center" }}>
          <button className={"btn " + (s.storeEnabled ? "red" : "")} onClick={() => update((d) => { d.settings.storeEnabled = !d.settings.storeEnabled; }, s.storeEnabled ? "⏸️ স্টোর বন্ধ করা হয়েছে" : "✅ স্টোর চালু হয়েছে")}>
            {s.storeEnabled ? "স্টোর বন্ধ করুন" : "স্টোর চালু করুন"}</button>
          <span className="muted">স্টোরের বিবরণ, ডেলিভারি চার্জ ও WhatsApp নম্বর সেটিংস → অনলাইন স্টোরে বদলাতে পারবেন।</span>
        </div>
      </div>
      <div className="card">
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>📦 কোন পণ্য অনলাইনে থাকবে</h3>
          <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 পণ্য খুঁজুন" />
          <button className="btn light" onClick={() => update((d) => { d.products.forEach((p) => { p.online = true; }); }, "✅ সব পণ্য অনলাইনে দেওয়া হয়েছে")}>সব চালু</button>
          <button className="btn light" onClick={() => update((d) => { d.products.forEach((p) => { p.online = false; }); }, "সব পণ্য অনলাইন থেকে সরানো হয়েছে")}>সব বন্ধ</button></div>
        <div className="tblwrap"><table><thead><tr><th>পণ্য</th><th>শ্রেণি</th><th className="num">দাম</th><th className="num">স্টক</th><th>অনলাইনে</th></tr></thead>
          <tbody>{shown.map((p) => (
            <tr key={p.id}><td><b>{p.name}</b>{p.brand ? <div className="muted">{p.brand}</div> : null}</td><td>{p.cat}</td>
              <td className="num"><b>{money(p.price, cur)}</b>{p.mrp > p.price ? <div className="muted"><s>{money(p.mrp, cur)}</s></div> : null}</td>
              <td className="num">{bn(p.stock)} {p.unit}</td>
              <td><button className={"btn sm " + (p.online !== false ? "" : "light")}
                onClick={() => update((d) => { const x = d.products.find((y) => y.id === p.id); if (x) x.online = x.online === false; }, p.online !== false ? "অনলাইন থেকে সরানো হয়েছে" : "✅ অনলাইনে দেওয়া হয়েছে")}>
                {p.online !== false ? "✅ চালু" : "বন্ধ"}</button></td></tr>
          ))}</tbody></table></div>
        {!shown.length && <div className="empty">কোনো পণ্য নেই</div>}
      </div>
    </div>
  );
}

function Settings({ data, update, toast, reload, dbInfo }) {
  const [s, setS] = useState({ ...data.settings });
  const save = () => {
    if (!s.shop.trim()) { toast("দোকানের নাম দিন"); return; }
    update((d) => {
      d.settings = { ...s, vat: Number(s.vat) || 0, defaultLow: Number(s.defaultLow) || 10, pointsRate: Number(s.pointsRate) || 100,
        invNoStart: Number(s.invNoStart) || 10001, dueDays: Number(s.dueDays) || 0,
        deliveryCharge: Number(s.deliveryCharge) || 0, minOrder: Number(s.minOrder) || 0, freeDeliveryOver: Number(s.freeDeliveryOver) || 0 };
    }, "✅ সব সেটিংস সেভ হয়েছে");
  };
  const reset = async () => {
    if (!confirm("সব তথ্য মুছে ডেমো ডাটা ফিরিয়ে আনবেন?")) return;
    await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ __reset: true }) });
    reload(); toast("ডেমো ডাটা ফিরিয়ে আনা হয়েছে");
  };
  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "smart-bazar-backup-" + today() + ".json";
    a.click();
    toast("⬇️ ব্যাকআপ ডাউনলোড হয়েছে");
  };
  const importBackup = (file) => {
    if (!file) return;
    file.text().then((text) => {
      try {
        const parsed = normalize(JSON.parse(text));
        if (!parsed.settings || !Array.isArray(parsed.products)) throw new Error("bad");
        if (!confirm("ব্যাকআপের তথ্য দিয়ে এখনকার সব তথ্য বদলে ফেলবেন?")) return;
        fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed) })
          .then(() => { reload(); toast("✅ ব্যাকআপ ফিরিয়ে আনা হয়েছে"); });
      } catch { toast("⚠️ এই ফাইলটা ঠিক ব্যাকআপ নয়"); }
    });
  };
  const uploadLogo = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("ছবির ফাইল দিন (PNG/JPG)"); return; }
    const img = new Image();
    img.onload = () => {
      // লোগো ছোট করে সেভ হয়, যাতে ডাটাবেস ভারী না হয়
      const scale = Math.min(1, 400 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      setS((prev) => ({ ...prev, logoImage: canvas.toDataURL("image/png") }));
      toast("🖼️ লোগো বসেছে — নিচে সেভ করুন");
    };
    img.onerror = () => toast("ছবিটা পড়া যায়নি");
    img.src = URL.createObjectURL(file);
  };
  const F = (label, key, props = {}) => (
    <Field label={label} full={props.full}>
      <input value={s[key] ?? ""} onChange={(e) => setS({ ...s, [key]: e.target.value })} {...props.input} />
    </Field>
  );

  const Toggle = ({ label, k, hint }) => (
    <div className="setting-row">
      <div><b>{label}</b>{hint ? <div className="muted">{hint}</div> : null}</div>
      <button type="button" className={"switch" + (s[k] ? " on" : "")} aria-label={label}
        onClick={() => setS({ ...s, [k]: !s[k] })}><span /></button>
    </div>
  );
  return (
    <div>
      <div className="card" style={{ marginBottom: 14 }}>
        <h3>🎨 ব্যাকগ্রাউন্ড থিম বেছে নিন</h3>
        <div className="theme-swatches">
          {THEMES.map(([k, label, bg]) => (
            <button key={k} type="button" className={"theme-swatch" + (s.theme === k ? " on" : "")}
              style={{ background: bg }}
              onClick={() => { setS({ ...s, theme: k }); update((d) => { d.settings.theme = k; }, "🎨 থিম: " + label); }}>
              {label}{s.theme === k ? " ✓" : ""}
            </button>
          ))}
        </div>
        <p className="muted">থিমে চাপ দিলেই সঙ্গে সঙ্গে বদলে যাবে। উপরের বার থেকেও বদলানো যায়।</p>
      </div>
      <div className="grid g2">
        <div className="card"><h3>🏪 দোকানের তথ্য (সব বদলানো যায়)</h3>
          <div className="fgrid">
            {F("দোকানের নাম *", "shop", { full: true })}
            {F("উপশিরোনাম", "tagline")}
            {F("লোগো (ইমোজি — ছবি না থাকলে দেখাবে)", "logo")}
            <Field label="কোম্পানির লোগো ছবি (ইনভয়েসে যাবে)" full>
              <div className="logo-upload">
                <div className="logo-preview">{s.logoImage ? <img src={s.logoImage} alt="লোগো" /> : (s.logo || "🛒")}</div>
                <label className="btn light" style={{ textAlign: "center", margin: 0 }}>
                  🖼️ লোগোর ছবি বেছে নিন
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => uploadLogo(e.target.files[0])} />
                </label>
                {s.logoImage && <button type="button" className="btn red sm" onClick={() => setS({ ...s, logoImage: "" })}>লোগো মুছুন</button>}
              </div>
              <div className="muted">ছবি বেছে নেওয়ার পর নিচের “সব সেভ করুন” চাপুন। লোগো A4 ইনভয়েস, কোটেশন ও পারচেস বিলে দেখাবে।</div>
            </Field>
            {F("মোবাইল", "phone")}
            {F("ইমেইল", "email")}
            {F("ঠিকানা", "address", { full: true })}
            {F("ওয়েবসাইট / Facebook", "website")}
            {F("ট্রেড লাইসেন্স / TIN", "license")}
            {F("TRN নম্বর (Tax Invoice-এ যাবে)", "trn")}
            {F("মুদ্রার চিহ্ন", "currency")}
            {F("ভ্যাট % (POS ও কোটেশনে যোগ হবে)", "vat", { input: { type: "number" } })}
            {F("কাউন্টার নম্বর (POS স্ক্রিনে দেখাবে)", "counterNo", { input: { type: "number" } })}
            {F("ক্যাশিয়ারের নাম (বিলে যাবে)", "cashierName")}
            {F("বারকোডের শুরু (প্রিফিক্স, যেমন 880)", "barcodePrefix")}
            {F("বিলের নিচের লেখা", "footer", { full: true })}
            {F("পেমেন্ট তথ্য (বিকাশ/নগদ/ব্যাংক — বিলে দেখাবে)", "paymentInfo", { full: true })}
            {F("বিলের শর্ত", "terms", { full: true })}
            {F("কোটেশনের শর্ত", "quoteTerms", { full: true })}
          </div>
          <button className="btn" style={{ marginTop: 16, width: "100%", padding: 13 }} onClick={save}>💾 সব সেভ করুন</button>
        </div>
        <div>
          <div className="card"><h3>🛠️ কাজের সেটিংস</h3>
            <div className="fgrid">
              {F("কম স্টক সতর্কতা (নতুন পণ্যে)", "defaultLow", { input: { type: "number" } })}
              {F("কত টাকায় ১ পয়েন্ট", "pointsRate", { input: { type: "number" } })}
              <Field label="পণ্যের শ্রেণি (কমা দিয়ে আলাদা করুন)" full>
                <textarea rows={3} value={s.categories ?? ""} onChange={(e) => setS({ ...s, categories: e.target.value })} /></Field>
              <Field label="একক (কমা দিয়ে আলাদা করুন)" full>
                <textarea rows={2} value={s.units ?? ""} onChange={(e) => setS({ ...s, units: e.target.value })} /></Field>
              <Field label="খরচের শ্রেণি (কমা দিয়ে আলাদা করুন)" full>
                <textarea rows={2} value={s.expCats ?? ""} onChange={(e) => setS({ ...s, expCats: e.target.value })} /></Field>
            </div>
            <button className="btn" style={{ marginTop: 14, width: "100%", padding: 13 }} onClick={save}>💾 সেভ করুন</button>
          </div>

          <div className="card" style={{ marginTop: 14 }}><h3>👥 পার্টি সেটিংস (Party)</h3>
            <Toggle label="TRN নম্বর" k="partyTrn" hint="কাস্টমার/সাপ্লায়ারের TRN রাখা ও ইনভয়েসে দেখানো" />
            <Toggle label="পার্টি গ্রুপিং" k="partyGrouping" hint="খুচরা, পাইকারি, VIP — গ্রুপ অনুযায়ী ভাগ" />
            <Toggle label="শিপিং ঠিকানা" k="partyShipping" hint="বিলের ঠিকানা থেকে আলাদা ডেলিভারির ঠিকানা" />
            <Toggle label="লয়ালটি পয়েন্ট" k="loyaltyPoints" hint="কেনাকাটায় কাস্টমার পয়েন্ট পাবেন" />
            <div className="fgrid" style={{ marginTop: 12 }}>
              <Field label="পার্টি গ্রুপের নাম (কমা দিয়ে)" full>
                <textarea rows={2} value={s.partyGroups ?? ""} onChange={(e) => setS({ ...s, partyGroups: e.target.value })} /></Field>
              <Field label="পার্টির অতিরিক্ত ফিল্ড (কমা দিয়ে — নিজের মতো)" full>
                <textarea rows={2} value={s.partyExtraFields ?? ""} onChange={(e) => setS({ ...s, partyExtraFields: e.target.value })}
                  placeholder="যেমন: জাতীয় পরিচয় নম্বর, জন্মতারিখ, এলাকা" /></Field>
            </div>
            <button className="btn" style={{ marginTop: 12, width: "100%", padding: 12 }} onClick={save}>💾 সেভ করুন</button>
          </div>
          <div className="card" style={{ marginTop: 14 }}><h3>🧾 ইনভয়েস সেটিংস (Invoice Settings)</h3>
            <div className="fgrid">
              <Field label="ইনভয়েসের মুদ্রা (Default Currency)">
                <select value={s.invCurrency || ""} onChange={(e) => setS({ ...s, invCurrency: e.target.value })}>
                  <option value="">দোকানের মুদ্রা ({s.currency || "৳"})</option>
                  <option value="AED">AED (د.إ) — UAE দিরহাম</option>
                  <option value="৳">৳ — বাংলাদেশি টাকা</option>
                  <option value="$">$ — ডলার</option>
                  <option value="SAR">SAR — সৌদি রিয়াল</option>
                  <option value="QAR">QAR — কাতারি রিয়াল</option>
                </select></Field>
              <Field label="পরিশোধের শর্ত (Due Terms)"><input value={s.dueTerms ?? ""} onChange={(e) => setS({ ...s, dueTerms: e.target.value })} placeholder="Due on receipt" /></Field>
              <Field label="কত দিনে পরিশোধ (Due Days)"><input type="number" value={s.dueDays ?? 0} onChange={(e) => setS({ ...s, dueDays: e.target.value })} /></Field>
              <Field label="ইনভয়েস নম্বরের শুরু (Prefix)"><input value={s.invNoPrefix ?? "INV-"} onChange={(e) => setS({ ...s, invNoPrefix: e.target.value })} /></Field>
              <Field label="ইনভয়েস নম্বর শুরু হবে"><input type="number" value={s.invNoStart ?? 10001} onChange={(e) => setS({ ...s, invNoStart: e.target.value })} /></Field>
            </div>
            <Toggle label="Tax Invoice হিসেবে ছাপা" k="taxInvoice" hint="উপরে Tax Invoice লেখা ও VAT কলাম থাকবে" />
            <Toggle label="বাকি দেখানো (Show Balance Due)" k="showBalanceDue" />
            <Toggle label="‘PAID’ স্ট্যাম্প দেখানো" k="showPaidStamp" hint="পুরো পরিশোধ হলে ইনভয়েসে PAID ছাপ" />
            <Toggle label="মোট পরিমাণ দেখানো (Total Quantity)" k="showTotalQty" />
            <Toggle label="পরিমাণ ও একক আলাদা কলামে" k="qtyUnitSeparate" />
            <Toggle label="ইনভয়েস নম্বর অটো বাড়বে" k="invNoAuto" hint="শেষ নম্বরের পরের নম্বর নিজে নিজে আসবে" />
            <button className="btn" style={{ marginTop: 12, width: "100%", padding: 12 }} onClick={save}>💾 সেভ করুন</button>
          </div>
          <div className="card" style={{ marginTop: 14 }}><h3>📦 আইটেম সেটিংস (নিজের মতো ফিল্ড)</h3>
            <div className="fgrid">
              <Field label="আইটেমের অতিরিক্ত ফিল্ড (কমা দিয়ে — নিজের মতো)" full>
                <textarea rows={2} value={s.itemExtraFields ?? ""} onChange={(e) => setS({ ...s, itemExtraFields: e.target.value })}
                  placeholder="যেমন: রং, সাইজ, ওয়ারেন্টি, সরবরাহকারীর কোড" /></Field>
            </div>
            <p className="muted">এখানে ফিল্ডের নাম লিখলে প্রতিটি আইটেম যোগ/সম্পাদনার সময় সেই ঘরগুলো আসবে। POS-এ “নিজের মতো করে নতুন আইটেম” দিয়েও যেকোনো আইটেম তখনই যোগ করা যায়।</p>
            <button className="btn" style={{ marginTop: 8, width: "100%", padding: 12 }} onClick={save}>💾 সেভ করুন</button>
          </div>
          <div className="card" style={{ marginTop: 14 }}><h3>🛍️ অনলাইন স্টোর সেটিংস</h3>
            <Toggle label="অনলাইন স্টোর চালু" k="storeEnabled" />
            <div className="fgrid" style={{ marginTop: 12 }}>
              <Field label="স্টোরের বিবরণ" full><textarea rows={2} value={s.storeDesc ?? ""} onChange={(e) => setS({ ...s, storeDesc: e.target.value })} /></Field>
              <Field label="অর্ডারের WhatsApp নম্বর"><input value={s.storeWhatsapp ?? ""} onChange={(e) => setS({ ...s, storeWhatsapp: e.target.value })} placeholder="ফাঁকা রাখলে দোকানের মোবাইল" /></Field>
              <Field label="ডেলিভারি চার্জ"><input type="number" value={s.deliveryCharge ?? 0} onChange={(e) => setS({ ...s, deliveryCharge: e.target.value })} /></Field>
              <Field label="সর্বনিম্ন অর্ডার"><input type="number" value={s.minOrder ?? 0} onChange={(e) => setS({ ...s, minOrder: e.target.value })} /></Field>
              <Field label="কত টাকার উপরে ফ্রি ডেলিভারি"><input type="number" value={s.freeDeliveryOver ?? 0} onChange={(e) => setS({ ...s, freeDeliveryOver: e.target.value })} /></Field>
            </div>
            <button className="btn" style={{ marginTop: 12, width: "100%", padding: 12 }} onClick={save}>💾 সেভ করুন</button>
          </div>
          <div className="card" style={{ marginTop: 14 }}><h3>💾 ব্যাকআপ ও তথ্য</h3>
            <div className="total-line"><span>পণ্য</span><b>{bn(data.products.length)}টি</b></div>
            <div className="total-line"><span>বিক্রির বিল</span><b>{bn(data.sales.length)}টি</b></div>
            <div className="total-line"><span>পারচেস</span><b>{bn(data.purchases.length)}টি</b></div>
            <div className="total-line"><span>কোটেশন</span><b>{bn((data.quotations || []).length)}টি</b></div>
            <div className="total-line"><span>কাস্টমার / সাপ্লায়ার</span><b>{bn(data.customers.length)} / {bn(data.suppliers.length)} জন</b></div>
            {dbInfo && dbInfo.permanent
              ? <p className="muted">✅ <b>স্থায়ী ডাটাবেস চালু আছে (PostgreSQL/Neon)</b> — সার্ভার ঘুমালেও বা রিস্টার্ট হলেও তথ্য রিসেট হবে না। তবু মাঝে মাঝে ব্যাকআপ ডাউনলোড করে রাখুন।</p>
              : <p className="muted">⚠️ <b>এখনো স্থায়ী ডাটাবেস চালু হয়নি</b>{dbInfo && dbInfo.urlInvalid ? " — DATABASE_URL বসানো হয়েছে কিন্তু বোঝা যায়নি, Neon-এর পুরো postgresql:// লিংকটা বসান।" : " — Render-এ DATABASE_URL বসালে তথ্য স্থায়ী হবে।"} এখন তথ্য অস্থায়ী, রিসেট হতে পারে — আসল হিসাব তোলার আগে স্থায়ী করুন ও ব্যাকআপ রাখুন।</p>}
            <p className="muted">ডেমো লগইন: admin@smartbazar / Admin@123 — আসল ব্যবহারে সার্ভারে ADMIN_PASSWORD বদলে নিন।</p>
            <div className="row">
              <button className="btn" onClick={exportBackup}>⬇️ ব্যাকআপ ডাউনলোড</button>
              <label className="btn light" style={{ textAlign: "center", margin: 0 }}>
                ⬆️ ব্যাকআপ ফিরিয়ে আনুন
                <input type="file" accept=".json,application/json" style={{ display: "none" }}
                  onChange={(e) => importBackup(e.target.files[0])} />
              </label>
            </div>
            <button className="btn red" style={{ marginTop: 12 }} onClick={reset}>♻️ ডেমো ডাটা রিসেট</button>
          </div>
        </div>
      </div>
    </div>
  );
}
