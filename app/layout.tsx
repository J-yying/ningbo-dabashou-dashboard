import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.URL ??
  "https://j-yying.github.io/ningbo-dabashou-dashboard";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "宁波搭把手｜可回收物回收驾驶舱",
  description: "宁波搭把手回收业务移动端经营数据看板",
  openGraph: {
    title: "宁波搭把手｜可回收物回收驾驶舱",
    description: "宁波搭把手回收业务移动端经营数据看板",
    type: "website",
    images: [
      {
        url: `${siteUrl}/og.png`,
        width: 800,
        height: 450,
        alt: "宁波搭把手可回收物回收驾驶舱",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "宁波搭把手｜可回收物回收驾驶舱",
    description: "宁波搭把手回收业务移动端经营数据看板",
    images: [`${siteUrl}/og.png`],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
