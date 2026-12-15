import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link, useMatch, useNavigate } from 'react-router-dom';
import { SidebarNavigation } from '../components/SidebarNavigation';
import { TopNavigation } from '../components/TopNavigation';
import type { NavigationNode } from '../learning/domain/navigation';
import type { LearningRepository } from '../learning/repository/learning-repository';

function findTopicPath(
  nodes: NavigationNode[],
  topicId: string,
  trail: NavigationNode[] = [],
): NavigationNode[] | null {
  for (const node of nodes) {
    const nextTrail = [...trail, node];
    if (node.id === topicId) return nextTrail;
    const found = findTopicPath(node.children, topicId, nextTrail);
    if (found) return found;
  }
  return null;
}

export function AppShell({
  repository,
  children,
}: {
  repository: LearningRepository;
  children: ReactNode;
}) {
  const nodes = repository.getNavigation().nodes;
  const entries = repository.listEntries();
  const entryMatch = useMatch('/learn/:entryId');
  const currentEntryId = entryMatch?.params.entryId;
  const navigate = useNavigate();
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const header = headerRef.current;
    if (!header || typeof ResizeObserver === 'undefined') return;
    const updateHeight = () => setHeaderHeight(header.getBoundingClientRect().height);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const currentEntry = currentEntryId ? repository.getEntry(currentEntryId) : null;
  const topicPath = currentEntry ? findTopicPath(nodes, currentEntry.meta.topicId) : null;
  const activeDomain =
    topicPath?.[0] ?? nodes.find((node) => node.id === selectedDomainId) ?? nodes[0];

  const handleSelectDomain = (id: string) => {
    setSelectedDomainId(id);
    setMobileNavOpen(false);
    if (currentEntryId) navigate('/');
  };

  const showSidebar = Boolean(
    activeDomain &&
      (activeDomain.children.length > 0 ||
        entries.some((entry) => entry.topicId === activeDomain.id)),
  );

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ '--shell-header-height': `${headerHeight}px` } as CSSProperties}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:px-4 focus:py-2 focus:text-amber"
      >
        跳到正文
      </a>
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-rule bg-paper">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-5 sm:px-8 md:flex-row md:items-baseline md:justify-between">
            <Link
              to="/"
              onClick={() => setMobileNavOpen(false)}
              className="flex w-fit items-baseline gap-3"
            >
              <span className="font-serif text-xl font-semibold tracking-wide text-ink">日常手记</span>
              <span className="text-[0.65rem] uppercase tracking-[0.25em] text-ink-muted">
                Daily Driver
              </span>
            </Link>
            {activeDomain && (
              <TopNavigation
                nodes={nodes}
                currentId={activeDomain.id}
                onSelect={handleSelectDomain}
              />
            )}
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col md:flex-row">
        {showSidebar && activeDomain && (
          <>
            <div className="border-b border-rule px-6 py-3 md:hidden">
              <button
                type="button"
                aria-expanded={mobileNavOpen}
                aria-controls="mobile-directory"
                onClick={() => setMobileNavOpen((open) => !open)}
                className="flex w-full items-center justify-between text-xs tracking-[0.15em] text-ink-muted cursor-pointer"
              >
                <span>目录 · {activeDomain.title}</span>
                <span aria-hidden="true">{mobileNavOpen ? '−' : '+'}</span>
              </button>
              {mobileNavOpen && (
                <div id="mobile-directory" className="pt-4 pb-3">
                  <SidebarNavigation
                    domain={activeDomain}
                    entries={entries}
                    currentEntryId={currentEntryId}
                    onNavigate={() => setMobileNavOpen(false)}
                  />
                </div>
              )}
            </div>
            <aside className="hidden w-60 shrink-0 border-r border-rule md:block lg:w-64">
              <div
                className="sticky overflow-y-auto px-8 py-12 [scrollbar-width:none] hover:[scrollbar-width:thin] [&::-webkit-scrollbar]:hidden"
                style={{
                  top: 'var(--shell-header-height)',
                  maxHeight: 'calc(100dvh - var(--shell-header-height))',
                }}
              >
                <SidebarNavigation
                  domain={activeDomain}
                  entries={entries}
                  currentEntryId={currentEntryId}
                />
              </div>
            </aside>
          </>
        )}
        <main id="main-content" className="flex-1 px-6 py-12 sm:px-10 md:py-16 lg:px-10 xl:px-12">
          {children}
        </main>
      </div>
    </div>
  );
}
