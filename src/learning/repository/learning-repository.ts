import type { EntryMeta, EntryModule } from '../domain/entry';
import {
  findNavigationNode,
  isLeafNode,
  navigationFileSchema,
  validateNavigationStructure,
  type NavigationFile,
} from '../domain/navigation';
import { createEntryRegistry } from '../registry/entry-registry';

export interface LearningRepository {
  getNavigation(): NavigationFile;
  listEntries(): EntryMeta[];
  getEntry(id: string): EntryModule | null;
}

export function createLearningRepository(
  navigation: unknown,
  modules: Record<string, unknown>,
): LearningRepository {
  const parsedNavigation = navigationFileSchema.safeParse(navigation);
  if (!parsedNavigation.success) {
    const details = parsedNavigation.error.issues
      .map((issue) => `${issue.path.join('.') || 'navigation'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid navigation file: ${details}`);
  }

  const structureIssues = validateNavigationStructure(parsedNavigation.data);
  if (structureIssues.length > 0) {
    throw new Error(`Invalid navigation structure:\n${structureIssues.join('\n')}`);
  }

  const registry = createEntryRegistry(modules);
  const topicIssues: string[] = [];

  for (const meta of registry.list()) {
    const topic = findNavigationNode(parsedNavigation.data.nodes, meta.topicId);
    if (!topic) {
      topicIssues.push(`Invalid entry topic: ${meta.topicId} (entry: ${meta.id}, topic not found)`);
    } else if (!isLeafNode(topic)) {
      topicIssues.push(
        `Invalid entry topic: ${meta.topicId} (entry: ${meta.id}, topic is not a leaf node)`,
      );
    }
  }

  if (topicIssues.length > 0) {
    throw new Error(`Invalid learning entries:\n${topicIssues.join('\n')}`);
  }

  return {
    getNavigation: () => parsedNavigation.data,
    listEntries: () => registry.list(),
    getEntry: (id) => registry.getById(id),
  };
}
