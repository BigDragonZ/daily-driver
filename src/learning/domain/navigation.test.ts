import { describe, expect, it } from 'vitest';
import {
  findNavigationNode,
  isLeafNode,
  navigationFileSchema,
  validateNavigationStructure,
  type NavigationFile,
} from './navigation';

const leaf = { id: 'state', title: '状态管理', slug: 'state', children: [] };
const valid: NavigationFile = {
  version: 1,
  nodes: [{ id: 'cs', title: '计算机科学', slug: 'computer-science', children: [{ id: 'frontend', title: '前端', slug: 'frontend', children: [leaf] }] }],
};

describe('navigation domain', () => {
  it('accepts an empty navigation and a three-level tree', () => {
    expect(navigationFileSchema.safeParse({ version: 1, nodes: [] }).success).toBe(true);
    expect(validateNavigationStructure(valid)).toEqual([]);
  });

  it('rejects a fourth level', () => {
    const invalid = structuredClone(valid);
    invalid.nodes[0].children[0].children[0].children.push({ id: 'extra', title: '额外层级', slug: 'extra', children: [] });
    expect(validateNavigationStructure(invalid)).toContain('Navigation depth exceeds 3 at extra');
  });

  it('rejects duplicate ids and sibling slugs', () => {
    const invalid = structuredClone(valid);
    invalid.nodes.push({ id: 'cs', title: '重复', slug: 'computer-science', children: [] });
    const issues = validateNavigationStructure(invalid);
    expect(issues).toContain('Duplicate navigation id: cs');
    expect(issues).toContain('Duplicate sibling slug: /computer-science');
  });

  it('finds leaf nodes without mutating the tree', () => {
    expect(findNavigationNode(valid.nodes, 'state')).toEqual(leaf);
    expect(isLeafNode(leaf)).toBe(true);
    expect(findNavigationNode(valid.nodes, 'missing')).toBeNull();
  });
});
