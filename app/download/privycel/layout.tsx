import type { Metadata } from "next";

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

export default function DownloadLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
