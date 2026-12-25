import "./globals.css";
export const metadata = { title: "স্মার্ট বাজার — সুপার মার্কেট ERP", description: "পণ্য, স্টক, POS বিক্রি, কেনা, বাকি, বেতন, খরচ ও লাভ-ক্ষতি রিপোর্ট — সব এক জায়গায়" };
export const viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({ children }) {
  return <html lang="bn"><body>{children}</body></html>;
}
