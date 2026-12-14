import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { learningRepository } from '../learning/repository';
import type { LearningRepository } from '../learning/repository/learning-repository';
import { AppShell } from './AppShell';
import { EntryPage } from './EntryPage';
import { HomePage } from './HomePage';
import { NotFoundPage } from './NotFoundPage';

export function App({ repository = learningRepository }: { repository?: LearningRepository }) {
  return (
    <BrowserRouter>
      <AppShell repository={repository}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn/:entryId" element={<EntryPage repository={repository} />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
