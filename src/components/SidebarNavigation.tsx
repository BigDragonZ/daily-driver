import { Link } from 'react-router-dom';
import type { EntryMeta } from '../learning/domain/entry';
import type { NavigationNode } from '../learning/domain/navigation';

interface SidebarNavigationProps {
  domain: NavigationNode;
  entries: EntryMeta[];
  currentEntryId?: string;
  onNavigate?: () => void;
}

function EntryLinks({
  topicId,
  entries,
  currentEntryId,
  onNavigate,
}: {
  topicId: string;
  entries: EntryMeta[];
  currentEntryId?: string;
  onNavigate?: () => void;
}) {
  const topicEntries = entries.filter((entry) => entry.topicId === topicId);
  if (topicEntries.length === 0) return null;

  return (
    <ul className="mt-1.5 space-y-1">
      {topicEntries.map((entry) => {
        const isCurrent = entry.id === currentEntryId;
        return (
          <li key={entry.id}>
            <Link
              to={`/learn/${entry.id}`}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={onNavigate}
              className={`block border-l-2 py-1 pl-3 text-sm leading-relaxed transition-colors ${
                isCurrent
                  ? 'border-amber text-amber font-medium'
                  : 'border-transparent text-ink-soft hover:border-rule hover:text-ink'
              }`}
            >
              {entry.title}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SidebarNavigation({
  domain,
  entries,
  currentEntryId,
  onNavigate,
}: SidebarNavigationProps) {
  return (
    <nav aria-label="领域目录" className="text-sm">
      <p className="font-serif text-base font-semibold tracking-wide text-ink">{domain.title}</p>
      {domain.children.length === 0 ? (
        <div className="mt-3">
          <EntryLinks
            topicId={domain.id}
            entries={entries}
            currentEntryId={currentEntryId}
            onNavigate={onNavigate}
          />
        </div>
      ) : (
        <ul className="mt-5 space-y-6">
          {domain.children.map((section) => (
            <li key={section.id}>
              {section.children.length === 0 ? (
                <>
                  <h2 className="text-xs font-medium tracking-[0.15em] text-ink-muted">
                    {section.title}
                  </h2>
                  <EntryLinks
                    topicId={section.id}
                    entries={entries}
                    currentEntryId={currentEntryId}
                    onNavigate={onNavigate}
                  />
                </>
              ) : (
                <>
                  <h2 className="text-xs font-medium tracking-[0.15em] text-ink-muted">
                    {section.title}
                  </h2>
                  <ul className="mt-3 space-y-4">
                    {section.children.map((topic) => (
                      <li key={topic.id}>
                        <h3 className="font-serif text-sm text-ink">{topic.title}</h3>
                        <EntryLinks
                          topicId={topic.id}
                          entries={entries}
                          currentEntryId={currentEntryId}
                          onNavigate={onNavigate}
                        />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
