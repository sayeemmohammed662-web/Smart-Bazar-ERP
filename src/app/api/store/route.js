import { NextResponse } from "next/server";
import { readState } from "../../../lib/db";
export const dynamic = "force-dynamic";
// পাবলিক অনলাইন স্টোর: শুধু দোকানের নাম-যোগাযোগ আর অনলাইনে রাখা পণ্য যায়,
// হিসাবের কোনো তথ্য (বাকি, কেনা দাম, কাস্টমার) বাইরে যায় না।
export async function GET() {
  try {
    const d = await readState();
    const s = d.settings || {};
    if (s.storeEnabled === false) return NextResponse.json({ enabled: false, shop: s.shop || "" });
    return NextResponse.json({
      enabled: true,
      shop: s.shop, tagline: s.tagline, address: s.address, phone: s.phone,
      logo: s.logo, logoImage: s.logoImage, currency: s.currency || "৳",
      desc: s.storeDesc || "", whatsapp: s.storeWhatsapp || s.phone || "",
      deliveryCharge: Number(s.deliveryCharge) || 0,
      minOrder: Number(s.minOrder) || 0,
      freeDeliveryOver: Number(s.freeDeliveryOver) || 0,
      theme: s.theme || "green",
      products: (d.products || []).filter((p) => p.online !== false).map((p) => ({
        id: p.id, name: p.name, cat: p.cat, brand: p.brand || "", price: p.price,
        mrp: p.mrp ?? p.price, stock: p.stock, unit: p.unit,
      })),
    });
  } catch (e) {
    return NextResponse.json({ error: "স্টোর লোড হয়নি, পরে আবার চেষ্টা করুন।" }, { status: 500 });
  }
}
