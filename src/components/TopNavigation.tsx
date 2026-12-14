import type { NavigationNode } from '../learning/domain/navigation';

interface TopNavigationProps {
  nodes: NavigationNode[];
  currentId: string;
  onSelect: (id: string) => void;
}

export function TopNavigation({ nodes, currentId, onSelect }: TopNavigationProps) {
  if (nodes.length === 0) return null;

  return (
    <nav aria-label="知识领域" className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ul className="flex items-baseline gap-6 whitespace-nowrap sm:gap-8">
        {nodes.map((node) => {
          const isActive = node.id === currentId;
          return (
            <li key={node.id}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(node.id)}
                className={`relative pb-2 text-sm tracking-wide transition-colors cursor-pointer ${
                  isActive
                    ? 'text-amber font-medium after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-amber'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {node.title}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
