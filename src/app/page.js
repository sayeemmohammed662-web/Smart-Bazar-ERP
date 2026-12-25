"use client";
import { useEffect, useMemo, useRef, useState } from "react";

const bn = (v) => String(v ?? "").replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const money = (v, cur = "৳") => cur + bn(Math.round(Number(v) || 0).toLocaleString("en-IN"));
const today = () => new Date().toISOString().slice(0, 10);
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const daysTo = (date) => Math.round((new Date(date) - new Date(today())) / 86400000);
const CATS = ["চাল-ডাল", "তেল-ঘি", "মুদি", "ডিম-দুধ", "মাংস-মাছ", "সবজি-ফল", "পানীয়", "স্ন্যাকস", "প্রসাধনী", "পরিষ্কার", "অন্যান্য"];
const EXP_CATS = ["দোকান ভাড়া", "বিদ্যুৎ বিল", "পরিবহন", "প্যাকেজিং", "ইন্টারনেট", "মেরামত", "বিজ্ঞাপন", "অন্যান্য"];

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
  const saveTimer = useRef(null);

  useEffect(() => {
    fetch("/api/login").then((r) => r.json()).then((j) => {
      setAuthed(!!j.ok);
      if (j.ok) load();
    }).catch(() => setAuthed(false));
  }, []);
  const load = () => fetch("/api/data").then((r) => r.json()).then(setData).catch(() => {});
  const showToast = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  // সব পরিবর্তন সার্ভারে সেভ হয় (SQLite)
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
  if (!authed) return <Login onOk={() => { setAuthed(true); load(); }} />;
  if (!data) return <div className="login"><div className="box">তথ্য লোড হচ্ছে…</div></div>;

  const cur = data.settings.currency || "৳";
  const tabs = [
    ["dash", "📊 ড্যাশবোর্ড"], ["pos", "🧾 POS বিক্রি"], ["products", "📦 পণ্য ও স্টক"],
    ["purchase", "🚚 কেনা ও সাপ্লায়ার"], ["customers", "👥 কাস্টমার বাকি"],
    ["staff", "🧑‍💼 কর্মচারী ও বেতন"], ["expenses", "💸 খরচ"],
    ["reports", "📈 লাভ-ক্ষতি রিপোর্ট"], ["alerts", "⚠️ মেয়াদ ও স্টক সতর্কতা"],
    ["settings", "⚙️ সেটিংস"],
  ];
  const alertCount = data.products.filter((p) => p.stock <= (p.low ?? 10) || daysTo(p.expiry) <= 30).length;

  return (
    <div>
      <header className="top">
        <div className="logo">🛒</div>
        <div>
          <h1>{data.settings.shop}</h1>
          <div className="sub">{data.settings.tagline} · {data.settings.address} · {bn(data.settings.phone)}</div>
        </div>
        <div className="sp" />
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
        {tab === "products" && <Products data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "purchase" && <Purchase data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "customers" && <Customers data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "staff" && <Staff data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "expenses" && <Expenses data={data} cur={cur} update={update} toast={showToast} />}
        {tab === "reports" && <Reports data={data} cur={cur} />}
        {tab === "alerts" && <Alerts data={data} cur={cur} go={setTab} />}
        {tab === "settings" && <Settings data={data} update={update} toast={showToast} reload={load} />}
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

  return (
    <div>
      <div className="grid g4">
        <div className="card kpi"><div className="t">আজকের বিক্রি ({bn(todaySales.length)}টি বিল)</div><div className="n">{money(sum(todaySales, (s) => s.total), cur)}</div></div>
        <div className="card kpi blue"><div className="t">এই মাসের বিক্রি</div><div className="n">{money(sum(monthSales, (s) => s.total), cur)}</div></div>
        <div className="card kpi"><div className="t">এই মাসের নিট লাভ (আনুমানিক)</div><div className="n">{money(gross - monthExp, cur)}</div></div>
        <div className="card kpi blue"><div className="t">স্টকের মূল্য (কেনা দামে)</div><div className="n">{money(stockValue, cur)}</div></div>
        <div className="card kpi warn"><div className="t">কাস্টমারের কাছে বাকি</div><div className="n">{money(custDue, cur)}</div></div>
        <div className="card kpi bad"><div className="t">সাপ্লায়ারকে দেনা</div><div className="n">{money(supDue, cur)}</div></div>
        <div className="card kpi warn"><div className="t">কম স্টক পণ্য</div><div className="n">{bn(low.length)}টি</div></div>
        <div className="card kpi bad"><div className="t">মেয়াদ শেষের কাছাকাছি (৩০ দিন)</div><div className="n">{bn(expiring.length)}টি</div></div>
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
  const [paid, setPaid] = useState("");
  const [invoice, setInvoice] = useState(null);
  const scanRef = useRef(null);

  const cats = ["সব", ...new Set(data.products.map((p) => p.cat))];
  const list = data.products.filter((p) =>
    (cat === "সব" || p.cat === cat) &&
    (p.name.includes(q) || p.barcode.includes(q)));
  const lines = cart.map((c) => ({ ...c, p: data.products.find((p) => p.id === c.pid) })).filter((l) => l.p);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.p.price, 0);
  const vatAmt = Math.round((subtotal - discount) * (data.settings.vat || 0) / 100);
  const total = Math.max(0, subtotal - discount + vatAmt);
  const paidNum = paid === "" ? total : Number(paid) || 0;
  const due = Math.max(0, total - paidNum);

  const add = (p) => {
    if (p.stock <= 0) { toast("⚠️ স্টক শেষ: " + p.name); return; }
    setCart((c) => {
      const ex = c.find((x) => x.pid === p.id);
      if (ex) return c.map((x) => x.pid === p.id ? { ...x, qty: Math.min(x.qty + 1, p.stock) } : x);
      return [...c, { pid: p.id, qty: 1 }];
    });
  };
  const scan = (e) => {
    if (e.key !== "Enter") return;
    const code = q.trim();
    const p = data.products.find((x) => x.barcode === code) || data.products.find((x) => x.name.includes(code));
    if (p) { add(p); setQ(""); toast("যোগ হয়েছে: " + p.name); }
    else toast("⚠️ এই বারকোডের পণ্য পাওয়া যায়নি");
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
    if (due > 0 && !customerId) { toast("⚠️ বাকি রাখতে কাস্টমার বেছে নিন"); return; }
    const cust = data.customers.find((c) => c.id === customerId);
    const inv = {
      id: uid("inv"), no: "INV-" + (10000 + data.sales.length + 1), date: today(),
      customerId, customer: cust ? cust.name : "সাধারণ ক্রেতা",
      items: lines.map((l) => ({ pid: l.p.id, name: l.p.name, qty: l.qty, price: l.p.price, cost: l.p.cost })),
      discount: Number(discount) || 0, vat: vatAmt, total, paid: paidNum, due, pay: due > 0 && paidNum === 0 ? "বাকি" : pay,
    };
    update((d) => {
      lines.forEach((l) => { const p = d.products.find((x) => x.id === l.p.id); if (p) p.stock = Math.max(0, p.stock - l.qty); });
      if (cust && due > 0) { const c = d.customers.find((x) => x.id === cust.id); if (c) c.due += due; }
      if (cust) { const c = d.customers.find((x) => x.id === cust.id); if (c) c.points = (c.points || 0) + Math.floor(total / 100); }
      d.sales.unshift(inv);
    }, "✅ বিক্রি সম্পন্ন — " + money(total, cur));
    setInvoice(inv);
    setCart([]); setDiscount(0); setPaid(""); setCustomerId("");
  };

  return (
    <div className="pos">
      <div className="card">
        <h3>🧾 POS — পণ্য বেছে নিন</h3>
        <div className="toolbar">
          <input className="grow" ref={scanRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={scan}
            placeholder="🔍 নাম খুঁজুন বা বারকোড স্ক্যান করে Enter দিন" autoFocus />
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
            <div style={{ flex: 1 }}><b style={{ fontSize: 14.5 }}>{l.p.name}</b><div className="muted">{money(l.p.price, cur)} × {bn(l.qty)}</div></div>
            <span className="qty">
              <button onClick={() => setCart(cart.map((x) => x.pid === l.pid ? { ...x, qty: x.qty - 1 } : x).filter((x) => x.qty > 0))}>−</button>
              <input value={bn(l.qty)} onChange={(e) => { const v = parseInt(e.target.value.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d))) || 0; setCart(cart.map((x) => x.pid === l.pid ? { ...x, qty: Math.min(v, l.p.stock) } : x).filter((x) => x.qty > 0)); }} />
              <button onClick={() => add(l.p)}>+</button>
            </span>
            <b style={{ width: 82, textAlign: "right" }}>{money(l.qty * l.p.price, cur)}</b>
          </div>
        ))}
        <div style={{ marginTop: 12 }}>
          <label>কাস্টমার (বাকির জন্য জরুরি)</label>
          <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">সাধারণ ক্রেতা</option>
            {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name} — বাকি {money(c.due, cur)}</option>)}
          </select>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <div><label>ছাড় ({cur})</label><input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
          <div><label>পেমেন্ট মাধ্যম</label>
            <select value={pay} onChange={(e) => setPay(e.target.value)}>
              {["নগদ", "বিকাশ", "নগদ (মোবাইল)", "রকেট", "কার্ড", "ব্যাংক"].map((x) => <option key={x}>{x}</option>)}
            </select></div>
          <div><label>জমা দিলেন ({cur})</label><input type="number" value={paid} placeholder={String(total)} onChange={(e) => setPaid(e.target.value)} /></div>
        </div>
        <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal, cur)}</span></div>
        {discount > 0 && <div className="total-line"><span>ছাড়</span><span>−{money(discount, cur)}</span></div>}
        {vatAmt > 0 && <div className="total-line"><span>ভ্যাট ({bn(data.settings.vat)}%)</span><span>{money(vatAmt, cur)}</span></div>}
        <div className="total-line grand"><span>মোট</span><span>{money(total, cur)}</span></div>
        {due > 0 && <div className="total-line" style={{ color: "#d97706", fontWeight: 700 }}><span>বাকি থাকবে</span><span>{money(due, cur)}</span></div>}
        {paidNum > total && <div className="total-line" style={{ color: "#0b6e3f", fontWeight: 700 }}><span>ফেরত দিতে হবে</span><span>{money(paidNum - total, cur)}</span></div>}
        <button className="btn" style={{ width: "100%", padding: 15, fontSize: 18, marginTop: 12 }} onClick={checkout} disabled={!lines.length}>✅ বিক্রি সম্পন্ন করুন</button>
      </div>
      {invoice && <InvoiceModal inv={invoice} data={data} cur={cur} onClose={() => setInvoice(null)} />}
      <SalesHistory data={data} cur={cur} update={update} toast={toast} />
    </div>
  );
}

