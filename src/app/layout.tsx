import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Beyblade: Metal Fight — 3D Battle Arena",
  description: "3D Browser Beyblade Battle Game featuring 16-Bey Tournament, PvP, and PvC from Metal Fusion through Shogun Steel",
  openGraph: {
    title: "Beyblade: Metal Fight — 3D Battle Arena",
    description: "3D Browser Beyblade Battle Game featuring 16-Bey Tournament, PvP, and PvC from Metal Fusion through Shogun Steel",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="antialiased min-h-screen bg-[#070b14] text-slate-100">
        {children}
      </body>
    </html>
  );
}
