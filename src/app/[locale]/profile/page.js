import { pageMetadata } from "@/lib/seo";
import { renderPage } from "@/lib/render-page";
export async function generateMetadata({ params }) {
  return pageMetadata(params, "profile");
}
export default async function Page({ params }) {
  return renderPage(params, "profile");
}