function InvoiceModal({ inv, data, cur, onClose }) {
  const s = data.settings;
  const body = (
    <div className="invoice">
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 26, fontWeight: 800 }}>🛒 {s.shop}</div>
        <div>{s.tagline} · {s.address}</div><div>মোবাইল: {bn(s.phone)}</div>
      </div>
      <hr />
      <div style={{ display: "flex", justifyContent: "space-between" }}><span>বিল নং: {bn(inv.no)}</span><span>তারিখ: {bn(inv.date)}</span></div>
      <div>ক্রেতা: {inv.customer}</div>
      <table style={{ marginTop: 10 }}><thead><tr><th>পণ্য</th><th className="num">পরিমাণ</th><th className="num">দাম</th><th className="num">মোট</th></tr></thead>
        <tbody>{inv.items.map((i, k) => <tr key={k}><td>{i.name}</td><td className="num">{bn(i.qty)}</td><td className="num">{money(i.price, cur)}</td><td className="num">{money(i.qty * i.price, cur)}</td></tr>)}</tbody></table>
      {inv.discount > 0 && <div className="total-line"><span>ছাড়</span><span>−{money(inv.discount, cur)}</span></div>}
      {inv.vat > 0 && <div className="total-line"><span>ভ্যাট</span><span>{money(inv.vat, cur)}</span></div>}
      <div className="total-line grand"><span>সর্বমোট</span><span>{money(inv.total, cur)}</span></div>
      <div className="total-line"><span>জমা ({inv.pay})</span><span>{money(inv.paid, cur)}</span></div>
      {inv.due > 0 && <div className="total-line"><span>বাকি</span><span>{money(inv.due, cur)}</span></div>}
      <div style={{ textAlign: "center", marginTop: 12 }}>{s.footer}</div>
      <div style={{ textAlign: "center", marginTop: 8 }}><Barcode code={inv.no.replace(/\D/g, "")} h={36} /></div>
    </div>
  );
  return (
    <Modal title="🧾 বিল / ইনভয়েস" onClose={onClose}>
      {body}
      <div id="print-area">{body}</div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn" onClick={() => window.print()}>🖨️ প্রিন্ট করুন</button>
        <button className="btn light" onClick={onClose}>বন্ধ করুন</button>
      </div>
    </Modal>
  );
}

