import { pageMetadata } from "@/lib/seo";
import { renderPage } from "@/lib/render-page";
import data from "@/data/curriculum.json";
export function generateStaticParams() {
  return ["vi", "en"].flatMap((locale) =>
    data.phases.map((p) => ({ locale, phase: p.slug })),
  );
}
export async function generateMetadata({ params }) {
  return pageMetadata(params, "phase");
}
export default async function Page({ params }) {
  return renderPage(params, "phase");
}
