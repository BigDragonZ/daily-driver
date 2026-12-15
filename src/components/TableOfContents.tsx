import { useEffect, useState } from 'react';

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

interface TocGroup {
  key: string;
  items: TocItem[];
}

function groupTocItems(items: TocItem[]): TocGroup[] {
  const groups: TocGroup[] = [];
  for (const item of items) {
    if (item.level === 2 || groups.length === 0) {
      groups.push({ key: item.id, items: [item] });
    } else {
      groups[groups.length - 1].items.push(item);
    }
  }
  return groups;
}

function toHeadingId(text: string, index: number): string {
  const slug = text
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[\\/:*?"<>|#%{}^~[\]`;!@&=+$,()、。！？：；]/g, '');
  return slug || `section-${index + 1}`;
}

export function TableOfContents({
  contentElement,
  contentKey,
  variant = 'card',
}: {
  contentElement: HTMLElement | null;
  contentKey: string;
  variant?: 'card' | 'sidebar';
}) {
  const [items, setItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!contentElement) return;
    const headings = Array.from(contentElement.querySelectorAll<HTMLHeadingElement>('h2, h3'));
    const nextItems = headings.map((heading, index): TocItem => {
      const text = heading.textContent?.trim() ?? '';
      const id = heading.id || toHeadingId(text, index);
      heading.id = id;
      return { id, text, level: heading.tagName === 'H2' ? 2 : 3 };
    });
    setItems(nextItems);
    setActiveId(nextItems[0]?.id ?? null);
    setMobileOpen(false);
  }, [contentElement, contentKey]);

  useEffect(() => {
    if (items.length === 0) return;
    let frame = 0;

    const updateActive = () => {
      frame = 0;
      const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      const threshold = headerBottom + 48;
      let currentId = items[0]?.id ?? null;
      for (const item of items) {
        const element = document.getElementById(item.id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= threshold) {
          currentId = item.id;
        } else {
          break;
        }
      }
      setActiveId(currentId);
    };

    const scheduleUpdate = () => {
      if (frame === 0) frame = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [items]);

  if (items.length === 0) return null;

  const groups = groupTocItems(items);

  const renderLink = (item: TocItem) => {
    const isActive = item.id === activeId;
    return (
      <a
        href={`#${item.id}`}
        aria-current={isActive ? 'location' : undefined}
        onClick={(event) => {
          event.preventDefault();
          setActiveId(item.id);
          setMobileOpen(false);
          window.history.pushState(null, '', `#${item.id}`);
          const target = document.getElementById(item.id);
          if (!target || typeof target.scrollIntoView !== 'function') return;
          const reduceMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }}
        className={`block border-l-2 py-0.5 pl-3 text-sm leading-relaxed transition-colors ${
          isActive
            ? 'border-amber font-medium text-amber'
            : 'border-transparent text-ink-soft hover:border-rule hover:text-ink'
        }`}
      >
        {item.text}
      </a>
    );
  };

  if (variant === 'sidebar') {
    return (
      <nav aria-label="本文目录" className="mt-10 border-t border-rule pt-6">
        <p className="text-xs font-medium tracking-[0.15em] text-ink-muted">本文目录</p>
        <ul className="mt-3 space-y-3">
          {groups.map((group) => (
            <li key={group.key}>
              <ul className="space-y-1.5">
                {group.items.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
                    {renderLink(item)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="本文目录" className="border-y border-rule bg-paper-raised px-5 py-4">
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls="entry-toc-list"
        onClick={() => setMobileOpen((open) => !open)}
        className="flex w-full cursor-pointer items-center justify-between text-xs font-medium tracking-[0.15em] text-ink-muted"
      >
        <span>本文目录 · {items.length}</span>
        <span aria-hidden="true">{mobileOpen ? '−' : '+'}</span>
      </button>
      {mobileOpen && (
        <ul id="entry-toc-list" className="mt-3 space-y-3">
          {groups.map((group) => (
            <li key={group.key}>
              <ul className="space-y-1.5">
                {group.items.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
                    {renderLink(item)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
