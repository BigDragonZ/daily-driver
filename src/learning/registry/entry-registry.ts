import type { ComponentType } from 'react';
import { entryMetaSchema, type EntryMeta, type EntryModule } from '../domain/entry';

export interface EntryRegistry {
  list(): EntryMeta[];
  getById(id: string): EntryModule | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export function createEntryRegistry(modules: Record<string, unknown>): EntryRegistry {
  const issues: string[] = [];
  const modulesById = new Map<string, EntryModule>();

  for (const [path, module] of Object.entries(modules)) {
    if (!isRecord(module) || !isRecord(module.meta)) {
      issues.push(`Invalid entry metadata in ${path}: expected a meta object`);
      continue;
    }

    const parsed = entryMetaSchema.safeParse(module.meta);
    if (!parsed.success) {
      const details = parsed.error.issues
        .map((issue) => `${issue.path.join('.') || 'meta'}: ${issue.message}`)
        .join('; ');
      issues.push(`Invalid entry metadata in ${path}: ${details}`);
      continue;
    }

    if (typeof module.default !== 'function') {
      issues.push(`Invalid entry module in ${path}: missing default component`);
      continue;
    }

    const { id } = parsed.data;
    if (modulesById.has(id)) {
      issues.push(`Duplicate entry id: ${id}`);
      continue;
    }

    modulesById.set(id, { default: module.default as ComponentType, meta: parsed.data });
  }

  if (issues.length > 0) {
    throw new Error(`Invalid learning entries:\n${issues.join('\n')}`);
  }

  const entries = [...modulesById.values()].sort((a, b) =>
    b.meta.date.localeCompare(a.meta.date),
  );

  return {
    list: () => entries.map((entry) => ({ ...entry.meta })),
    getById: (id) => modulesById.get(id) ?? null,
  };
}
