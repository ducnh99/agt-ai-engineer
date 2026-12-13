"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
/** Dense lists prefetch on pointer/keyboard intent, not merely when cards enter the viewport. */
export default function IntentLink({ href, children, ...props }) {
  const router=useRouter();
  const prefetch=()=>router.prefetch(href);
  return <Link {...props} href={href} prefetch={false} onMouseEnter={prefetch} onFocus={prefetch}>{children}</Link>;
}
