import "../globals.css";
import { inter } from "@/lib/fonts";
import { site } from "@/lib/site.mjs";
export const metadata = { metadataBase: new URL(site.origin), robots: { index: false, follow: true } };
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
