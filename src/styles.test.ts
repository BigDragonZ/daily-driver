/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const styles = readFileSync(resolve(process.cwd(), 'src/styles.css'), 'utf8');

function getScrollMarginTop(selector: string): string | null {
  const rulePattern = new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`);
  const match = styles.match(rulePattern);
  const declaration = match?.[1].match(/scroll-margin-top:\s*([^;]+);/);
  return declaration?.[1].trim() ?? null;
}

describe('reading body anchor offsets', () => {
  it.each(['.reading-body h2', '.reading-body h3'])(
    'offsets %s below the sticky shell header when jumping to anchors',
    (selector) => {
      const scrollMarginTop = getScrollMarginTop(selector);
      expect(scrollMarginTop).not.toBeNull();
      expect(scrollMarginTop).toContain('var(--shell-header-height');
    },
  );
});
