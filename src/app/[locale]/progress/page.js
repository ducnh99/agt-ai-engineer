import { pageMetadata } from "@/lib/seo";
import { redirect, notFound } from "next/navigation";
export async function generateMetadata({ params }) {
  return pageMetadata(params, "progress");
}
export default async function Page({ params }) {
  const { locale } = await params;
  if (!["vi", "en"].includes(locale)) notFound();
  redirect(`/${locale}/profile`);
}
