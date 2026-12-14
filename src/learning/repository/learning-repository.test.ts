import { describe, expect, it } from 'vitest';
import type { EntryModule } from '../domain/entry';
import type { NavigationFile } from '../domain/navigation';
import { createLearningRepository } from './learning-repository';

const EmptyEntry = () => null;

const entry = (meta: EntryModule['meta']): EntryModule => ({
  meta,
  default: EmptyEntry,
});

const leaf = { id: 'state', title: '状态管理', slug: 'state', children: [] };
const navigation: NavigationFile = {
  version: 1,
  nodes: [
    {
      id: 'cs',
      title: '计算机科学',
      slug: 'computer-science',
      children: [
        {
          id: 'frontend',
          title: '前端',
          slug: 'frontend',
          children: [leaf],
        },
      ],
    },
  ],
};

describe('learning repository', () => {
  it('creates a repository from empty navigation and empty entry modules', () => {
    const repository = createLearningRepository({ version: 1, nodes: [] }, {});

    expect(repository.getNavigation()).toEqual({ version: 1, nodes: [] });
    expect(repository.listEntries()).toEqual([]);
    expect(repository.getEntry('2026-12-13-a')).toBeNull();
  });

  it('rejects duplicate entry ids', () => {
    const duplicateModules = {
      'a.tsx': entry({ id: 'same', date: '2026-12-13', title: '第一天', topicId: 'state' }),
      'b.tsx': entry({ id: 'same', date: '2026-12-14', title: '第二天', topicId: 'state' }),
    };

    expect(() => createLearningRepository(navigation, duplicateModules)).toThrow(
      'Duplicate entry id: same',
    );
  });

  it('rejects invalid entry metadata and invalid navigation', () => {
    const invalidMetaModules = {
      'bad.tsx': { default: EmptyEntry, meta: { id: '', date: '2026/12/14', title: '', topicId: 'state' } },
    };
    const invalidNavigation = {
      version: 1,
      nodes: [
        ...navigation.nodes,
        { id: 'cs', title: '重复', slug: 'computer-science', children: [] },
      ],
    };

    expect(() => createLearningRepository(navigation, invalidMetaModules)).toThrow(
      'Invalid entry metadata',
    );
    expect(() => createLearningRepository({ version: 2, nodes: [] }, {})).toThrow(
      'Invalid navigation file',
    );
    expect(() => createLearningRepository(invalidNavigation, {})).toThrow(
      'Duplicate navigation id: cs',
    );
  });

  it('rejects entries whose topic is missing or not a leaf node', () => {
    const orphanModules = {
      'missing.tsx': entry({ id: 'missing-entry', date: '2026-12-13', title: '孤立页面', topicId: 'missing' }),
      'branch.tsx': entry({ id: 'branch-entry', date: '2026-12-14', title: '分支页面', topicId: 'frontend' }),
    };

    expect(() => createLearningRepository(navigation, orphanModules)).toThrow(
      'Invalid entry topic: missing',
    );
    expect(() => createLearningRepository(navigation, orphanModules)).toThrow(
      'Invalid entry topic: frontend',
    );
  });

  it('rejects entry ids containing URL-unsafe characters while allowing kebab-case ids', () => {
    for (const unsafeChar of ['/', '?', '#']) {
      const unsafeModules = {
        'unsafe.tsx': entry({
          id: `2026-12-14${unsafeChar}hooks`,
          date: '2026-12-14',
          title: '不安全标识',
          topicId: 'state',
        }),
      };

      expect(() => createLearningRepository(navigation, unsafeModules)).toThrow(
        'Invalid entry metadata',
      );
    }

    const safeModules = {
      'safe.tsx': entry({
        id: '2026-12-14-hooks',
        date: '2026-12-14',
        title: '闭包与依赖数组',
        topicId: 'state',
      }),
    };
    expect(() => createLearningRepository(navigation, safeModules)).not.toThrow();
  });

  it('lists entries by date descending and looks up entries by id', () => {
    const modules = {
      'a.tsx': entry({ id: '2026-12-13-a', date: '2026-12-13', title: '第一天', topicId: 'state' }),
      'b.tsx': entry({ id: '2026-12-14-b', date: '2026-12-14', title: '第二天', topicId: 'state' }),
    };
    const repository = createLearningRepository(navigation, modules);

    expect(repository.listEntries().map((item) => item.id)).toEqual([
      '2026-12-14-b',
      '2026-12-13-a',
    ]);
    expect(repository.getEntry('2026-12-13-a')?.meta.title).toBe('第一天');
    expect(repository.getEntry('2026-12-13-a')?.default).toBe(EmptyEntry);
    expect(repository.getEntry('unknown')).toBeNull();
  });
});
