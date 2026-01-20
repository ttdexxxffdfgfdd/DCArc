import type { Metadata } from "next";
export const dynamic = "force-dynamic";


export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APPNAMEAPP,
  description: process.env.NEXT_PUBLIC_APPDES,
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
