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
// পুরনো ডাটায় নতুন ফিচারের ঘর না থাকলে ডিফল্ট বসে যায়
function normalize(d) {
  if (!d || typeof d !== "object") return d;
  d.settings = {
    shop: "স্মার্ট বাজার", tagline: "সুপার মার্কেট", address: "", phone: "", email: "", website: "",
    license: "", currency: "৳", vat: 0, footer: "ধন্যবাদ! আবার আসবেন।", theme: "green", logo: "🛒", logoImage: "",
    paymentInfo: "", terms: "", quoteTerms: "", defaultLow: 10, pointsRate: 100,
    categories: CATS.join(", "), units: "পিস, কেজি, গ্রাম, লিটার, প্যাকেট, বোতল, ডজন, বক্স, জার",
    expCats: EXP_CATS.join(", "), ...(d.settings || {}),
  };
  ["products", "suppliers", "customers", "employees", "sales", "purchases", "expenses",
    "salaryPayments", "payments", "quotations", "accounts", "cashEntries", "returns", "stockMoves",
  ].forEach((k) => { if (!Array.isArray(d[k])) d[k] = []; });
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
  const tabs = [
    ["dash", "📊 ড্যাশবোর্ড"], ["pos", "🧾 POS বিক্রি"], ["quote", "📝 কোটেশন"],
    ["products", "📦 পণ্য ও স্টক"], ["purchase", "🚚 পারচেস ও সাপ্লায়ার"],
    ["customers", "👥 কাস্টমার বাকি"], ["cash", "💰 ক্যাশ ও ব্যাংক"],
    ["returns", "↩️ ফেরত"], ["staff", "🧑‍💼 কর্মচারী ও বেতন"], ["expenses", "💸 খরচ"],
    ["reports", "📈 লাভ-ক্ষতি রিপোর্ট"], ["alerts", "⚠️ মেয়াদ ও স্টক সতর্কতা"],
    ["settings", "⚙️ সেটিংস ও থিম"],
  ];
  const alertCount = data.products.filter((p) => p.stock <= (p.low ?? 10) || daysTo(p.expiry) <= 30).length;

  return (
    <div className={"app theme-" + (data.settings.theme || "green")}>
      <header className="top">
        <div className="logo">{data.settings.logoImage ? <img src={data.settings.logoImage} alt="লোগো" /> : (data.settings.logo || "🛒")}</div>
        <div>
          <h1>{data.settings.shop}</h1>
          <div className="sub">{data.settings.tagline} · {data.settings.address} · {bn(data.settings.phone)}</div>
        </div>
        <div className="sp" />
        <select aria-label="থিম বদলান" value={data.settings.theme || "green"} style={{ width: 150, flex: "none" }}
          onChange={(e) => update((d) => { d.settings.theme = e.target.value; }, "🎨 থিম বদলে গেছে")}>
          {THEMES.map(([k, label]) => <option key={k} value={k}>{label} থিম</option>)}
        </select>
        <button className="btn gold" onClick={() => setTab("pos")}>🧾 নতুন বিক্রি</button>
        <button className="btn ghost" onClick={async () => { await fetch("/api/login", { method: "DELETE" }); setAuthed(false); setData(null); }}>লগআউট</button>
      </header>
      <nav className="tabs">
        {tabs.map(([k, label]) => (
          <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>
            {label}{k === "alerts" && alertCount > 0 ? ` (${bn(alertCount)})` : ""}
          </button>
        ))}
      </nav>
      <main className="wrap">
        {tab === "dash" && <Dashboard data={data} cur={cur} go={setTab} />}
        {tab === "pos" && <POS data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "quote" && <Quotations data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "products" && <Products data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "purchase" && <Purchase data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "customers" && <Customers data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "cash" && <CashBook data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "returns" && <Returns data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "staff" && <Staff data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "expenses" && <Expenses data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "reports" && <Reports data={data} cur={cur} />}
        {tab === "alerts" && <Alerts data={data} cur={cur} go={setTab} />}
        {tab === "settings" && <Settings data={data} update={update} toast={showToast} reload={load} dbInfo={dbInfo} />}
      </main>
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
        <button onClick={() => go("products")}><span>📦</span>স্টক দেখুন</button>
        <button onClick={() => go("cash")}><span>💰</span>ক্যাশ হিসাব</button>
        <button onClick={() => go("reports")}><span>📈</span>লাভ-লস</button>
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
  const [cart, setCart] = useState([]); // {pid, qty}
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [pay, setPay] = useState("নগদ");
  const [payType, setPayType] = useState("ক্যাশ"); // ক্যাশ = পুরো টাকা এখনই, ক্রেডিট = বাকি থাকবে
  const [paid, setPaid] = useState("");
  const [invDate, setInvDate] = useState(today());
  const [guest, setGuest] = useState({ name: "", phone: "", address: "" });
  const [invoice, setInvoice] = useState(null);
  const [showSug, setShowSug] = useState(false);
  const [hi, setHi] = useState(0);
  const scanRef = useRef(null);

  const cats = ["সব", ...new Set(data.products.map((p) => p.cat))];
  const list = data.products.filter((p) =>
    (cat === "সব" || p.cat === cat) &&
    (p.name.includes(q) || p.barcode.includes(q)));
  // টাইপ করলেই অটো আইটেম সাজেশন: নাম, বারকোড বা শ্রেণি মিললেই আসে
  const ql = q.trim().toLowerCase();
  const suggestions = ql
    ? data.products.filter((p) => p.name.toLowerCase().includes(ql) || p.barcode.includes(ql) || (p.cat || "").toLowerCase().includes(ql)).slice(0, 8)
    : [];
  const selCustomer = data.customers.find((c) => c.id === customerId);
  const prevDue = selCustomer ? (selCustomer.due || 0) : 0;
  const lines = cart.map((c) => ({ ...c, p: data.products.find((p) => p.id === c.pid) }))
    .filter((l) => l.p).map((l) => ({ ...l, price: l.price ?? l.p.price }));
  const subtotal = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const discountNum = Math.min(Math.max(0, Number(discount) || 0), subtotal);
  const vatAmt = Math.round((subtotal - discountNum) * (data.settings.vat || 0) / 100);
  const total = Math.max(0, subtotal - discountNum + vatAmt);
  // ক্যাশ: পুরো টাকা জমা, বাকি ০। ক্রেডিট: যত জমা দিলেন বাদে বাকিটা কাস্টমারের খাতায়
  const paidNum = payType === "ক্যাশ" ? total : Math.min(Math.max(0, Number(paid) || 0), total);
  const due = Math.max(0, total - paidNum);
  const change = payType === "ক্যাশ" && paid !== "" ? Math.max(0, (Number(paid) || 0) - total) : 0;

  const add = (p) => {
    if (p.stock <= 0) { toast("⚠️ স্টক শেষ: " + p.name); return; }
    setCart((c) => {
      const ex = c.find((x) => x.pid === p.id);
      if (ex) return c.map((x) => x.pid === p.id ? { ...x, qty: Math.min(x.qty + 1, p.stock) } : x);
      return [...c, { pid: p.id, qty: 1, price: p.price }];
    });
  };
  const pickSuggestion = (p) => { add(p); setQ(""); setShowSug(false); setHi(0); toast("যোগ হয়েছে: " + p.name); if (scanRef.current) scanRef.current.focus(); };
  const scan = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setShowSug(true); setHi((h) => Math.min(h + 1, suggestions.length - 1)); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); return; }
    if (e.key === "Escape") { setShowSug(false); return; }
    if (e.key !== "Enter") return;
    e.preventDefault();
    const code = q.trim();
    const exact = data.products.find((x) => x.barcode === code);
    const p = exact || suggestions[hi] || suggestions[0];
    if (p) pickSuggestion(p);
    else toast("⚠️ এই নাম/বারকোডের পণ্য পাওয়া যায়নি");
  };
  const scanCamera = async () => {
    try {
      if (!("BarcodeDetector" in window)) { toast("এই ফোনে ক্যামেরা স্ক্যান চলবে না — বারকোড স্ক্যানার বা হাতে লিখুন"); return; }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const video = document.createElement("video"); video.srcObject = stream; await video.play();
      toast("ক্যামেরা চালু — বারকোডের দিকে ধরুন");
      const det = new window.BarcodeDetector();
      const started = Date.now();
      const tick = async () => {
        const codes = await det.detect(video).catch(() => []);
        if (codes.length) {
          stream.getTracks().forEach((t) => t.stop());
          const p = data.products.find((x) => x.barcode === codes[0].rawValue);
          if (p) { add(p); toast("যোগ হয়েছে: " + p.name); } else toast("⚠️ পণ্য পাওয়া যায়নি: " + codes[0].rawValue);
          return;
        }
        if (Date.now() - started < 20000) requestAnimationFrame(tick);
        else { stream.getTracks().forEach((t) => t.stop()); toast("স্ক্যান হয়নি, আবার চেষ্টা করুন"); }
      };
      tick();
    } catch { toast("ক্যামেরা খোলা যায়নি"); }
  };

  const checkout = () => {
    if (!lines.length) { toast("আগে পণ্য যোগ করুন"); return; }
    if (payType === "ক্রেডিট" && !customerId) { toast("⚠️ ক্রেডিট (বাকি) দিতে আগে কাস্টমার বেছে নিন"); return; }
    const cust = data.customers.find((c) => c.id === customerId);
    const inv = {
      id: uid("inv"), no: "INV-" + (10000 + data.sales.length + 1), date: invDate || today(),
      customerId, customer: cust ? cust.name : (guest.name.trim() || "সাধারণ ক্রেতা"),
      customerPhone: cust ? cust.phone : guest.phone, customerAddress: cust ? cust.address : guest.address,
      items: lines.map((l) => ({ pid: l.p.id, name: l.p.name, qty: l.qty, unit: l.p.unit, price: l.price, cost: l.p.cost })),
      subtotal, discount: discountNum, vat: vatAmt, total, paid: paidNum, due,
      prevDue: cust ? (cust.due || 0) : 0,
      totalDueAfter: cust ? (cust.due || 0) + due : due,
      payType, pay: payType === "ক্রেডিট" && paidNum === 0 ? "বাকি" : pay,
    };
    update((d) => {
      lines.forEach((l) => { const p = d.products.find((x) => x.id === l.p.id); if (p) p.stock = Math.max(0, p.stock - l.qty); logStock(d, l.p.id, l.p.name, -l.qty, "বিক্রি", inv.no); });
      if (cust && due > 0) { const c = d.customers.find((x) => x.id === cust.id); if (c) c.due += due; }
      if (cust) { const c = d.customers.find((x) => x.id === cust.id); const rate = Number(d.settings.pointsRate) || 100; if (c && rate > 0) c.points = (c.points || 0) + Math.floor(total / rate); }
      d.sales.unshift(inv);
    }, "✅ বিক্রি সম্পন্ন — " + money(total, cur));
    setInvoice(inv);
    setCart([]); setDiscount(0); setPaid(""); setCustomerId(""); setPayType("ক্যাশ"); setGuest({ name: "", phone: "", address: "" }); setInvDate(today());
  };

  return (
    <div className="pos">
      <div className="card">
        <h3>🧾 POS — পণ্য বেছে নিন</h3>
        <div className="toolbar">
          <div className="grow sug-wrap">
            <input ref={scanRef} value={q} autoFocus
              onChange={(e) => { setQ(e.target.value); setShowSug(true); setHi(0); }}
              onFocus={() => q.trim() && setShowSug(true)}
              onBlur={() => setTimeout(() => setShowSug(false), 180)}
              onKeyDown={scan}
              placeholder="🔍 আইটেমের নাম লিখুন — লিস্ট অটো আসবে, বা বারকোড স্ক্যান করুন" />
            {showSug && q.trim() && (
              <div className="sug-list">
                {suggestions.map((p, i) => (
                  <button key={p.id} type="button" className={"sug-item" + (i === hi ? " on" : "")}
                    onMouseDown={(e) => { e.preventDefault(); pickSuggestion(p); }}
                    onMouseEnter={() => setHi(i)}>
                    <span className="sug-name">{p.name}<small>{p.cat} · বারকোড {bn(p.barcode)}</small></span>
                    <span className="sug-meta"><b>{money(p.price, cur)}</b><small className={p.stock <= (p.low ?? 10) ? "sug-low" : ""}>স্টক {bn(p.stock)} {p.unit}{p.stock <= 0 ? " — শেষ" : ""}</small></span>
                  </button>
                ))}
                {!suggestions.length && <div className="sug-empty">কোনো আইটেম মেলেনি — নাম বা বারকোড ঠিক করে লিখুন</div>}
              </div>
            )}
          </div>
          <button className="btn light" onClick={scanCamera}>📷 ক্যামেরা স্ক্যান</button>
        </div>
        <div className="tabs" style={{ padding: "0 0 12px" }}>
          {cats.map((c) => <button key={c} className={"tab" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="prod-grid">
          {list.map((p) => (
            <button key={p.id} className="prod" onClick={() => add(p)}>
              <div className="pn">{p.name}</div>
              <div className="pp">{money(p.price, cur)}</div>
              <div className="ps">স্টক: {bn(p.stock)} {p.unit}{p.stock <= (p.low ?? 10) ? " ⚠️" : ""}</div>
            </button>
          ))}
          {!list.length && <div className="empty">কোনো পণ্য পাওয়া যায়নি</div>}
        </div>
      </div>
      <div className="card">
        <h3>🛒 কার্ট ({bn(lines.length)}টি পণ্য)</h3>
        {!lines.length && <div className="empty">বাঁ দিক থেকে পণ্যে চাপ দিন</div>}
        {lines.map((l) => (
          <div key={l.pid} style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 0", borderTop: "1px solid #edf3ed" }}>
            <div style={{ flex: 1 }}><b style={{ fontSize: 14.5 }}>{l.p.name}</b>
              <div className="muted" style={{ display: "flex", alignItems: "center", gap: 5 }}>দাম {cur}
                <input type="number" min="0" value={l.price} style={{ width: 84, padding: "3px 7px" }}
                  onChange={(e) => setCart(cart.map((x) => x.pid === l.pid ? { ...x, price: Number(e.target.value) || 0 } : x))} />
                × {bn(l.qty)} {l.p.unit}</div></div>
            <span className="qty">
              <button onClick={() => setCart(cart.map((x) => x.pid === l.pid ? { ...x, qty: x.qty - 1 } : x).filter((x) => x.qty > 0))}>−</button>
              <input value={bn(l.qty)} onChange={(e) => { const v = parseInt(e.target.value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d))) || 0; setCart(cart.map((x) => x.pid === l.pid ? { ...x, qty: Math.min(v, l.p.stock) } : x).filter((x) => x.qty > 0)); }} />
              <button onClick={() => add(l.p)}>+</button>
            </span>
            <b style={{ width: 82, textAlign: "right" }}>{money(l.qty * l.price, cur)}</b>
            <button className="icon-btn" title="আইটেম বাদ দিন" onClick={() => setCart(cart.filter((x) => x.pid !== l.pid))}>🗑️</button>
          </div>
        ))}
        <button className="btn light" style={{ width: "100%", marginTop: 12 }}
          onClick={() => { if (scanRef.current) { scanRef.current.focus(); scanRef.current.scrollIntoView({ behavior: "smooth", block: "center" }); } }}>
          ➕ একটার পর একটা আইটেম যোগ করুন</button>
        <div className="row" style={{ marginTop: 12 }}>
          <div><label>ইনভয়েসের তারিখ</label><input type="date" value={invDate} onChange={(e) => setInvDate(e.target.value)} /></div>
        </div>
        <div style={{ marginTop: 12 }}>
          <label>কাস্টমার (ক্রেডিট/বাকির জন্য জরুরি)</label>
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">সাধারণ ক্রেতা</option>
            {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name} — আগের বাকি {money(c.due, cur)}</option>)}
          </select>
          {selCustomer && (
            <div className="prev-due">
              <span>আগের বাকি: <b>{money(prevDue, cur)}</b></span>
              <span>এই বিলে বাকি: <b>{money(due, cur)}</b></span>
              <span>সব মিলিয়ে মোট বাকি: <b>{money(prevDue + due, cur)}</b></span>
            </div>
          )}
          {!customerId && (
            <div className="fgrid" style={{ marginTop: 10 }}>
              <Field label="কাস্টমারের নাম (ইনভয়েসে যাবে)"><input value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} placeholder="সাধারণ ক্রেতা" /></Field>
              <Field label="মোবাইল"><input value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} /></Field>
              <Field label="ঠিকানা" full><input value={guest.address} onChange={(e) => setGuest({ ...guest, address: e.target.value })} /></Field>
            </div>
          )}
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <div><label>ডিসকাউন্ট ({cur})</label><input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
          <div><label>পেমেন্ট মাধ্যম</label>
            <select value={pay} onChange={(e) => setPay(e.target.value)}>
              {["নগদ", "বিকাশ", "নগদ (মোবাইল)", "রকেট", "কার্ড", "ব্যাংক"].map((x) => <option key={x}>{x}</option>)}
            </select></div>
          <div><label>{payType === "ক্যাশ" ? "ক্রেতা দিলেন (" + cur + ") — ফেরত হিসাবের জন্য" : "এখন জমা দিলেন (" + cur + ")"}</label>
            <input type="number" min="0" value={paid} placeholder={String(total)} onChange={(e) => setPaid(e.target.value)} /></div>
        </div>
        <label style={{ marginTop: 12 }}>পেমেন্টের ধরন</label>
        <div className="pay-toggle">
          <button type="button" className={payType === "ক্যাশ" ? "on cash" : ""} onClick={() => { setPayType("ক্যাশ"); setPaid(""); }}>💵 ক্যাশ পেমেন্ট<br /><small>পুরো টাকা এখনই, বাকি থাকবে না</small></button>
          <button type="button" className={payType === "ক্রেডিট" ? "on credit" : ""} onClick={() => { setPayType("ক্রেডিট"); setPaid(""); }}>📒 ক্রেডিট (বাকি)<br /><small>বাকি টাকা কাস্টমারের খাতায় যাবে</small></button>
        </div>
        <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal, cur)}</span></div>
        <div className="total-line"><span>ডিসকাউন্ট</span><span>−{money(discountNum, cur)}</span></div>
        {vatAmt > 0 && <div className="total-line"><span>ভ্যাট ({bn(data.settings.vat)}%)</span><span>{money(vatAmt, cur)}</span></div>}
        <div className="total-line grand"><span>মোট</span><span>{money(total, cur)}</span></div>
        {selCustomer && prevDue > 0 && <div className="total-line" style={{ color: "#92400e" }}><span>কাস্টমারের আগের বাকি</span><span>{money(prevDue, cur)}</span></div>}
        {selCustomer && (prevDue > 0 || due > 0) && <div className="total-line" style={{ color: "#b91c1c", fontWeight: 800 }}><span>সব মিলিয়ে মোট বাকি হবে</span><span>{money(prevDue + due, cur)}</span></div>}
        <div className="total-line"><span>পেমেন্ট</span><b>{payType === "ক্রেডিট" ? "📒 ক্রেডিট" : "💵 ক্যাশ"} · {pay}</b></div>
        <div className="total-line"><span>জমা</span><span>{money(paidNum, cur)}</span></div>
        <div className="total-line" style={{ fontWeight: 800, color: due > 0 ? "#b91c1c" : "#0b6e3f" }}><span>এই বিলে বাকি</span><span>{money(due, cur)}</span></div>
        {change > 0 && <div className="total-line" style={{ color: "#0b6e3f", fontWeight: 700 }}><span>ফেরত দিতে হবে</span><span>{money(change, cur)}</span></div>}
        <button className="btn" style={{ width: "100%", padding: 15, fontSize: 18, marginTop: 12 }} onClick={checkout} disabled={!lines.length}>✅ বিক্রি সম্পন্ন করুন</button>
      </div>
      {invoice && <InvoiceModal inv={invoice} data={data} cur={cur} onClose={() => setInvoice(null)} />}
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
  const cust = data.customers.find((c) => c.id === inv.customerId);
  const subtotal = inv.subtotal ?? inv.items.reduce((a, i) => a + i.qty * i.price, 0);
  // নতুন বিলে আগের বাকি বিলের সঙ্গেই সেভ থাকে; পুরনো বিলে কাস্টমারের বর্তমান বাকি দেখানো হয়
  const prevDue = inv.prevDue ?? (cust ? Math.max(0, (cust.due || 0) - (inv.due || 0)) : 0);
  const totalDueAfter = inv.totalDueAfter ?? prevDue + (inv.due || 0);
  const unitOf = (i) => i.unit || data.products.find((x) => x.id === i.pid)?.unit || "পিস";
  const body = (
    <div className="invoice a4">
      <CompanyHead s={s} title="ইনভয়েস" titleEn="INVOICE" />
      <div className="inv-meta">
        <div className="inv-cust">
          <div className="inv-label">ক্রেতা / কাস্টমার</div>
          <div className="inv-cust-name">{inv.customer}</div>
          {(inv.customerPhone || cust?.phone) && <div>মোবাইল: {bn(inv.customerPhone || cust.phone)}</div>}
          {(inv.customerAddress || cust?.address) && <div>ঠিকানা: {inv.customerAddress || cust.address}</div>}
        </div>
        <div className="inv-no">
          <div><span>বিল নং:</span> <b>{bn(inv.no)}</b></div>
          <div><span>তারিখ:</span> <b>{bn(inv.date)}</b></div>
          <div><span>পেমেন্ট:</span> <b>{payTypeOf(inv) === "ক্রেডিট" ? "📒 ক্রেডিট (বাকি)" : "💵 ক্যাশ"}</b></div>
          <div><span>মাধ্যম:</span> <b>{inv.pay}</b></div>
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
          {inv.items.map((i, k) => (
            <tr key={k}>
              <td>{bn(k + 1)}</td><td><b>{i.name}</b></td>
              <td className="num">{bn(i.qty)} {unitOf(i)}</td>
              <td className="num">{money(i.price, cur)}</td>
              <td className="num"><b>{money(i.qty * i.price, cur)}</b></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="inv-bottom">
        <div className="inv-words">
          <div className="inv-label">কথায় (সর্বমোট)</div>
          <div>{bnWords(inv.total)} টাকা মাত্র</div>
          <div className="inv-barcode"><Barcode code={inv.no.replace(/\D/g, "")} h={36} /></div>
        </div>
        <div className="inv-totals">
          <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal, cur)}</span></div>
          <div className="total-line"><span>ডিসকাউন্ট</span><span>−{money(inv.discount || 0, cur)}</span></div>
          {inv.vat > 0 && <div className="total-line"><span>ভ্যাট</span><span>{money(inv.vat, cur)}</span></div>}
          <div className="total-line grand"><span>সর্বমোট</span><span>{money(inv.total, cur)}</span></div>
          <div className="total-line"><span>পেমেন্টের ধরন</span><b>{payTypeOf(inv) === "ক্রেডিট" ? "📒 ক্রেডিট (বাকি)" : "💵 ক্যাশ পেমেন্ট"}</b></div>
          <div className="total-line"><span>জমা দিলেন ({inv.pay})</span><span>{money(inv.paid, cur)}</span></div>
          <div className="total-line"><span>এই বিলে বাকি</span><span>{money(inv.due || 0, cur)}</span></div>
          <div className="total-line inv-prev"><span>আগের বাকি</span><span>{money(prevDue, cur)}</span></div>
          <div className="total-line inv-due-total"><span>সব মিলিয়ে মোট বাকি</span><span>{money(totalDueAfter, cur)}</span></div>
        </div>
      </div>
      {(s.paymentInfo || s.terms) && (
        <div style={{ padding: "8px 24px 0", fontSize: 13.5, color: "#3c5a45" }}>
          {s.paymentInfo && <div><b>পেমেন্ট:</b> {bn(s.paymentInfo)}</div>}
          {s.terms && <div><b>শর্ত:</b> {s.terms}</div>}
        </div>
      )}
      <div className="inv-sign">
        <div><div className="inv-sign-line" />ক্রেতার স্বাক্ষর</div>
        <div><div className="inv-sign-line" />বিক্রেতার স্বাক্ষর</div>
      </div>
      <div className="inv-footer">{s.footer}</div>
    </div>
  );
  return (
    <Modal title="🧾 A4 ইনভয়েস" onClose={onClose} wide>
      <div className="inv-scroll">{body}</div>
      <div id="print-area">{body}</div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" onClick={() => window.print()}>🖨️ A4 প্রিন্ট করুন</button>
        <button className="btn light" onClick={onClose}>বন্ধ করুন</button>
      </div>
      <p className="muted" style={{ marginBottom: 0 }}>প্রিন্টের সময় কাগজের সাইজ <b>A4</b> বেছে নিন।</p>
    </Modal>
  );
}

