import { describe, expect, it } from 'vitest';
import { learningRepository } from './index';

describe('project learning repository', () => {
  it('validates the project navigation and entry modules on load', () => {
    expect(learningRepository.getNavigation().version).toBe(1);
  });
});
