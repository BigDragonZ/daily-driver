import { z } from 'zod';

export interface NavigationNode {
  id: string;
  title: string;
  slug: string;
  children: NavigationNode[];
}

export interface NavigationFile {
  version: 1;
  nodes: NavigationNode[];
}

const nodeSchema: z.ZodType<NavigationNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    children: z.array(nodeSchema),
  }),
);

export const navigationFileSchema = z.object({
  version: z.literal(1),
  nodes: z.array(nodeSchema),
});

export function validateNavigationStructure(file: NavigationFile): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();

  const visit = (nodes: NavigationNode[], depth: number, parentPath: string) => {
    const siblingSlugs = new Set<string>();
    for (const node of nodes) {
      const path = `${parentPath}/${node.slug}`;
      if (ids.has(node.id)) issues.push(`Duplicate navigation id: ${node.id}`);
      ids.add(node.id);
      if (siblingSlugs.has(node.slug)) issues.push(`Duplicate sibling slug: ${path}`);
      siblingSlugs.add(node.slug);
      if (depth > 3) issues.push(`Navigation depth exceeds 3 at ${node.id}`);
      visit(node.children, depth + 1, path);
    }
  };

  visit(file.nodes, 1, '');
  return issues;
}

export function findNavigationNode(nodes: NavigationNode[], id: string): NavigationNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNavigationNode(node.children, id);
    if (found) return found;
  }
  return null;
}

export function isLeafNode(node: NavigationNode): boolean {
  return node.children.length === 0;
}