function SalesHistory({ data, cur, update, toast }) {
  const [view, setView] = useState(null);
  const cancel = (s) => {
    if (!confirm("এই বিক্রি বাতিল করবেন? স্টক ফেরত যাবে।")) return;
    update((d) => {
      s.items.forEach((i) => { const p = d.products.find((x) => x.id === i.pid); if (p) p.stock += i.qty; });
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
  const cats = ["সব", ...new Set(data.products.map((p) => p.cat))];
  const list = data.products.filter((p) => (cat === "সব" || p.cat === cat) && (p.name.includes(q) || p.barcode.includes(q)));
  const blank = { id: "", name: "", cat: "মুদি", barcode: "880" + Math.floor(100000000 + Math.random() * 900000000), cost: "", price: "", stock: "", unit: "পিস", expiry: "", low: 10 };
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
            <Field label="শ্রেণি"><select value={edit.cat} onChange={(e) => setEdit({ ...edit, cat: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="বারকোড নম্বর"><input value={edit.barcode} onChange={(e) => setEdit({ ...edit, barcode: e.target.value })} /></Field>
            <Field label={"কেনা দাম (" + cur + ")"}><input type="number" value={edit.cost} onChange={(e) => setEdit({ ...edit, cost: e.target.value })} /></Field>
            <Field label={"বিক্রি দাম (" + cur + ")"}><input type="number" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></Field>
            <Field label="স্টক পরিমাণ"><input type="number" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: e.target.value })} /></Field>
            <Field label="একক"><select value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })}>{["পিস", "কেজি", "গ্রাম", "লিটার", "প্যাকেট", "বোতল", "ডজন", "বক্স", "জার"].map((u) => <option key={u}>{u}</option>)}</select></Field>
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
    </div>
  );
}

