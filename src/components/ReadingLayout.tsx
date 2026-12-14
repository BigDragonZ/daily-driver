import type { ReactNode } from 'react';
import type { EntryMeta } from '../learning/domain/entry';

interface ReadingLayoutProps {
  meta: EntryMeta;
  children: ReactNode;
}

export function ReadingLayout({ meta, children }: ReadingLayoutProps) {
  return (
    <article className="mx-auto w-full max-w-[44rem]">
      <header className="border-b border-rule pb-8">
        <time dateTime={meta.date} className="block text-xs tracking-[0.2em] text-ink-muted">
          {meta.date}
        </time>
        <h1 className="mt-4 font-serif text-3xl leading-snug font-semibold tracking-wide text-ink sm:text-4xl">
          {meta.title}
        </h1>
      </header>
      <div className="reading-body mt-10">{children}</div>
    </article>
  );
}
