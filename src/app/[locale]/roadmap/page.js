import { redirect, notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
export async function generateMetadata({ params }) { return pageMetadata(params, 'home'); }
export default async function Page({ params }) {
  const { locale } = await params;
  if (!['en', 'vi'].includes(locale)) notFound();
  redirect('/' + locale);
}
