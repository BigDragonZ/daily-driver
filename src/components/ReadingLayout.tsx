import { useState, type ReactNode } from 'react';
import type { EntryMeta } from '../learning/domain/entry';
import { TableOfContents } from './TableOfContents';

interface ReadingLayoutProps {
  meta: EntryMeta;
  children: ReactNode;
}

export function ReadingLayout({ meta, children }: ReadingLayoutProps) {
  const [articleElement, setArticleElement] = useState<HTMLDivElement | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-5xl gap-10">
      <aside className="hidden w-44 shrink-0 xl:block">
        <div
          className="sticky overflow-y-auto [scrollbar-width:none] hover:[scrollbar-width:thin] [&::-webkit-scrollbar]:hidden"
          style={{
            top: 'calc(var(--shell-header-height, 0px) + 3rem)',
            maxHeight: 'calc(100dvh - var(--shell-header-height, 0px) - 6rem)',
          }}
        >
          <TableOfContents contentElement={articleElement} contentKey={meta.id} variant="sidebar" />
        </div>
      </aside>

      <article className="w-full max-w-[44rem]">
        <header className="border-b border-rule pb-8">
          <time dateTime={meta.date} className="block text-xs tracking-[0.2em] text-ink-muted">
            {meta.date}
          </time>
          <h1 className="mt-4 font-serif text-3xl leading-snug font-semibold tracking-wide text-ink sm:text-4xl">
            {meta.title}
          </h1>
        </header>
        <div className="mt-8 xl:hidden">
          <TableOfContents contentElement={articleElement} contentKey={meta.id} variant="card" />
        </div>
        <div ref={setArticleElement} className="reading-body mt-10">
          {children}
        </div>
      </article>
    </div>
  );
}
