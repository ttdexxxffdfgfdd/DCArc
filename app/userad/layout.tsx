import type { Metadata } from "next";
import Script from "next/script";

export const dynamic = "force-dynamic";


export const metadata: Metadata = {
  title: "chatsdash",
  description: "Lets Message",
};

export default function DownloadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* OneSignal SDK (client-only) */}
      
      {children}
    </>
  );
}
