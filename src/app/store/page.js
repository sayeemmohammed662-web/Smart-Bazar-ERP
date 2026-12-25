"use client";
import { useEffect, useMemo, useState } from "react";
const bn = (v) => String(v ?? "").replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
export default function Store() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("সব");
  const [cart, setCart] = useState({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  useEffect(() => {
    fetch("/api/store").then((r) => r.json()).then((j) => {
      if (j.error) setErr(j.error); else setData(j);
    }).catch(() => setErr("স্টোর লোড হয়নি, পরে আবার চেষ্টা করুন।"));
  }, []);
  const cur = data?.currency || "৳";
  const money = (v) => cur + bn(Math.round(Number(v) || 0).toLocaleString("en-IN"));
  const cats = useMemo(() => ["সব", ...new Set((data?.products || []).map((p) => p.cat))], [data]);
  const list = (data?.products || []).filter((p) => (cat === "সব" || p.cat === cat) && p.name.includes(q));
  const lines = Object.entries(cart).map(([id, qty]) => ({ p: (data?.products || []).find((x) => x.id === id), qty })).filter((l) => l.p && l.qty > 0);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.p.price, 0);
  const delivery = !lines.length ? 0 : (data.freeDeliveryOver > 0 && subtotal >= data.freeDeliveryOver ? 0 : data.deliveryCharge || 0);
  const total = subtotal + delivery;
  const setQty = (p, qty) => setCart((c) => ({ ...c, [p.id]: Math.max(0, Math.min(qty, p.stock)) }));
  const order = () => {
    if (!lines.length) return;
    if (data.minOrder > 0 && subtotal < data.minOrder) { alert("সর্বনিম্ন অর্ডার " + money(data.minOrder)); return; }
    const text = "আসসালামু আলাইকুম, " + data.shop + " থেকে অর্ডার করতে চাই।\n" +
      lines.map((l, i) => (i + 1) + ". " + l.p.name + " — " + l.qty + " " + l.p.unit + " × " + money(l.p.price) + " = " + money(l.qty * l.p.price)).join("\n") +
      "\nসাবটোটাল: " + money(subtotal) + "\nডেলিভারি চার্জ: " + (delivery ? money(delivery) : "ফ্রি") +
      "\nসর্বমোট: " + money(total) +
      (name ? "\nনাম: " + name : "") + (phone ? "\nমোবাইল: " + phone : "") + (address ? "\nঠিকানা: " + address : "");
    const num = String(data.whatsapp || "").replace(/\D/g, "").replace(/^0/, "880");
    window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(text), "_blank");
  };
  if (err) return <div className="login"><div className="box">⚠️ {err}</div></div>;
  if (!data) return <div className="login"><div className="box">স্টোর লোড হচ্ছে…</div></div>;
  if (!data.enabled) return <div className="login"><div className="box"><div style={{ fontSize: 48 }}>🛍️</div><h2>{data.shop}</h2><p className="muted">অনলাইন স্টোর এখন বন্ধ আছে। পরে আবার আসুন।</p></div></div>;
  return (
    <div className={"app theme-" + (data.theme || "green")}>
      <header className="top">
        <div className="logo">{data.logoImage ? <img src={data.logoImage} alt="লোগো" /> : (data.logo || "🛒")}</div>
        <div><h1>{data.shop}</h1><div className="sub">{data.tagline} · {data.address} · {bn(data.phone)}</div></div>
        <div className="sp" />
        <div className="store-cart-badge">🛒 {bn(lines.reduce((a, l) => a + l.qty, 0))}টি · {money(total)}</div>
      </header>
      <main className="wrap">
        {data.desc && <div className="card" style={{ marginBottom: 14 }}><b>🛍️ {data.shop} অনলাইন স্টোর</b><div className="muted">{data.desc}
          {data.deliveryCharge ? " ডেলিভারি চার্জ " + money(data.deliveryCharge) + "।" : ""}
          {data.freeDeliveryOver ? " " + money(data.freeDeliveryOver) + "-এর উপরে ফ্রি ডেলিভারি।" : ""}
          {data.minOrder ? " সর্বনিম্ন অর্ডার " + money(data.minOrder) + "।" : ""}</div></div>}
        <div className="toolbar">
          <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 পণ্য খুঁজুন" />
        </div>
        <div className="tabs" style={{ padding: "0 0 12px" }}>
          {cats.map((c) => <button key={c} className={"tab" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="pos">
          <div className="prod-grid" style={{ maxHeight: "none" }}>
            {list.map((p) => (
              <div key={p.id} className="prod" style={{ cursor: "default" }}>
                <div className="pn">{p.name}</div>
                {p.brand ? <div className="ps">{p.brand}</div> : null}
                <div className="pp">{money(p.price)}{p.mrp > p.price ? <s className="muted" style={{ marginLeft: 6, fontSize: 13 }}>{money(p.mrp)}</s> : null}</div>
                <div className="ps">{p.stock > 0 ? "স্টক আছে" : "স্টক শেষ"} · {p.unit}</div>
                {cart[p.id] > 0 ? (
                  <span className="qty" style={{ marginTop: 8 }}>
                    <button onClick={() => setQty(p, cart[p.id] - 1)}>−</button>
                    <input value={bn(cart[p.id])} readOnly />
                    <button onClick={() => setQty(p, cart[p.id] + 1)}>+</button>
                  </span>
                ) : (
                  <button className="btn sm" style={{ marginTop: 8, width: "100%" }} disabled={p.stock <= 0} onClick={() => setQty(p, 1)}>➕ কার্টে যোগ</button>
                )}
              </div>
            ))}
            {!list.length && <div className="empty">কোনো পণ্য পাওয়া যায়নি</div>}
          </div>
          <div className="card">
            <h3>🛒 আপনার অর্ডার</h3>
            {!lines.length && <div className="empty">পণ্যে “কার্টে যোগ” চাপুন</div>}
            {lines.map((l) => (
              <div className="total-line" key={l.p.id}><span>{l.p.name} × {bn(l.qty)}</span><b>{money(l.qty * l.p.price)}</b></div>
            ))}
            {!!lines.length && <>
              <div className="total-line"><span>সাবটোটাল</span><span>{money(subtotal)}</span></div>
              <div className="total-line"><span>ডেলিভারি চার্জ</span><span>{delivery ? money(delivery) : "ফ্রি"}</span></div>
              <div className="total-line grand"><span>সর্বমোট</span><span>{money(total)}</span></div>
              <div className="fgrid" style={{ marginTop: 12 }}>
                <div><label>আপনার নাম</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div><label>মোবাইল</label><input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                <div className="full"><label>ডেলিভারির ঠিকানা</label><input value={address} onChange={(e) => setAddress(e.target.value)} /></div>
              </div>
              <button className="btn" style={{ width: "100%", padding: 15, fontSize: 17, marginTop: 14 }} onClick={order}>💬 WhatsApp-এ অর্ডার পাঠান</button>
              <p className="muted">অর্ডার পাঠালে দোকান থেকে WhatsApp-এ নিশ্চিত করা হবে। টাকা ডেলিভারির সময় দিলেই হবে।</p>
            </>}
          </div>
        </div>
      </main>
    </div>
  );
}
