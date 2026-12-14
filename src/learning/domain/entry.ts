import type { ComponentType } from 'react';
import { z } from 'zod';

export const entryMetaSchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().min(1),
  topicId: z.string().min(1),
});

export type EntryMeta = z.infer<typeof entryMetaSchema>;

export interface EntryModule {
  meta: EntryMeta;
  default: ComponentType;
}
