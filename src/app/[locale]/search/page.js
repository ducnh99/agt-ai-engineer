import { pageMetadata } from '@/lib/seo';
import { renderLearningPage } from '@/lib/learning-pages';
export async function generateMetadata({params}) { return pageMetadata(params,'search'); }
export default async function Page({params}) { return renderLearningPage(params,'search'); }
