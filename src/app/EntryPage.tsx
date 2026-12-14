import { useParams } from 'react-router-dom';
import { ReadingLayout } from '../components/ReadingLayout';
import type { LearningRepository } from '../learning/repository/learning-repository';
import { NotFoundPage } from './NotFoundPage';

export function EntryPage({ repository }: { repository: LearningRepository }) {
  const { entryId } = useParams<{ entryId: string }>();
  const entry = entryId ? repository.getEntry(entryId) : null;

  if (!entry) return <NotFoundPage />;

  const EntryContent = entry.default;

  return (
    <ReadingLayout meta={entry.meta}>
      <EntryContent />
    </ReadingLayout>
  );
}
