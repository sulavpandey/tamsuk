import type { Metadata } from "next";
import { Noto_Serif_Devanagari } from "next/font/google";
import "./globals.css";

const nepali = Noto_Serif_Devanagari({ subsets: ["devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-nepali" });

export const metadata: Metadata = {
  title: "कपाली तमसुक | Nepal",
  description: "कपाली तमसुक भर्न, पूर्वावलोकन गर्न र प्रिन्ट गर्न मिल्ने नेपाली फारम।"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ne"><body className={nepali.variable}>{children}</body></html>;
}
