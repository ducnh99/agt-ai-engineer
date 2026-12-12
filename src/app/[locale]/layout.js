import "../globals.css";
import { notFound } from "next/navigation";
import { inter } from "@/lib/fonts";
import { site, siteName } from "@/lib/site.mjs";
export const metadata = {
  metadataBase: new URL(site.origin),
  applicationName: siteName,
  title: {
    default: "AI Engineer — Learn. Build. Grow.",
    template: "%s | AI Engineer",
  },
  description: "Learn AI Engineering with practical lessons, projects, and verified learning resources.",
  robots: { index: site.indexable, follow: true },
  ...(site.verification ? { verification: { google: site.verification } } : {}),
};
export function generateStaticParams() {
  return [{ locale: "vi" }, { locale: "en" }];
}
export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;
  if (!["vi", "en"].includes(locale)) notFound();
  return (
    <html lang={locale} className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
