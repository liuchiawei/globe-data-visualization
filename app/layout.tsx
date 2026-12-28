import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const notoSansTc = Noto_Sans_TC({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JICA 海外協力隊派遣實績",
  description: "以 3D 地球視覺化日本派往各國的 JICA 海外協力隊人數、流向與國家差異。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${notoSansTc.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#071018] font-sans text-slate-100">{children}</body>
    </html>
  );
}
