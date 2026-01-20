import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APPNAMEAPP,
  description: process.env.NEXT_PUBLIC_APPDES,
  themeColor: "#ff007a",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: process.env.NEXT_PUBLIC_APPIMG,
    apple: process.env.NEXT_PUBLIC_APPIMG,
  },
  twitter: {
    card: "summary_large_image",
    title: process.env.NEXT_PUBLIC_APPNAMEAPP,
    description: "contact",
    images: [`${process.env.NEXT_PUBLIC_APPIMGURL}`],
  },
};

export default function DownloadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* ✅ Load Telegram WebApp SDK BEFORE your app runs */}
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="beforeInteractive"
      />

      {children}
    </>
  );
        }

