import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col justify-center py-8">
      <p className="text-xs uppercase tracking-[0.3em] text-amber">404</p>
      <h1 className="mt-6 font-serif text-3xl font-semibold text-ink">未找到该页面</h1>
      <p className="mt-4 text-sm leading-7 text-ink-muted">
        这个链接可能已移动，或对应的页面尚未生成。
      </p>
      <Link
        to="/"
        className="mt-8 w-fit border-b border-amber pb-1 text-sm text-amber transition-colors hover:text-ink"
      >
        返回首页
      </Link>
    </section>
  );
}
