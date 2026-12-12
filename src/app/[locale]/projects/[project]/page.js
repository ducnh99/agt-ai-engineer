import catalog from '@/data/projects.json';
import { pageMetadata } from '@/lib/seo';
import { renderLearningPage } from '@/lib/learning-pages';
export function generateStaticParams() { return catalog.map(item=>({project:item.id})); }
export async function generateMetadata({params}) { return pageMetadata(params,'project'); }
export default async function Page({params}) { return renderLearningPage(params,'project'); }
