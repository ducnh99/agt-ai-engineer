import { pageMetadata } from "@/lib/seo";
import { renderPage } from "@/lib/render-page";
export function generateStaticParams() {
  return [{ locale: "vi" }, { locale: "en" }];
}
export async function generateMetadata({ params }) {
  return pageMetadata(params, "home");
}
export default async function Page({ params }) {
  return renderPage(params, "home");
}
