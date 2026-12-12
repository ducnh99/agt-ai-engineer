import { pageMetadata } from "@/lib/seo";
import { renderPage } from "@/lib/render-page";
import data from "@/data/curriculum.json";
export function generateStaticParams() {
  return ["vi", "en"].flatMap((locale) =>
    data.lessons.map((l) => ({ locale, phase: l.phase, lesson: l.slug })),
  );
}
export async function generateMetadata({ params }) {
  return pageMetadata(params, "lesson");
}
export default async function Page({ params }) {
  return renderPage(params, "lesson");
}
