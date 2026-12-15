import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { EntryModule } from '../learning/domain/entry';
import type { NavigationFile } from '../learning/domain/navigation';
import { createLearningRepository } from '../learning/repository/learning-repository';
import { App } from './App';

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
          title: '前端工程',
          slug: 'frontend',
          children: [
            { id: 'hooks', title: 'Hooks 原理', slug: 'hooks', children: [] },
          ],
        },
        { id: 'css', title: '现代 CSS', slug: 'css', children: [] },
      ],
    },
    {
      id: 'design',
      title: '设计思考',
      slug: 'design',
      children: [
        { id: 'typography', title: '排版基础', slug: 'typography', children: [] },
      ],
    },
  ],
};

const CssEntry = () => <p>容器查询让组件感知自身的可用空间。</p>;
const HooksEntry = () => <p>渲染之间通过引用保存状态。</p>;
const TypeEntry = () => <p>字距与行高决定了长文的呼吸感。</p>;

const modules: Record<string, EntryModule> = {
  'css.tsx': {
    meta: { id: '2026-12-13-css', date: '2026-12-13', title: '容器查询与层叠', topicId: 'css' },
    default: CssEntry,
  },
  'hooks.tsx': {
    meta: { id: '2026-12-14-hooks', date: '2026-12-14', title: '闭包与依赖数组', topicId: 'hooks' },
    default: HooksEntry,
  },
  'type.tsx': {
    meta: { id: '2026-12-15-type', date: '2026-12-15', title: '阅读排版的节奏', topicId: 'typography' },
    default: TypeEntry,
  },
};

const createPopulatedRepository = () => createLearningRepository(navigation, modules);

afterEach(() => {
  cleanup();
  window.history.pushState({}, '', '/');
});

