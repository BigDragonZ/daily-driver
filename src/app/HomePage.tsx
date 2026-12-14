export function HomePage() {
  return (
    <section className="mx-auto flex min-h-[55vh] max-w-2xl flex-col justify-center py-8">
      <p className="text-xs uppercase tracking-[0.3em] text-amber">Field Notes</p>
      <h1 className="mt-6 font-serif text-3xl leading-relaxed font-semibold text-ink sm:text-4xl sm:leading-relaxed">
        从顶部或左侧选择一个知识领域开始学习
      </h1>
      <p className="mt-6 text-sm leading-7 text-ink-muted">导航会随每日学习逐渐生长。</p>
    </section>
  );
}
