import type { Metadata, Viewport } from "next";
import { Alexandria, Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: "Respect Taw | ريسبكت تاو",
  description:
    "الموقع الرسمي لسيرفر Respect Taw للرول بلاي مع واجهة عربية احترافية، قوانين مرتبة، قائمة استريمرز، ولوحة تحكم متكاملة.",
};

export const viewport: Viewport = {
  themeColor: "#090611",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${alexandria.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
