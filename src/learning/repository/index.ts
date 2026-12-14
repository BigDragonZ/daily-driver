import navigation from '../navigation.json';
import { entryModules } from '../registry/entry-modules';
import { createLearningRepository } from './learning-repository';

export const learningRepository = createLearningRepository(navigation, entryModules);
