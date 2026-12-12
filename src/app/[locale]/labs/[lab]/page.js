import catalog from '@/data/labs.json';
import { pageMetadata } from '@/lib/seo';
import { renderLearningPage } from '@/lib/learning-pages';
export function generateStaticParams() { return catalog.map(item=>({lab:item.id})); }
export async function generateMetadata({params}) { return pageMetadata(params,'lab'); }
export default async function Page({params}) { return renderLearningPage(params,'lab'); }
