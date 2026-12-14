import type { EntryModule } from '../domain/entry';

export const entryModules = import.meta.glob<EntryModule>('../entries/**/*.tsx', {
  eager: true,
});
