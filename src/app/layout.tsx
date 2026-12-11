import type { Metadata, Viewport } from "next";
import "./globals.css";
import { EnquiryProvider } from "@/components/enquiry-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCategories, getCompanies } from "@/lib/server-db";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SOREX — Industrial Products, Verified Suppliers",
    template: "%s | SOREX",
  },
  description:
    "Browse industrial pumps, valves, motors, bearings and fittings from verified suppliers. Compare price ranges and send a direct enquiry — no signup required.",
  keywords: ["industrial products", "pumps", "valves", "motors", "bearings", "suppliers", "enquiry"],
  openGraph: {
    siteName: "SOREX",
    type: "website",
    title: "SOREX — Industrial Products, Verified Suppliers",
    description: "Compare products from verified suppliers and send a direct enquiry.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [categories, companies] = await Promise.all([getCategories(), getCompanies()]);

  return (
    <html lang="en">
      <body>
        <EnquiryProvider>
          <SiteHeader categories={categories} supplierCount={companies.length} />
          <main className="min-h-[60vh]">{children}</main>
          <SiteFooter categories={categories.map((c) => ({ name: c.name, slug: c.slug }))} />
        </EnquiryProvider>
      </body>
    </html>
  );
}