describe('App', () => {
  it('shows the neutral home prompt without recent-learning content when the repository is empty', () => {
    const emptyRepository = createLearningRepository({ version: 1, nodes: [] }, {});
    render(<App repository={emptyRepository} />);

    expect(
      screen.getByRole('heading', { name: '从顶部或左侧选择一个知识领域开始学习' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/近期学习/)).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('renders only top-level nodes in the header and level-2/3 nodes of the active domain in the sidebar', () => {
    render(<App repository={createPopulatedRepository()} />);

    const topNav = screen.getByRole('navigation', { name: '知识领域' });
    expect(within(topNav).getAllByRole('button').map((button) => button.textContent)).toEqual([
      '计算机科学',
      '设计思考',
    ]);
    expect(within(topNav).getByRole('button', { name: '计算机科学' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(topNav).queryByText('前端工程')).not.toBeInTheDocument();
    expect(within(topNav).queryByText('排版基础')).not.toBeInTheDocument();

    const sidebar = screen.getByRole('navigation', { name: '领域目录' });
    expect(within(sidebar).getByText('前端工程')).toBeInTheDocument();
    expect(within(sidebar).getByText('Hooks 原理')).toBeInTheDocument();
    expect(within(sidebar).getByRole('link', { name: '闭包与依赖数组' })).toHaveAttribute(
      'href',
      '/learn/2026-12-14-hooks',
    );
    expect(within(sidebar).getByText('现代 CSS')).toBeInTheDocument();
    expect(within(sidebar).getByRole('link', { name: '容器查询与层叠' })).toHaveAttribute(
      'href',
      '/learn/2026-12-13-css',
    );
    expect(within(sidebar).queryByText('排版基础')).not.toBeInTheDocument();
  });

  it('switches the sidebar when selecting another top-level domain', () => {
    render(<App repository={createPopulatedRepository()} />);

    const topNav = screen.getByRole('navigation', { name: '知识领域' });
    fireEvent.click(within(topNav).getByRole('button', { name: '设计思考' }));

    expect(within(topNav).getByRole('button', { name: '设计思考' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const sidebar = screen.getByRole('navigation', { name: '领域目录' });
    expect(within(sidebar).getByRole('link', { name: '阅读排版的节奏' })).toHaveAttribute(
      'href',
      '/learn/2026-12-15-type',
    );
    expect(within(sidebar).queryByText('前端工程')).not.toBeInTheDocument();
  });

  it('navigates to an entry and renders its title and body', () => {
    render(<App repository={createPopulatedRepository()} />);

    const sidebar = screen.getByRole('navigation', { name: '领域目录' });
    fireEvent.click(within(sidebar).getByRole('link', { name: '闭包与依赖数组' }));

    expect(
      screen.getByRole('heading', { level: 1, name: '闭包与依赖数组' }),
    ).toBeInTheDocument();
    expect(screen.getByText('渲染之间通过引用保存状态。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '闭包与依赖数组' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    const topNav = screen.getByRole('navigation', { name: '知识领域' });
    fireEvent.click(within(topNav).getByRole('button', { name: '设计思考' }));
    expect(
      screen.getByRole('heading', { name: '从顶部或左侧选择一个知识领域开始学习' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: '领域目录' })).toHaveTextContent('排版基础');
  });

  it('derives the active domain from a direct entry URL', () => {
    window.history.pushState({}, '', '/learn/2026-12-15-type');
    render(<App repository={createPopulatedRepository()} />);

    const topNav = screen.getByRole('navigation', { name: '知识领域' });
    expect(within(topNav).getByRole('button', { name: '设计思考' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(topNav).getByRole('button', { name: '计算机科学' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    const sidebar = screen.getByRole('navigation', { name: '领域目录' });
    expect(within(sidebar).getByRole('link', { name: '阅读排版的节奏' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByText('字距与行高决定了长文的呼吸感。')).toBeInTheDocument();
  });

  it('expands the collapsible directory and closes it after choosing an entry', () => {
    render(<App repository={createPopulatedRepository()} />);

    const toggle = screen.getByRole('button', { name: /目录 · 计算机科学/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const directories = screen.getAllByRole('navigation', { name: '领域目录' });
    fireEvent.click(within(directories[0]).getByRole('link', { name: '闭包与依赖数组' }));

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.getByRole('heading', { level: 1, name: '闭包与依赖数组' }),
    ).toBeInTheDocument();
  });

  it('makes entries attached directly to a childless top-level domain reachable and navigable', () => {
    const depthOneNavigation: NavigationFile = {
      version: 1,
      nodes: [
        navigation.nodes[0],
        { id: 'essay', title: '随笔', slug: 'essay', children: [] },
      ],
    };
    const EssayEntry = () => <p>把零散的思考写成可以重读的文字。</p>;
    const depthOneModules: Record<string, EntryModule> = {
      'hooks.tsx': modules['hooks.tsx'],
      'essay.tsx': {
        meta: { id: '2026-12-14-essay', date: '2026-12-14', title: '写作即思考', topicId: 'essay' },
        default: EssayEntry,
      },
    };
    const depthOneRepository = createLearningRepository(depthOneNavigation, depthOneModules);

    render(<App repository={depthOneRepository} />);

    const topNav = screen.getByRole('navigation', { name: '知识领域' });
    fireEvent.click(within(topNav).getByRole('button', { name: '随笔' }));

    const sidebar = screen.getByRole('navigation', { name: '领域目录' });
    const entryLink = within(sidebar).getByRole('link', { name: '写作即思考' });
    expect(entryLink).toHaveAttribute('href', '/learn/2026-12-14-essay');

    fireEvent.click(entryLink);

    expect(screen.getByRole('heading', { level: 1, name: '写作即思考' })).toBeInTheDocument();
    expect(screen.getByText('把零散的思考写成可以重读的文字。')).toBeInTheDocument();
    expect(within(topNav).getByRole('button', { name: '随笔' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('link', { name: '写作即思考' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('shows the mobile directory for a depth-1 leaf domain and closes it via brand or entry click', () => {
    const depthOneNavigation: NavigationFile = {
      version: 1,
      nodes: [{ id: 'essay', title: '随笔', slug: 'essay', children: [] }],
    };
    const EssayEntry = () => <p>把零散的思考写成可以重读的文字。</p>;
    const depthOneRepository = createLearningRepository(depthOneNavigation, {
      'essay.tsx': {
        meta: { id: '2026-12-14-essay', date: '2026-12-14', title: '写作即思考', topicId: 'essay' },
        default: EssayEntry,
      },
    });
    window.history.pushState({}, '', '/learn/2026-12-14-essay');

    render(<App repository={depthOneRepository} />);

    const toggle = screen.getByRole('button', { name: /目录 · 随笔/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(document.getElementById('mobile-directory')!).getByRole('link', { name: '写作即思考' }),
    ).toHaveAttribute('href', '/learn/2026-12-14-essay');

    fireEvent.click(screen.getByRole('link', { name: /日常手记/ }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.getByRole('heading', { name: '从顶部或左侧选择一个知识领域开始学习' }),
    ).toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(
      within(document.getElementById('mobile-directory')!).getByRole('link', { name: '写作即思考' }),
    );
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('heading', { level: 1, name: '写作即思考' })).toBeInTheDocument();
  });

  it('renders an in-page table of contents from entry headings and links to them', () => {
    const GuideEntry = () => (
      <>
        <p>导言</p>
        <h2>为什么需要智能体</h2>
        <p>性能对比</p>
        <h3>评估基准</h3>
        <h2>任务分解</h2>
      </>
    );
    const guideNavigation: NavigationFile = {
      version: 1,
      nodes: [{ id: 'ai', title: '人工智能', slug: 'ai', children: [] }],
    };
    const guideRepository = createLearningRepository(guideNavigation, {
      'guide.tsx': {
        meta: { id: '2026-12-15-guide', date: '2026-12-15', title: '智能体指南', topicId: 'ai' },
        default: GuideEntry,
      },
    });
    window.history.pushState({}, '', '/learn/2026-12-15-guide');

    render(<App repository={guideRepository} />);

    const main = screen.getByRole('main');
    const toc = within(main).getAllByRole('navigation', { name: '本文目录' })[0];
    const links = within(toc).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      '为什么需要智能体',
      '评估基准',
      '任务分解',
    ]);
    expect(links[0]).toHaveAttribute('href', '#为什么需要智能体');

    fireEvent.click(links[2]);
    expect(decodeURIComponent(window.location.hash)).toBe('#任务分解');
    expect(document.getElementById('任务分解')).toHaveTextContent('任务分解');
  });

  it('renders not-found for an unknown entry ID', () => {
    window.history.pushState({}, '', '/learn/does-not-exist');
    render(<App repository={createPopulatedRepository()} />);

    expect(screen.getByRole('heading', { name: '未找到该页面' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '返回首页' })).toHaveAttribute('href', '/');
  });

  it('renders not-found for an unmatched route', () => {
    window.history.pushState({}, '', '/unknown/path');
    render(<App repository={createPopulatedRepository()} />);

    expect(screen.getByRole('heading', { name: '未找到该页面' })).toBeInTheDocument();
  });
});