function Purchase({ data, cur, update, toast }) {
  const [supEdit, setSupEdit] = useState(null);
  const [buy, setBuy] = useState(null); // {supplierId, items:[{pid,qty,cost}], paid}
  const [payTo, setPayTo] = useState(null);
  const blankSup = { id: "", name: "", phone: "", address: "", due: 0 };
  const saveSup = () => {
    if (!supEdit.name.trim()) { toast("সাপ্লায়ারের নাম দিন"); return; }
    update((d) => {
      if (supEdit.id) { const i = d.suppliers.findIndex((x) => x.id === supEdit.id); d.suppliers[i] = { ...supEdit, due: Number(supEdit.due) || 0 }; }
      else d.suppliers.push({ ...supEdit, id: uid("s"), due: Number(supEdit.due) || 0 });
    }, "✅ সাপ্লায়ার সেভ হয়েছে");
    setSupEdit(null);
  };
  const buyTotal = buy ? buy.items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.cost) || 0), 0) : 0;
  const saveBuy = () => {
    const items = buy.items.filter((i) => i.pid && Number(i.qty) > 0);
    if (!buy.supplierId || !items.length) { toast("সাপ্লায়ার ও পণ্য বেছে নিন"); return; }
    const sup = data.suppliers.find((s) => s.id === buy.supplierId);
    const paid = Math.min(Number(buy.paid) || 0, buyTotal);
    update((d) => {
      items.forEach((i) => {
        const p = d.products.find((x) => x.id === i.pid);
        if (p) { p.stock += Number(i.qty); p.cost = Number(i.cost) || p.cost; }
      });
      const s = d.suppliers.find((x) => x.id === sup.id);
      if (s) s.due += buyTotal - paid;
      d.purchases.unshift({
        id: uid("pur"), date: today(), supplierId: sup.id, supplier: sup.name,
        items: items.map((i) => ({ pid: i.pid, name: data.products.find((p) => p.id === i.pid)?.name || "", qty: Number(i.qty), cost: Number(i.cost) || 0 })),
        total: buyTotal, paid, due: buyTotal - paid,
      });
    }, "✅ কেনা সম্পন্ন — স্টক বেড়েছে");
    setBuy(null);
  };
  const savePay = () => {
    const amt = Number(payTo.amount) || 0;
    if (amt <= 0) { toast("টাকার পরিমাণ দিন"); return; }
    update((d) => {
      const s = d.suppliers.find((x) => x.id === payTo.id);
      if (s) s.due = Math.max(0, s.due - amt);
      d.payments.unshift({ id: uid("pay"), date: today(), type: "সাপ্লায়ার পরিশোধ", party: payTo.name, amount: amt, note: payTo.note || "" });
    }, "✅ পরিশোধ হয়েছে");
    setPayTo(null);
  };
  return (
    <div>
      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0, flex: "none" }}>🚚 সাপ্লায়ার ও বাকি</h3><div className="grow" />
          <button className="btn gold" onClick={() => setBuy({ supplierId: data.suppliers[0]?.id || "", items: [{ pid: data.products[0]?.id || "", qty: 10, cost: data.products[0]?.cost || 0 }], paid: "" })}>🛒 নতুন কেনা</button>
          <button className="btn" onClick={() => setSupEdit(blankSup)}>➕ সাপ্লায়ার</button>
        </div>
        <div className="tblwrap"><table><thead><tr><th>সাপ্লায়ার</th><th>মোবাইল</th><th>ঠিকানা</th><th className="num">দেনা (বাকি)</th><th></th></tr></thead>
          <tbody>{data.suppliers.map((s) => (
            <tr key={s.id}><td><b>{s.name}</b></td><td>{bn(s.phone)}</td><td>{s.address}</td>
              <td className="num">{s.due > 0 ? <span className="badge b-red">{money(s.due, cur)}</span> : <span className="badge b-green">বাকি নেই</span>}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                {s.due > 0 && <button className="btn sm" onClick={() => setPayTo({ ...s, amount: s.due, note: "" })}>💵 পরিশোধ</button>}
                <button className="icon-btn" onClick={() => setSupEdit({ ...s })}>✏️</button>
                <button className="icon-btn" onClick={() => confirm(s.name + " মুছে ফেলবেন?") && update((d) => { d.suppliers = d.suppliers.filter((x) => x.id !== s.id); }, "মোছা হয়েছে")}>🗑️</button>
              </td></tr>
          ))}</tbody></table></div>
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <h3>📥 কেনার ইতিহাস</h3>
        <div className="tblwrap"><table><thead><tr><th>তারিখ</th><th>সাপ্লায়ার</th><th>পণ্য</th><th className="num">মোট</th><th className="num">জমা</th><th className="num">বাকি</th></tr></thead>
          <tbody>{data.purchases.slice(0, 30).map((p) => (
            <tr key={p.id}><td>{bn(p.date)}</td><td>{p.supplier}</td>
              <td>{p.items.map((i) => `${i.name} ×${bn(i.qty)}`).join(", ")}</td>
              <td className="num"><b>{money(p.total, cur)}</b></td><td className="num">{money(p.paid, cur)}</td>
              <td className="num">{p.due > 0 ? <span className="badge b-amber">{money(p.due, cur)}</span> : "—"}</td></tr>
          ))}</tbody></table></div>
      </div>
      {supEdit && (
        <Modal title={supEdit.id ? "✏️ সাপ্লায়ার সম্পাদনা" : "➕ নতুন সাপ্লায়ার"} onClose={() => setSupEdit(null)}>
          <div className="fgrid">
            <Field label="নাম *" full><input value={supEdit.name} onChange={(e) => setSupEdit({ ...supEdit, name: e.target.value })} /></Field>
            <Field label="মোবাইল"><input value={supEdit.phone} onChange={(e) => setSupEdit({ ...supEdit, phone: e.target.value })} /></Field>
            <Field label="ঠিকানা"><input value={supEdit.address} onChange={(e) => setSupEdit({ ...supEdit, address: e.target.value })} /></Field>
            <Field label={"আগের দেনা (" + cur + ")"}><input type="number" value={supEdit.due} onChange={(e) => setSupEdit({ ...supEdit, due: e.target.value })} /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={saveSup}>💾 সেভ</button><button className="btn light" onClick={() => setSupEdit(null)}>বাতিল</button></div>
        </Modal>
      )}
      {buy && (
        <Modal title="🛒 নতুন কেনা (স্টক বাড়বে)" onClose={() => setBuy(null)} wide>
          <Field label="সাপ্লায়ার" full>
            <select value={buy.supplierId} onChange={(e) => setBuy({ ...buy, supplierId: e.target.value })}>
              {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select></Field>
          <div style={{ marginTop: 12 }}>
            {buy.items.map((it, k) => (
              <div className="row" key={k} style={{ marginBottom: 8 }}>
                <div style={{ flex: 2 }}><label>পণ্য</label>
                  <select value={it.pid} onChange={(e) => { const p = data.products.find((x) => x.id === e.target.value); const items = [...buy.items]; items[k] = { ...it, pid: e.target.value, cost: p ? p.cost : 0 }; setBuy({ ...buy, items }); }}>
                    {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} (স্টক {bn(p.stock)})</option>)}
                  </select></div>
                <div><label>পরিমাণ</label><input type="number" value={it.qty} onChange={(e) => { const items = [...buy.items]; items[k] = { ...it, qty: e.target.value }; setBuy({ ...buy, items }); }} /></div>
                <div><label>কেনা দাম</label><input type="number" value={it.cost} onChange={(e) => { const items = [...buy.items]; items[k] = { ...it, cost: e.target.value }; setBuy({ ...buy, items }); }} /></div>
                <button className="icon-btn fix" onClick={() => setBuy({ ...buy, items: buy.items.filter((_, i) => i !== k) })}>🗑️</button>
              </div>
            ))}
            <button className="btn light sm" onClick={() => setBuy({ ...buy, items: [...buy.items, { pid: data.products[0]?.id || "", qty: 1, cost: data.products[0]?.cost || 0 }] })}>➕ আরেকটি পণ্য</button>
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <div><label>এখন জমা দিলেন ({cur})</label><input type="number" value={buy.paid} placeholder={String(buyTotal)} onChange={(e) => setBuy({ ...buy, paid: e.target.value })} /></div>
          </div>
          <div className="total-line grand"><span>মোট কেনা</span><span>{money(buyTotal, cur)}</span></div>
          {buyTotal - (Number(buy.paid) || 0) > 0 && <div className="total-line" style={{ color: "#d97706", fontWeight: 700 }}><span>বাকি থাকবে</span><span>{money(buyTotal - (Number(buy.paid) || 0), cur)}</span></div>}
          <div className="row" style={{ marginTop: 12 }}><button className="btn" onClick={saveBuy}>✅ কেনা সম্পন্ন</button><button className="btn light" onClick={() => setBuy(null)}>বাতিল</button></div>
        </Modal>
      )}
      {payTo && (
        <Modal title={"💵 পরিশোধ — " + payTo.name} onClose={() => setPayTo(null)}>
          <p>মোট দেনা: <b>{money(payTo.due, cur)}</b></p>
          <div className="fgrid">
            <Field label={"পরিমাণ (" + cur + ")"}><input type="number" value={payTo.amount} onChange={(e) => setPayTo({ ...payTo, amount: e.target.value })} /></Field>
            <Field label="নোট"><input value={payTo.note} onChange={(e) => setPayTo({ ...payTo, note: e.target.value })} placeholder="নগদ / ব্যাংক" /></Field>
          </div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={savePay}>✅ পরিশোধ করুন</button><button className="btn light" onClick={() => setPayTo(null)}>বাতিল</button></div>
        </Modal>
      )}
    </div>
  );
}