function SalesHistory({ data, cur, update, toast }) {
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
      <h3>🧾 বিক্রির ইতিহাস</h3>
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
  const [adjust, setAdjust] = useState(null);
  const settingCats = splitList(data.settings.categories, CATS);
  const settingUnits = splitList(data.settings.units, ["পিস", "কেজি", "লিটার", "প্যাকেট"]);
  const cats = ["সব", ...new Set([...settingCats, ...data.products.map((p) => p.cat)])];
  const list = data.products.filter((p) => (cat === "সব" || p.cat === cat) && (p.name.includes(q) || p.barcode.includes(q)));
  const blank = { id: "", name: "", cat: settingCats[0] || "মুদি", barcode: "880" + Math.floor(100000000 + Math.random() * 900000000), cost: "", price: "", stock: "", unit: settingUnits[0] || "পিস", expiry: "", low: Number(data.settings.defaultLow) || 10 };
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
    const p = { ...edit, cost: Number(edit.cost) || 0, price: Number(edit.price) || 0, stock: Number(edit.stock) || 0, low: Number(edit.low) || 10, expiry: edit.expiry || "2099-12-31" };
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
        <button className="btn" onClick={() => setEdit(blank)}>➕ নতুন পণ্য</button>
      </div>
      <div className="tblwrap"><table>
        <thead><tr><th>পণ্য</th><th>শ্রেণি</th><th>বারকোড</th><th className="num">কেনা দাম</th><th className="num">বিক্রি দাম</th><th className="num">লাভ</th><th className="num">স্টক</th><th>মেয়াদ</th><th></th></tr></thead>
        <tbody>{list.map((p) => {
          const dl = daysTo(p.expiry);
          return (
            <tr key={p.id}>
              <td><b>{p.name}</b></td><td><span className="badge b-gray">{p.cat}</span></td>
              <td><Barcode code={p.barcode} h={26} /></td>
              <td className="num">{money(p.cost, cur)}</td><td className="num"><b>{money(p.price, cur)}</b></td>
              <td className="num">{money(p.price - p.cost, cur)}</td>
              <td className="num">{p.stock <= (p.low ?? 10) ? <span className="badge b-amber">{bn(p.stock)} {p.unit} ⚠️</span> : <span className="badge b-green">{bn(p.stock)} {p.unit}</span>}</td>
              <td>{dl < 0 ? <span className="badge b-red">মেয়াদ শেষ</span> : dl <= 30 ? <span className="badge b-amber">{bn(dl)} দিন</span> : bn(p.expiry)}</td>
              <td style={{ whiteSpace: "nowrap" }}>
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
            <Field label="বারকোড নম্বর"><input value={edit.barcode} onChange={(e) => setEdit({ ...edit, barcode: e.target.value })} /></Field>
            <Field label={"কেনা দাম (" + cur + ")"}><input type="number" value={edit.cost} onChange={(e) => setEdit({ ...edit, cost: e.target.value })} /></Field>
            <Field label={"বিক্রি দাম (" + cur + ")"}><input type="number" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></Field>
            <Field label="স্টক পরিমাণ"><input type="number" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: e.target.value })} /></Field>
            <Field label="একক"><select value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })}>{[...new Set([...settingUnits, edit.unit])].map((u) => <option key={u}>{u}</option>)}</select></Field>
            <Field label="মেয়াদ শেষের তারিখ"><input type="date" value={edit.expiry} onChange={(e) => setEdit({ ...edit, expiry: e.target.value })} /></Field>
            <Field label="কম স্টক সতর্কতা (এর নিচে গেলে)"><input type="number" value={edit.low} onChange={(e) => setEdit({ ...edit, low: e.target.value })} /></Field>
          </div>
          <div style={{ textAlign: "center", margin: "14px 0" }}><Barcode code={edit.barcode} /></div>
          <div className="row"><button className="btn" onClick={save}>💾 সেভ করুন</button><button className="btn light" onClick={() => setEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
      {labels && (
        <Modal title="🏷️ বারকোড লেবেল" onClose={() => setLabels(null)} wide>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))", gap: 12 }}>
            {[...Array(12)].map((_, i) => (
              <div key={i} style={{ border: "1.5px dashed #9db8a4", borderRadius: 10, padding: 10, textAlign: "center" }}>
                <b style={{ fontSize: 13.5 }}>{labels.name}</b>
                <div style={{ color: "#0b6e3f", fontWeight: 800 }}>{money(labels.price, cur)}</div>
                <Barcode code={labels.barcode} h={38} />
              </div>
            ))}
          </div>
          <div id="print-area"><b>{labels.name}</b> — {money(labels.price, cur)}<br /><Barcode code={labels.barcode} /></div>
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn" onClick={() => window.print()}>🖨️ লেবেল প্রিন্ট</button>
            <button className="btn light" onClick={() => setLabels(null)}>বন্ধ করুন</button>
          </div>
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

function Purchase({ data, cur, update, toast }) {
  const [supEdit, setSupEdit] = useState(null);
  const [buy, setBuy] = useState(null); // {supplierId, date, items:[{pid,qty,cost}], paid, note}
  const [payTo, setPayTo] = useState(null);
  const [filterSup, setFilterSup] = useState("all");
  const [query, setQuery] = useState("");
  const [detailSup, setDetailSup] = useState(null);
  const [viewPur, setViewPur] = useState(null);
  const blankSup = { id: "", name: "", phone: "", address: "", due: 0 };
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
                  <td><b>{s.name}</b><div className="muted">{bn(s.phone)}{s.address ? " · " + s.address : ""}</div></td>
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
  const blank = { id: "", name: "", phone: "", address: "", due: 0, points: 0 };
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
            <tr key={c.id}><td><b>{c.name}</b></td><td>{bn(c.phone)}</td><td>{c.address}</td>
              <td className="num"><span className="badge b-blue">⭐ {bn(c.points || 0)}</span></td>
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
  const inRange = (date) => {
    if (range === "today") return date === today();
    if (range === "month") return date.startsWith(today().slice(0, 7));
    if (range === "week") { const d = new Date(); d.setDate(d.getDate() - 6); return date >= d.toISOString().slice(0, 10); }
    return true;
  };
  const sales = data.sales.filter((s) => inRange(s.date));
  const revenue = sales.reduce((a, s) => a + s.total, 0);
  const cogs = sales.reduce((a, s) => a + s.items.reduce((x, i) => x + i.cost * i.qty, 0), 0);
  const discount = sales.reduce((a, s) => a + (s.discount || 0), 0);
  const gross = revenue - cogs;
  const exp = data.expenses.filter((x) => inRange(x.date)).reduce((a, x) => a + x.amount, 0);
  const sal = data.salaryPayments.filter((x) => inRange(x.date)).reduce((a, x) => a + x.amount, 0);
  const net = gross - exp - sal;
  const collected = sales.reduce((a, s) => a + s.paid, 0);
  const byPay = {}; sales.forEach((s) => { byPay[s.pay] = (byPay[s.pay] || 0) + s.total; });
  const byCat = {};
  sales.forEach((s) => s.items.forEach((i) => {
    const p = data.products.find((x) => x.id === i.pid);
    const c = p ? p.cat : "অন্যান্য";
    byCat[c] = (byCat[c] || 0) + i.price * i.qty;
  }));
  const top = {};
  sales.forEach((s) => s.items.forEach((i) => { top[i.name] = top[i.name] || { qty: 0, rev: 0, profit: 0 }; top[i.name].qty += i.qty; top[i.name].rev += i.price * i.qty; top[i.name].profit += (i.price - i.cost) * i.qty; }));
  const topList = Object.entries(top).sort((a, b) => b[1].rev - a[1].rev).slice(0, 10);
  const csv = () => {
    const rows = [["বিল নং", "তারিখ", "ক্রেতা", "পেমেন্ট", "মোট", "জমা", "বাকি"],
      ...sales.map((s) => [s.no, s.date, s.customer, s.pay, s.total, s.paid, s.due])];
    const blob = new Blob(["\ufeff" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "smart-bazar-sales.csv"; a.click();
  };
  return (
    <div>
      <div className="toolbar">
        <h3 style={{ margin: 0, flex: "none" }}>📈 লাভ-ক্ষতি রিপোর্ট</h3>
        {[["today", "আজ"], ["week", "৭ দিন"], ["month", "এই মাস"], ["all", "সব সময়"]].map(([k, l]) => (
          <button key={k} className={"tab" + (range === k ? " on" : "")} onClick={() => setRange(k)}>{l}</button>
        ))}
        <div className="grow" />
        <button className="btn light" onClick={csv}>⬇️ বিক্রি CSV ডাউনলোড</button>
      </div>
      <div className="grid g2">
        <div className="card"><h3>🧮 হিসাবের সারসংক্ষেপ</h3>
          <div className="total-line"><span>মোট বিক্রি ({bn(sales.length)}টি বিল)</span><b>{money(revenue, cur)}</b></div>
          <div className="total-line"><span>পণ্যের কেনা খরচ</span><span>−{money(cogs, cur)}</span></div>
          <div className="total-line"><span>মোট লাভ (গ্রস)</span><b style={{ color: "#0b6e3f" }}>{money(gross, cur)}</b></div>
          <div className="total-line"><span>দোকানের খরচ</span><span>−{money(exp, cur)}</span></div>
          <div className="total-line"><span>কর্মচারী বেতন</span><span>−{money(sal, cur)}</span></div>
          <div className="total-line grand"><span>নিট লাভ</span><span style={{ color: net >= 0 ? "#0b6e3f" : "#dc2626" }}>{money(net, cur)}</span></div>
          <div className="total-line"><span>নগদ আদায় হয়েছে</span><span>{money(collected, cur)}</span></div>
          <div className="total-line"><span>বাকি রয়ে গেছে</span><span>{money(revenue - collected, cur)}</span></div>
          <div className="total-line"><span>এই সময়ে মোট পারচেস</span><span>{money((data.purchases || []).filter((p) => inRange(p.date)).reduce((a, p) => a + (Number(p.total) || 0), 0), cur)}</span></div>
          <div className="total-line"><span>এই সময়ে ফেরত</span><span>{money((data.returns || []).filter((r) => inRange(r.date)).reduce((a, r) => a + (Number(r.total) || 0), 0), cur)}</span></div>
          <div className="total-line"><span>ক্যাশে জমা / খরচ</span><span>{money((data.cashEntries || []).filter((e) => inRange(e.date) && e.kind === "জমা").reduce((a, e) => a + (Number(e.amount) || 0), 0), cur)} / {money((data.cashEntries || []).filter((e) => inRange(e.date) && e.kind === "খরচ").reduce((a, e) => a + (Number(e.amount) || 0), 0), cur)}</span></div>
          {discount > 0 && <div className="total-line"><span>মোট ছাড় দেওয়া</span><span>{money(discount, cur)}</span></div>}
        </div>
        <div className="card"><h3>💳 পেমেন্ট মাধ্যম অনুযায়ী</h3>
          {Object.entries(byPay).sort((a, b) => b[1] - a[1]).map(([k, v]) => <div className="total-line" key={k}><span>{k}</span><b>{money(v, cur)}</b></div>)}
          {!Object.keys(byPay).length && <div className="empty">বিক্রি নেই</div>}
          <h3 style={{ marginTop: 18 }}>🗂️ শ্রেণি অনুযায়ী বিক্রি</h3>
          {Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => <div className="total-line" key={k}><span>{k}</span><b>{money(v, cur)}</b></div>)}
        </div>
      </div>
      <div className="card" style={{ marginTop: 14 }}><h3>🏆 পণ্য অনুযায়ী বিক্রি ও লাভ</h3>
        <div className="tblwrap"><table><thead><tr><th>পণ্য</th><th className="num">বিক্রি পরিমাণ</th><th className="num">বিক্রির টাকা</th><th className="num">লাভ</th></tr></thead>
          <tbody>{topList.map(([name, v]) => (
            <tr key={name}><td><b>{name}</b></td><td className="num">{bn(v.qty)}</td><td className="num">{money(v.rev, cur)}</td><td className="num" style={{ color: "#0b6e3f", fontWeight: 700 }}>{money(v.profit, cur)}</td></tr>
          ))}</tbody></table></div>
        {!topList.length && <div className="empty">এই সময়ে বিক্রি নেই</div>}
      </div>
      <div className="grid g3" style={{ marginTop: 14 }}>
        <div className="card kpi blue"><div className="t">স্টকের মূল্য (কেনা দামে)</div><div className="n">{money(data.products.reduce((a, p) => a + p.stock * p.cost, 0), cur)}</div></div>
        <div className="card kpi warn"><div className="t">কাস্টমারের কাছে মোট বাকি</div><div className="n">{money(data.customers.reduce((a, c) => a + c.due, 0), cur)}</div></div>
        <div className="card kpi bad"><div className="t">সাপ্লায়ারকে মোট দেনা</div><div className="n">{money(data.suppliers.reduce((a, s) => a + s.due, 0), cur)}</div></div>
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

function Returns({ data, cur, update, toast }) {
  const [edit, setEdit] = useState(null);
  const returns = data.returns || [];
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
        <div className="toolbar"><h3 style={{ margin: 0, flex: "none" }}>↩️ ফেরত (রিটার্ন)</h3><div className="grow" />
          <button className="btn" onClick={() => data.products.length ? setEdit(blank("বিক্রি ফেরত")) : toast("আগে পণ্য যোগ করুন")}>↩️ বিক্রি ফেরত</button>
          <button className="btn gold" onClick={() => data.products.length ? setEdit(blank("কেনা ফেরত")) : toast("আগে পণ্য যোগ করুন")}>🚚 কেনা ফেরত</button>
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

function Settings({ data, update, toast, reload, dbInfo }) {
  const [s, setS] = useState({ ...data.settings });
  const save = () => {
    if (!s.shop.trim()) { toast("দোকানের নাম দিন"); return; }
    update((d) => {
      d.settings = { ...s, vat: Number(s.vat) || 0, defaultLow: Number(s.defaultLow) || 10, pointsRate: Number(s.pointsRate) || 100 };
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
            {F("মুদ্রার চিহ্ন", "currency")}
            {F("ভ্যাট % (POS ও কোটেশনে যোগ হবে)", "vat", { input: { type: "number" } })}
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
