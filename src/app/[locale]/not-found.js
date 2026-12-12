import Link from "next/link";
export default function NotFound() {
  return (
    <main className="not-found">
      <span className="brand-mark">ai</span>
      <h1>404</h1>
      <p>Không tìm thấy trang · Page not found</p>
      <Link className="button primary" href="/en">
        Về trang chủ / Go home →
      </Link>
    </main>
  );
}
