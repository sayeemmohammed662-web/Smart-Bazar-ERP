// স্মার্ট বাজার — ডেমো ডাটা (প্রথম চালুতে সার্ভারে সিড হয়)
function d(offset) { const t = new Date(); t.setDate(t.getDate() + offset); return t.toISOString().slice(0, 10); }
let n = 1000; const id = (p) => p + (++n);

export function seedState() {
  const products = [
    ["মিনিকেট চাল ৫ কেজি", "চাল-ডাল", "880100100101", 340, 385, 64, "প্যাকেট", 180],
    ["নাজিরশাইল চাল ১ কেজি", "চাল-ডাল", "880100100102", 72, 85, 120, "কেজি", 150],
    ["মসুর ডাল ১ কেজি", "চাল-ডাল", "880100100103", 118, 135, 48, "কেজি", 120],
    ["সয়াবিন তেল ৫ লিটার", "তেল-ঘি", "880100100104", 820, 895, 36, "বোতল", 240],
    ["সয়াবিন তেল ১ লিটার", "তেল-ঘি", "880100100105", 168, 185, 8, "বোতল", 200],
    ["চিনি ১ কেজি", "মুদি", "880100100106", 112, 125, 90, "কেজি", 300],
    ["আটা ২ কেজি", "মুদি", "880100100107", 96, 110, 55, "প্যাকেট", 90],
    ["লবণ ১ কেজি", "মুদি", "880100100108", 34, 42, 140, "প্যাকেট", 365],
    ["ডিম ১ ডজন", "ডিম-দুধ", "880100100109", 132, 150, 42, "ডজন", 12],
    ["তরল দুধ ১ লিটার", "ডিম-দুধ", "880100100110", 82, 95, 6, "প্যাকেট", 5],
    ["গুঁড়া দুধ ৫০০ গ্রাম", "ডিম-দুধ", "880100100111", 385, 430, 22, "প্যাকেট", 200],
    ["চা পাতা ৪০০ গ্রাম", "পানীয়", "880100100112", 195, 225, 30, "প্যাকেট", 160],
    ["কফি ১০০ গ্রাম", "পানীয়", "880100100113", 240, 280, 14, "জার", 25],
    ["বিস্কুট ফ্যামিলি প্যাক", "স্ন্যাকস", "880100100114", 68, 80, 75, "প্যাকেট", 60],
    ["চানাচুর ৩০০ গ্রাম", "স্ন্যাকস", "880100100115", 72, 90, 40, "প্যাকেট", 18],
    ["সাবান (গায়ে মাখা)", "প্রসাধনী", "880100100116", 52, 65, 110, "পিস", 400],
    ["শ্যাম্পু ৩৪০ মিলি", "প্রসাধনী", "880100100117", 210, 250, 18, "বোতল", 300],
    ["ডিটারজেন্ট পাউডার ১ কেজি", "পরিষ্কার", "880100100118", 145, 170, 33, "প্যাকেট", 350],
    ["টিস্যু বক্স", "পরিষ্কার", "880100100119", 55, 70, 60, "বক্স", 500],
    ["মুরগি ফ্রোজেন ১ কেজি", "মাংস-মাছ", "880100100120", 285, 330, 16, "কেজি", 45],
    ["রুই মাছ ফ্রোজেন ১ কেজি", "মাংস-মাছ", "880100100121", 340, 395, 9, "কেজি", 9],
    ["আলু ১ কেজি", "সবজি-ফল", "880100100122", 38, 50, 85, "কেজি", 20],
    ["পেঁয়াজ ১ কেজি", "সবজি-ফল", "880100100123", 78, 95, 70, "কেজি", 30],
    ["কলা ১ ডজন", "সবজি-ফল", "880100100124", 95, 120, 25, "ডজন", 4],
    ["টমেটো", "সবজি-ফল", "880100100125", 45, 65, 60, "কেজি", 7],
    ["বেগুন", "সবজি-ফল", "880100100126", 40, 60, 45, "কেজি", 6],
    ["কাঁচা মরিচ", "সবজি-ফল", "880100100127", 90, 140, 20, "কেজি", 5],
    ["আদা", "সবজি-ফল", "880100100128", 150, 210, 30, "কেজি", 25],
    ["রসুন", "সবজি-ফল", "880100100129", 160, 220, 28, "কেজি", 40],
    ["আপেল", "সবজি-ফল", "880100100130", 210, 280, 35, "কেজি", 18],
    ["কমলা", "সবজি-ফল", "880100100131", 140, 190, 40, "কেজি", 14],
    ["শসা", "সবজি-ফল", "880100100132", 35, 55, 50, "কেজি", 6],
  ].map(([name, cat, barcode, cost, price, stock, unit, exp], i) => ({
    id: id("p"), name, cat, barcode, cost, price, stock, unit, expiry: d(exp), low: 10,
    weighed: (cat === "সবজি-ফল" || cat === "মাংস-মাছ") && unit === "কেজি",
    plu: (cat === "সবজি-ফল" || cat === "মাংস-মাছ") && unit === "কেজি" ? String(101 + i) : "",
    favourite: i < 6 || cat === "সবজি-ফল",
    offerPrice: i === 3 ? 845 : i === 13 ? 72 : i === 21 ? 45 : "",
    offerText: i === 3 || i === 13 || i === 21 ? "আজকের অফার" : "",
    buyQty: i === 15 ? 2 : "", freeQty: i === 15 ? 1 : "",
  }));
  const P = (i) => products[i];
  const suppliers = [
    { id: id("s"), name: "ঢাকা হোলসেল ট্রেডার্স", phone: "01711000001", address: "কারওয়ান বাজার, ঢাকা", due: 18500 },
    { id: id("s"), name: "চট্টগ্রাম ফুড সাপ্লাই", phone: "01811000002", address: "খাতুনগঞ্জ, চট্টগ্রাম", due: 7200 },
    { id: id("s"), name: "নূর ডেইরি অ্যান্ড ফার্ম", phone: "01911000003", address: "হাটহাজারী, চট্টগ্রাম", due: 0 },
    { id: id("s"), name: "সিটি কনজিউমার ডিস্ট্রিবিউশন", phone: "01611000004", address: "মেখল, হাটহাজারী", due: 4300 },
  ];
  const customers = [
    { id: id("c"), name: "আব্দুল করিম", phone: "01722000001", address: "মেখল বাজার", due: 1250, points: 86 },
    { id: id("c"), name: "ফাতেমা বেগম", phone: "01822000002", address: "হাটহাজারী সদর", due: 640, points: 54 },
    { id: id("c"), name: "রফিকুল ইসলাম", phone: "01922000003", address: "চারিয়া", due: 0, points: 120 },
    { id: id("c"), name: "নাসরিন আক্তার", phone: "01622000004", address: "মেখল", due: 2100, points: 33 },
    { id: id("c"), name: "হোটেল আল-মদিনা", phone: "01522000005", address: "হাটহাজারী বাসস্ট্যান্ড", due: 5400, points: 210 },
  ];
  const employees = [
    { id: id("e"), name: "মোহাম্মদ সায়েম", role: "মালিক / ম্যানেজার", phone: "01733000001", salary: 35000, joined: d(-720) },
    { id: id("e"), name: "আরিফ হোসেন", role: "ক্যাশিয়ার", phone: "01833000002", salary: 18000, joined: d(-400) },
    { id: id("e"), name: "তানভীর আহমেদ", role: "সেলসম্যান", phone: "01933000003", salary: 15000, joined: d(-260) },
    { id: id("e"), name: "সুমন আলী", role: "গুদাম ও ডেলিভারি", phone: "01633000004", salary: 14000, joined: d(-180) },
  ];
  const mkSale = (off, cust, items, pay, paidRatio = 1) => {
    const lines = items.map(([pi, qty]) => ({ pid: P(pi).id, name: P(pi).name, unit: P(pi).unit, qty, price: P(pi).price, cost: P(pi).cost }));
    const total = lines.reduce((a, l) => a + l.qty * l.price, 0);
    const paid = Math.round(total * paidRatio);
    return { id: id("inv"), no: "INV-" + (1000 + n), date: d(off), customerId: cust ? cust.id : "", customer: cust ? cust.name : "সাধারণ ক্রেতা", customerPhone: cust ? cust.phone : "", customerAddress: cust ? cust.address : "", items: lines, subtotal: total, discount: 0, vat: 0, total, paid, due: total - paid, payType: total - paid > 0 ? "ক্রেডিট" : "ক্যাশ", pay };
  };
  const sales = [
    mkSale(0, customers[0], [[0, 1], [3, 1], [8, 2]], "নগদ"),
    mkSale(0, null, [[4, 2], [5, 1], [13, 3]], "বিকাশ"),
    mkSale(0, customers[4], [[1, 10], [21, 5], [22, 5]], "বাকি", 0.4),
    mkSale(-1, customers[1], [[9, 2], [8, 1], [23, 1]], "নগদ"),
    mkSale(-1, null, [[6, 1], [7, 2], [17, 1]], "কার্ড"),
    mkSale(-2, customers[2], [[2, 2], [11, 1], [15, 4]], "নগদ"),
    mkSale(-3, null, [[19, 2], [20, 1], [21, 3]], "বিকাশ"),
    mkSale(-4, customers[3], [[0, 1], [10, 1]], "বাকি", 0.5),
    mkSale(-5, null, [[3, 1], [12, 1], [14, 2]], "নগদ"),
    mkSale(-6, customers[0], [[16, 1], [18, 2], [13, 2]], "নগদ"),
  ];
  const purchases = [
    { id: id("pur"), no: "PUR-1001", date: d(-2), supplierId: suppliers[0].id, supplier: suppliers[0].name, items: [{ pid: P(0).id, name: P(0).name, unit: P(0).unit, qty: 30, cost: 340, total: 10200 }, { pid: P(3).id, name: P(3).name, unit: P(3).unit, qty: 20, cost: 820, total: 16400 }], subtotal: 26600, discount: 0, total: 26600, paid: 15000, due: 11600, prevDue: 6900, dueAfter: 18500, payType: "ক্রেডিট", payMethod: "ব্যাংক", supplierPhone: suppliers[0].phone, supplierAddress: suppliers[0].address },
    { id: id("pur"), no: "PUR-1002", date: d(-4), supplierId: suppliers[1].id, supplier: suppliers[1].name, items: [{ pid: P(11).id, name: P(11).name, unit: P(11).unit, qty: 24, cost: 195, total: 4680 }, { pid: P(13).id, name: P(13).name, unit: P(13).unit, qty: 50, cost: 68, total: 3400 }], subtotal: 8080, discount: 0, total: 8080, paid: 8080, due: 0, prevDue: 7200, dueAfter: 7200, payType: "ক্যাশ", payMethod: "নগদ", supplierPhone: suppliers[1].phone, supplierAddress: suppliers[1].address },
    { id: id("pur"), no: "PUR-1003", date: d(-1), supplierId: suppliers[2].id, supplier: suppliers[2].name, items: [{ pid: P(8).id, name: P(8).name, unit: P(8).unit, qty: 40, cost: 132, total: 5280 }, { pid: P(9).id, name: P(9).name, unit: P(9).unit, qty: 30, cost: 82, total: 2460 }], subtotal: 7740, discount: 0, total: 7740, paid: 7740, due: 0, prevDue: 0, dueAfter: 0, payType: "ক্যাশ", payMethod: "নগদ", supplierPhone: suppliers[2].phone, supplierAddress: suppliers[2].address },
    { id: id("pur"), no: "PUR-1004", date: d(-3), supplierId: suppliers[3].id, supplier: suppliers[3].name, items: [{ pid: P(16).id, name: P(16).name, unit: P(16).unit, qty: 20, cost: 215, total: 4300 }], subtotal: 4300, discount: 0, total: 4300, paid: 0, due: 4300, prevDue: 0, dueAfter: 4300, payType: "ক্রেডিট", payMethod: "নগদ", supplierPhone: suppliers[3].phone, supplierAddress: suppliers[3].address },
  ];
  const expenses = [
    { id: id("x"), date: d(0), cat: "পরিবহন", note: "পণ্য আনার ভ্যান ভাড়া", amount: 650 },
    { id: id("x"), date: d(-1), cat: "বিদ্যুৎ বিল", note: "দোকানের বিদ্যুৎ", amount: 4200 },
    { id: id("x"), date: d(-3), cat: "দোকান ভাড়া", note: "মাসিক ভাড়া", amount: 18000 },
    { id: id("x"), date: d(-5), cat: "প্যাকেজিং", note: "শপিং ব্যাগ ও প্যাকেট", amount: 1100 },
    { id: id("x"), date: d(-6), cat: "ইন্টারনেট", note: "ব্রডব্যান্ড বিল", amount: 800 },
  ];
  const month = d(-15).slice(0, 7);
  const salaryPayments = employees.slice(1).map((e) => ({ id: id("sal"), date: d(-15), empId: e.id, name: e.name, month, amount: e.salary, note: "মাসিক বেতন" }));
  const payments = [
    { id: id("pay"), date: d(-1), type: "কাস্টমার বাকি আদায়", party: customers[0].name, amount: 500, note: "আংশিক পরিশোধ" },
    { id: id("pay"), date: d(-2), type: "সাপ্লায়ার পরিশোধ", party: suppliers[0].name, amount: 10000, note: "ব্যাংক ট্রান্সফার" },
  ];
  const quotations = [
    { id: id("quo"), no: "QUO-1001", date: d(-1), validTill: d(14), customerId: customers[4].id, customer: customers[4].name, phone: customers[4].phone, address: customers[4].address, items: [{ pid: P(0).id, name: P(0).name, unit: P(0).unit, qty: 20, price: 375, cost: P(0).cost }, { pid: P(3).id, name: P(3).name, unit: P(3).unit, qty: 10, price: 875, cost: P(3).cost }, { pid: P(8).id, name: P(8).name, unit: P(8).unit, qty: 30, price: 145, cost: P(8).cost }], discount: 500, vat: 0, total: 20 * 375 + 10 * 875 + 30 * 145 - 500, status: "পাঠানো", note: "হোটেলের মাসিক বাজারের কোটেশন" },
    { id: id("quo"), no: "QUO-1002", date: d(0), validTill: d(7), customerId: "", customer: "মাদরাসা ক্যান্টিন", phone: "01799000001", address: "হাটহাজারী", items: [{ pid: P(1).id, name: P(1).name, unit: P(1).unit, qty: 50, price: 82, cost: P(1).cost }, { pid: P(21).id, name: P(21).name, unit: P(21).unit, qty: 40, price: 48, cost: P(21).cost }], discount: 0, vat: 0, total: 50 * 82 + 40 * 48, status: "খসড়া", note: "" },
  ];
  const accounts = [
    { id: id("acc"), name: "নগদ ক্যাশ", type: "নগদ", opening: 25000 },
    { id: id("acc"), name: "বিকাশ", type: "মোবাইল ব্যাংকিং", opening: 8500 },
    { id: id("acc"), name: "ব্যাংক অ্যাকাউন্ট", type: "ব্যাংক", opening: 120000 },
  ];
  const cashEntries = [
    { id: id("cash"), date: d(0), accountId: accounts[0].id, kind: "জমা", cat: "বিক্রি", party: "দোকান বিক্রি", amount: 12450, note: "আজকের নগদ বিক্রি" },
    { id: id("cash"), date: d(-1), accountId: accounts[1].id, kind: "জমা", cat: "বিক্রি", party: "বিকাশ বিক্রি", amount: 3200, note: "" },
    { id: id("cash"), date: d(-1), accountId: accounts[0].id, kind: "খরচ", cat: "পরিবহন", party: "ভ্যান ভাড়া", amount: 650, note: "" },
    { id: id("cash"), date: d(-2), accountId: accounts[2].id, kind: "খরচ", cat: "সাপ্লায়ার পরিশোধ", party: suppliers[0].name, amount: 10000, note: "ব্যাংক ট্রান্সফার" },
  ];
  const returns = [
    { id: id("ret"), no: "RET-1001", date: d(-2), type: "বিক্রি ফেরত", party: customers[1].name, customerId: customers[1].id, supplierId: "", items: [{ pid: P(14).id, name: P(14).name, unit: P(14).unit, qty: 1, price: 90 }], total: 90, refund: 90, reason: "প্যাকেট ছেঁড়া ছিল" },
  ];
  const stockMoves = [
    { id: id("stk"), date: d(-1), pid: P(0).id, name: P(0).name, qty: 30, kind: "পারচেস", note: "ঢাকা হোলসেল ট্রেডার্স" },
    { id: id("stk"), date: d(0), pid: P(0).id, name: P(0).name, qty: -1, kind: "বিক্রি", note: "POS বিল" },
    { id: id("stk"), date: d(-2), pid: P(14).id, name: P(14).name, qty: 1, kind: "বিক্রি ফেরত", note: "প্যাকেট ছেঁড়া" },
  ];
  const orders = [
    { id: id("ord"), no: "SO-1001", type: "বিক্রি অর্ডার", date: d(0), deliveryDate: d(2), partyId: customers[4].id, party: customers[4].name, phone: customers[4].phone, address: customers[4].address, items: [{ pid: P(0).id, name: P(0).name, unit: P(0).unit, qty: 10, price: 380, cost: P(0).cost }, { pid: P(8).id, name: P(8).name, unit: P(8).unit, qty: 20, price: 145, cost: P(8).cost }], discount: 0, advance: 2000, total: 10 * 380 + 20 * 145, status: "চলমান", note: "হোটেলের সাপ্তাহিক অর্ডার" },
    { id: id("ord"), no: "PO-1001", type: "পারচেস অর্ডার", date: d(-1), deliveryDate: d(3), partyId: suppliers[0].id, party: suppliers[0].name, phone: suppliers[0].phone, address: suppliers[0].address, items: [{ pid: P(3).id, name: P(3).name, unit: P(3).unit, qty: 15, price: 820, cost: P(3).cost }], discount: 0, advance: 0, total: 15 * 820, status: "নতুন", note: "" },
  ];
  const cheques = [
    { id: id("chq"), kind: "পাওয়া চেক", party: customers[4].name, bank: "ইসলামী ব্যাংক", number: "CD-458921", date: d(-2), dueDate: d(5), amount: 5400, status: "অপেক্ষমাণ", accountId: accounts[2].id, note: "বাকি পরিশোধ" },
    { id: id("chq"), kind: "দেওয়া চেক", party: suppliers[0].name, bank: "ইসলামী ব্যাংক", number: "CD-112233", date: d(-4), dueDate: d(10), amount: 10000, status: "অপেক্ষমাণ", accountId: accounts[2].id, note: "পারচেসের বাকি" },
  ];
  return {
    settings: {
      shop: "স্মার্ট বাজার", tagline: "সুপার মার্কেট", address: "মেখল বাজার, হাটহাজারী, চট্টগ্রাম",
      phone: "01700-000000", email: "", website: "", license: "", currency: "৳", vat: 0,
      footer: "ধন্যবাদ! আবার আসবেন।", theme: "green", logo: "🛒", logoImage: "",
      paymentInfo: "বিকাশ/নগদ: 01700-000000", terms: "বিক্রিত পণ্য ৭ দিনের মধ্যে ফেরতযোগ্য (রসিদসহ)।",
      quoteTerms: "কোটেশনের দাম মেয়াদ পর্যন্ত প্রযোজ্য। ডেলিভারি চার্জ আলাদা হতে পারে।",
      defaultLow: 10, pointsRate: 100,
      categories: "চাল-ডাল, তেল-ঘি, মুদি, ডিম-দুধ, মাংস-মাছ, সবজি-ফল, পানীয়, স্ন্যাকস, প্রসাধনী, পরিষ্কার, অন্যান্য",
      units: "পিস, কেজি, গ্রাম, লিটার, প্যাকেট, বোতল, ডজন, বক্স, জার",
      expCats: "দোকান ভাড়া, বিদ্যুৎ বিল, পরিবহন, প্যাকেজিং, ইন্টারনেট, মেরামত, বিজ্ঞাপন, অন্যান্য",
      trn: "", partyTrn: true, partyGrouping: true, partyShipping: true, loyaltyPoints: true,
      partyGroups: "খুচরা, পাইকারি, হোটেল-রেস্টুরেন্ট, প্রতিষ্ঠান, VIP",
      partyExtraFields: "", itemExtraFields: "",
      invCurrency: "", showBalanceDue: true, showPaidStamp: true, showTotalQty: false,
      qtyUnitSeparate: false, taxInvoice: true, invNoPrefix: "INV-", invNoStart: 10001,
      invNoAuto: true, dueTerms: "পাওয়ার সাথে সাথে (Due on receipt)", dueDays: 0,
      storeEnabled: true, storeDesc: "ঘরে বসে অর্ডার করুন, WhatsApp-এ নিশ্চিত করা হবে।",
      storeWhatsapp: "", counterNo: 1, cashierName: "", barcodePrefix: "880", deliveryCharge: 60, minOrder: 0, freeDeliveryOver: 1000,
    },
    products, suppliers, customers, employees, sales, purchases, expenses, salaryPayments, payments,
    quotations, accounts, cashEntries, returns, stockMoves, orders, cheques,
  };
}