function Customers({ data, cur, update, toast }) {
  const [edit, setEdit] = useState(null);
  const [collect, setCollect] = useState(null);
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
                {c.due > 0 && <button className="btn sm" onClick={() => setCollect({ ...c, amount: c.due, note: "" })}>💵 আদায়</button>}
                {c.phone && <a className="icon-btn" title="WhatsApp" target="_blank" rel="noreferrer" href={"https://wa.me/" + c.phone.replace(/\D/g, "").replace(/^0/, "880")}>💬</a>}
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
            <Field label="শ্রেণি"><select value={edit.cat} onChange={(e) => setEdit({ ...edit, cat: e.target.value })}>{EXP_CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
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

function Settings({ data, update, toast, reload }) {
  const [s, setS] = useState({ ...data.settings });
  const save = () => {
    if (!s.shop.trim()) { toast("দোকানের নাম দিন"); return; }
    update((d) => { d.settings = { ...s, vat: Number(s.vat) || 0 }; }, "✅ সেটিংস সেভ হয়েছে");
  };
  const reset = async () => {
    if (!confirm("সব তথ্য মুছে ডেমো ডাটা ফিরিয়ে আনবেন?")) return;
    await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ __reset: true }) });
    reload(); toast("ডেমো ডাটা ফিরিয়ে আনা হয়েছে");
  };
  return (
    <div className="grid g2">
      <div className="card"><h3>⚙️ দোকানের সেটিংস</h3>
        <div className="fgrid">
          <Field label="দোকানের নাম *" full><input value={s.shop} onChange={(e) => setS({ ...s, shop: e.target.value })} /></Field>
          <Field label="উপশিরোনাম"><input value={s.tagline} onChange={(e) => setS({ ...s, tagline: e.target.value })} /></Field>
          <Field label="মোবাইল"><input value={s.phone} onChange={(e) => setS({ ...s, phone: e.target.value })} /></Field>
          <Field label="ঠিকানা" full><input value={s.address} onChange={(e) => setS({ ...s, address: e.target.value })} /></Field>
          <Field label="মুদ্রার চিহ্ন"><input value={s.currency} onChange={(e) => setS({ ...s, currency: e.target.value })} /></Field>
          <Field label="ভ্যাট % (POS-এ যোগ হবে)"><input type="number" value={s.vat} onChange={(e) => setS({ ...s, vat: e.target.value })} /></Field>
          <Field label="বিলের নিচের লেখা" full><input value={s.footer} onChange={(e) => setS({ ...s, footer: e.target.value })} /></Field>
        </div>
        <button className="btn" style={{ marginTop: 16, width: "100%", padding: 13 }} onClick={save}>💾 সেভ করুন</button>
      </div>
      <div className="card"><h3>ℹ️ তথ্য ও সাহায্য</h3>
        <div className="total-line"><span>পণ্য</span><b>{bn(data.products.length)}টি</b></div>
        <div className="total-line"><span>মোট বিক্রির বিল</span><b>{bn(data.sales.length)}টি</b></div>
        <div className="total-line"><span>কাস্টমার</span><b>{bn(data.customers.length)} জন</b></div>
        <div className="total-line"><span>কর্মচারী</span><b>{bn(data.employees.length)} জন</b></div>
        <p className="muted">সব তথ্য সার্ভারে সেভ থাকে। ডেমো লগইন: admin@smartbazar / Admin@123 — আসল ব্যবহারে সার্ভারে ADMIN_PASSWORD বদলে নিন। ফ্রি সার্ভারে ডাটাবেস অস্থায়ী হতে পারে, গুরুত্বপূর্ণ তথ্যের ব্যাকআপ রাখুন।</p>
        <button className="btn red" onClick={reset}>♻️ ডেমো ডাটা রিসেট</button>
      </div>
    </div>
  );
}
