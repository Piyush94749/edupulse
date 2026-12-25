import "./globals.css";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "EDUPULSE",
  description: "Free exam preparation for Class 11, Class 12, IOE and CEE.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main id="app">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
