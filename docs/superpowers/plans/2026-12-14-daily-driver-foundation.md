# daily-driver Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 建立可运行的 daily-driver 前端骨架，以及可验证、可清理、可继续沉淀 SOP/Skill 的 AI 运行基础。

**Architecture:** React 通过 `LearningRepository` 读取导航和每日页面，不直接操作配置文件；导航与页面规则放在纯 TypeScript `domain` 中，页面发现放在 `registry` 中。AI 运行资产与网站代码分目录管理，使用独立脚本验证，并在验证后清理 `.ai-tmp`。

**Tech Stack:** Node 24、Vite、React、TypeScript、React Router、Tailwind CSS、Zod、Vitest、Testing Library、Playwright（浏览器验收）。

## Global Constraints

- 项目根目录为 `/Users/naihe/Documents/daily-driver`，已验证环境为 Node `v24.14.1`、npm `11.11.0`。
- 依赖版本通过 `package-lock.json` 锁定，不凭记忆在文档中填写最新版本号。
- 导航最多三级；`navigation.json` 初始为空，不预设根分类，不创建虚构学习页面。
- 根页面只显示中性入口，不显示近期学习，不提前设计主页内容。
- 每日页面未来直接使用 TSX；不保存原始转录、内容 JSON 副本或分类分析文件。
- 临时文件只能放在 `.ai-tmp/<task-id>/`，验证通过后删除；正式测试和评估不得删除。
- 所有交付必须通过实际命令验证；UI 变更必须进行桌面和移动端浏览器检查。
- 每个任务完成后按当前授权提交，不推送远端，不执行破坏性 Git 操作。

---

### Task 1: 前端工程脚手架与中性入口

**Files:**
- Create: `package.json`、`package-lock.json`、`index.html`、`vite.config.ts`、`.oxlintrc.json`（当前官方脚手架的静态检查配置）、`tsconfig*.json`
- Create: `.gitignore`、`src/main.tsx`、`src/styles.css`、`src/app/App.tsx`
- Modify: `README.md`（由脚手架生成，后续任务补充）

**Interfaces:**
- Produces: `npm run dev`、`npm run build`、`npm run lint`；`App` 组件；Tailwind CSS 与 Vite 构建能力。

- [ ] **Step 1: 在临时目录生成官方 React TS 脚手架并移入仓库**

```bash
npm create vite@latest .ai-tmp/vite-scaffold -- --template react-ts
cp -R .ai-tmp/vite-scaffold/. .
node -e "require('node:fs').rmSync('.ai-tmp/vite-scaffold',{recursive:true,force:true})"
npm install
npm install react-router-dom zod
npm install -D tailwindcss @tailwindcss/vite
```

确认 `.ai-tmp/vite-scaffold` 已删除，且没有覆盖 `docs/`、`AGENTS.md`、`CLAUDE.md` 或 `CONTRIBUTING.md`。

- [ ] **Step 2: 配置 Tailwind 与中性根页面**

`vite.config.ts`：

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

`src/styles.css`：

```css
@import "tailwindcss";

:root {
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #17211b;
  background: #f7f8f4;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}
```

`src/app/App.tsx`：

```tsx
export function App() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <section className="max-w-xl text-center">
        <p className="text-sm tracking-[0.2em] text-emerald-800">DAILY-DRIVER</p>
        <h1 className="mt-4 text-4xl font-semibold">从顶部或左侧选择一个知识领域开始学习</h1>
        <p className="mt-4 text-slate-600">导航会随每日学习逐渐生长。</p>
      </section>
    </main>
  );
}
```

确保 `src/main.tsx` 引入 `./styles.css` 并渲染 `<App />`。

- [ ] **Step 3: 更新 `.gitignore` 并验证构建**

在脚手架 `.gitignore` 末尾加入：

```gitignore
.ai-tmp/
.env
.env.*
!.env.example
```

Run: `npm run build`
Expected: TypeScript 与 Vite 构建成功，生成 `dist/`。

- [ ] **Step 4: 提交脚手架**

```bash
git add .
git commit -m "chore: scaffold React frontend" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: 导航领域模型与三级结构校验

**Files:**
- Create: `src/learning/domain/navigation.ts`
- Create: `src/learning/domain/navigation.test.ts`
- Create: `src/learning/navigation.json`

**Interfaces:**
- Produces:
  - `NavigationNode`、`NavigationFile`
  - `navigationFileSchema`
  - `validateNavigationStructure(file): string[]`
  - `findNavigationNode(nodes, id): NavigationNode | null`
  - `isLeafNode(node): boolean`

- [ ] **Step 1: 先写失败测试**

`src/learning/domain/navigation.test.ts` 至少包含：

```ts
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
```

- [ ] **Step 2: 运行测试并确认失败**

先执行 `npm install -D vitest` 和 `npm pkg set scripts.test="vitest run"`，再运行 `npm test -- src/learning/domain/navigation.test.ts`。
Expected: FAIL，原因是 `./navigation` 尚不存在。

- [ ] **Step 3: 实现导航模型**

`src/learning/domain/navigation.ts` 必须实现以下行为：

```ts
import { z } from 'zod';

export interface NavigationNode {
  id: string;
  title: string;
  slug: string;
  children: NavigationNode[];
}

export interface NavigationFile {
  version: 1;
  nodes: NavigationNode[];
}

const nodeSchema: z.ZodType<NavigationNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    children: z.array(nodeSchema),
  }),
);

export const navigationFileSchema = z.object({
  version: z.literal(1),
  nodes: z.array(nodeSchema),
});

export function validateNavigationStructure(file: NavigationFile): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();

  const visit = (nodes: NavigationNode[], depth: number, parentPath: string) => {
    const siblingSlugs = new Set<string>();
    for (const node of nodes) {
      const path = `${parentPath}/${node.slug}`;
      if (ids.has(node.id)) issues.push(`Duplicate navigation id: ${node.id}`);
      ids.add(node.id);
      if (siblingSlugs.has(node.slug)) issues.push(`Duplicate sibling slug: ${path}`);
      siblingSlugs.add(node.slug);
      if (depth > 3) issues.push(`Navigation depth exceeds 3 at ${node.id}`);
      visit(node.children, depth + 1, path);
    }
  };

  visit(file.nodes, 1, '');
  return issues;
}

export function findNavigationNode(nodes: NavigationNode[], id: string): NavigationNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNavigationNode(node.children, id);
    if (found) return found;
  }
  return null;
}

export function isLeafNode(node: NavigationNode): boolean {
  return node.children.length === 0;
}
```

同时创建 `src/learning/navigation.json`：

```json
{
  "version": 1,
  "nodes": []
}
```

- [ ] **Step 4: 运行测试并提交**

Run: `npm test -- src/learning/domain/navigation.test.ts`
Expected: 4 tests PASS。

```bash
git add src/learning/domain src/learning/navigation.json package.json
git commit -m "feat(learning): add navigation domain model" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: 页面注册、Repository 与实际项目校验

**Files:**
- Create: `src/learning/domain/entry.ts`
- Create: `src/learning/registry/entry-registry.ts`、`src/learning/registry/entry-modules.ts`
- Create: `src/learning/repository/learning-repository.ts`、`src/learning/repository/index.ts`
- Create: `src/learning/repository/learning-repository.test.ts`、`src/learning/repository/project-learning.test.ts`
- Create: `src/learning/entries/.gitkeep`

**Interfaces:**
- Consumes: Task 2 的导航模型。
- Produces:
  - `EntryMeta`、`EntryModule`
  - `createEntryRegistry(modules)` → `{ list(), getById(id) }`
  - `LearningRepository` → `{ getNavigation(), listEntries(), getEntry(id) }`
  - `learningRepository` 单例

- [ ] **Step 1: 先写 Repository 失败测试**

测试使用一个空组件 `const EmptyEntry = () => null`，覆盖：

1. 空导航和空页面模块可以创建 Repository。
2. 两个页面使用相同 `meta.id` 时抛出 `Duplicate entry id`。
3. 页面 `topicId` 不存在或指向非叶子节点时抛出错误。
4. `listEntries()` 按日期倒序返回，`getEntry()` 能按 ID 读取。

示例核心断言：

```ts
expect(() => createLearningRepository(navigation, duplicateModules)).toThrow('Duplicate entry id: same');
expect(() => createLearningRepository(navigation, orphanModules)).toThrow('Invalid entry topic: missing');
expect(repository.listEntries().map((entry) => entry.id)).toEqual(['2026-12-14-b', '2026-12-13-a']);
expect(repository.getEntry('2026-12-13-a')?.meta.title).toBe('第一天');
```

- [ ] **Step 2: 运行测试并确认失败**

Run: `npm test -- src/learning/repository/learning-repository.test.ts`
Expected: FAIL，原因是 Repository 模块尚不存在。

- [ ] **Step 3: 实现页面类型、注册表和 Repository**

`src/learning/domain/entry.ts`：

```ts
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
```

`entry-registry.ts` 使用 `entryMetaSchema.safeParse` 检查每个模块，拒绝重复 ID，按日期倒序保存模块，并返回：

```ts
export interface EntryRegistry {
  list(): EntryMeta[];
  getById(id: string): EntryModule | null;
}
```

`learning-repository.ts` 的创建函数必须依次检查：

- `navigationFileSchema.safeParse(navigation)`。
- `validateNavigationStructure(navigation)`。
- 每个页面元信息及其 `topicId`。
- 归属节点必须存在且 `isLeafNode(node)` 为真。
- 发现任何问题时抛出包含全部 issues 的 `Error`，不静默跳过。

`src/learning/registry/entry-modules.ts`：

```ts
import type { EntryModule } from '../domain/entry';

export const entryModules = import.meta.glob<EntryModule>('../entries/**/*.tsx', {
  eager: true,
});
```

`src/learning/repository/index.ts` 导出：

```ts
import navigation from '../navigation.json';
import { entryModules } from '../registry/entry-modules';
import { createLearningRepository } from './learning-repository';

export const learningRepository = createLearningRepository(navigation, entryModules);
```

在 `tsconfig.app.json` 中确保存在 `"resolveJsonModule": true`。

`project-learning.test.ts` 只需导入 `learningRepository` 并断言 `getNavigation().version === 1`；单例创建失败时测试自然失败，因此该测试同时承担真实仓库校验。

- [ ] **Step 4: 验证并提交**

Run: `npm test -- src/learning/repository`
Expected: Repository 与项目校验测试全部 PASS。

```bash
git add src/learning package.json tsconfig.app.json
git commit -m "feat(learning): add entry registry and repository" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: 顶部/左侧导航、阅读页与中性根页面

**Files:**
- Create: `src/components/TopNavigation.tsx`、`src/components/SidebarNavigation.tsx`、`src/components/ReadingLayout.tsx`
- Create: `src/app/AppShell.tsx`、`src/app/HomePage.tsx`、`src/app/EntryPage.tsx`、`src/app/NotFoundPage.tsx`
- Modify: `src/app/App.tsx`、`src/styles.css`、`vite.config.ts`
- Create: `src/test/setup.ts`、`src/app/App.test.tsx`

**Interfaces:**
- Consumes: `LearningRepository`、`NavigationNode`、`EntryModule`。
- Produces: `App({ repository?: LearningRepository })`；`/learn/:entryId` 阅读路由。

- [ ] **Step 1: 配置 Testing Library 并先写 UI 失败测试**

先执行 `npm install -D jsdom @testing-library/react @testing-library/jest-dom`。

`vite.config.ts` 改用 `vitest/config` 的 `defineConfig`，增加：

```ts
test: {
  environment: 'jsdom',
  setupFiles: './src/test/setup.ts',
},
```

`src/test/setup.ts`：

```ts
import '@testing-library/jest-dom/vitest';
```

`App.test.tsx` 使用 `createLearningRepository` 构造空仓库和含一个条目的仓库，验证：

- 空仓库根页面出现“从顶部或左侧选择一个知识领域开始学习”。
- 页面不出现“近期学习”。
- 顶部只渲染一级节点；左侧只渲染当前一级下的二级和三级。
- 点击条目链接后显示该页面的标题和正文。

- [ ] **Step 2: 运行测试并确认失败**

Run: `npm test -- src/app/App.test.tsx`
Expected: FAIL，原因是路由和导航组件尚未实现。

- [ ] **Step 3: 实现应用壳与路由**

组件职责：

- `TopNavigation`：仅接收一级节点、当前 ID 和选择回调，以按钮切换当前领域。
- `SidebarNavigation`：仅渲染当前领域下的二级和三级；页面链接使用 `/learn/${entry.id}`。
- `AppShell`：根据当前 URL 中的 `entryId` 推导所属一级领域；根页面使用用户选择或第一个一级节点。没有节点时隐藏空导航区域。
- `HomePage`：只显示中性选择提示。
- `EntryPage`：通过 `useParams` 调用 `repository.getEntry(id)`；找不到时渲染 `NotFoundPage`，否则将 `entry.default` 作为组件渲染到 `ReadingLayout`。
- `App`：组合 `BrowserRouter`、`AppShell` 和 `Routes`，并允许测试注入 Repository。

`App.tsx` 的公开形式：

```tsx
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
```

布局采用桌面端顶部导航 + 固定宽度左侧栏 + 中央阅读区；移动端顶部导航可横向滚动，左侧导航折叠为可展开区域。视觉细化应遵循 frontend-design 技能，避免通用后台模板感。

- [ ] **Step 4: 验证并提交**

Run: `npm test -- src/app/App.test.tsx && npm run build`
Expected: UI 测试 PASS，构建成功。

```bash
git add src package.json package-lock.json vite.config.ts
git commit -m "feat(app): add navigation shell and reading route" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: AI 运行资产、验证脚本与清理协议

**Files:**
- Create: `ai/sop/daily-entry.md`
- Create: `.claude/skills/daily-entry/SKILL.md`
- Create: `ai/memory/preferences.md`
- Create: `ai/evals/daily-entry/cases.json`
- Create: `scripts/verify-ai-assets.mjs`、`scripts/clean-ai-tmp.mjs`

**Interfaces:**
- Produces: `npm run validate:ai`、`npm run clean:ai`；可由后续真实内容任务调用的 `daily-entry` 基线 Skill。

- [ ] **Step 1: 先验证当前缺失资产会失败**

临时执行 `node scripts/verify-ai-assets.mjs`。
Expected: 在脚本或资产创建前不能通过；随后按下述契约实现，而不是保留失败脚本。

- [ ] **Step 2: 创建 SOP、Skill、偏好与合成评估**

`daily-entry` SOP 必须包含以下固定步骤：

1. 阅读学习提炼、课程转录和可选结构参考。
2. 清理转录噪声，区分用户理解与课程原文。
3. 优先复用现有叶子节点，必要时按最多三级更新导航。
4. 生成一个每日 TSX 页面，不保存原文或 JSON 内容副本。
5. 运行 `npm run verify` 和必要的浏览器检查。
6. 删除任务临时目录，检查 Git 状态。
7. 根据验证结果和用户反馈决定是否更新评估、Skill 或偏好记忆。

`SKILL.md` 使用以下 frontmatter，正文只引用 SOP 和验证命令，不复制长篇流程：

```markdown
---
name: daily-entry
description: Use when the user provides daily learning notes or a course transcript to classify, generate a daily-driver entry, validate the result, clean temporary artifacts, and evolve reusable project assets.
---

Read `ai/sop/daily-entry.md` and follow it completely. Before finishing, run the SOP's verification and cleanup steps and report any item that still needs human review.
```

`preferences.md` 初始只记录本次会话已明确确认的偏好：人主导且 AI 高自动化、只保留最终成果、临时产物验证后删除、根页面不展示近期学习。每条附日期 `2026-12-14`、来源和适用范围。

`cases.json` 使用合成输入，至少包含一个“同一主题连续学习”案例和一个“无效深层导航”案例；预期字段包括 `navigationDepthAtMost: 3`、`oneDailyPage: true`、`rawTranscriptPersisted: false`、`temporaryArtifactsRemoved: true`。明确该文件是评估规范，不宣称已自动评估内容质量。

- [ ] **Step 3: 实现资产验证与清理脚本**

`verify-ai-assets.mjs` 必须检查：

- `AGENTS.md`、`CLAUDE.md`、`CONTRIBUTING.md`、`docs/ai-operating-system.md` 存在。
- `daily-entry` 的 SOP 和 Skill 存在，Skill 包含 `name`、`description`，且正文引用的 SOP 存在。
- `cases.json` 可解析、案例 ID 唯一、预期字段完整。
- `git ls-files .ai-tmp` 输出为空，防止临时文件被提交。
- 发现问题时逐条输出并以退出码 1 结束；全部通过时输出资产数量。

`clean-ai-tmp.mjs` 只能删除当前项目根目录下精确路径 `.ai-tmp`；删除前解析路径并校验父目录，防止误删其他位置。

注册脚本：

```bash
npm pkg set scripts.validate:ai="node scripts/verify-ai-assets.mjs"
npm pkg set scripts.clean:ai="node scripts/clean-ai-tmp.mjs"
```

`npm run validate:ai` 只检查评估资产的结构和引用；Skill 的实际内容评估由 AI 按 SOP 在会话中执行，不用结构校验冒充质量评估。

- [ ] **Step 4: 验证、清理并提交**

Run: `npm run validate:ai && npm run clean:ai`
Expected: AI 资产校验通过；`.ai-tmp` 不存在。

```bash
git add .gitignore ai .claude scripts package.json
git commit -m "chore(ai): add daily entry assets and checks" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: 统一验证、浏览器验收与项目说明

**Files:**
- Modify: `package.json`、`README.md`
- Verify: 全部源码、测试、AI 资产和 Git 工作区

**Interfaces:**
- Produces: 单一质量门禁 `npm run verify`，以及可重复执行的浏览器验收流程。

- [ ] **Step 1: 配置统一验证命令**

在 `package.json` 中确保：

```json
{
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b --pretty false",
    "validate:learning": "vitest run src/learning/repository/project-learning.test.ts",
    "validate:ai": "node scripts/verify-ai-assets.mjs",
    "clean:ai": "node scripts/clean-ai-tmp.mjs",
    "verify": "npm run lint && npm run typecheck && npm run test && npm run validate:learning && npm run validate:ai && npm run build"
  }
}
```

保留脚手架已有的 `dev`、`build`、`preview` 脚本。

- [ ] **Step 2: 运行全量验证**

Run: `npm run verify`
Expected: lint、typecheck、全部 Vitest 测试、真实仓库校验、AI 资产校验和生产构建全部通过；任何失败都必须修复后重跑，不得跳过。

- [ ] **Step 3: 启动开发服务器并进行浏览器验收**

启动：`npm run dev -- --host 127.0.0.1`

使用 Playwright 检查：

1. 桌面端 `1440 × 900`：页面无控制台错误；中性根页面不显示近期学习；空导航状态没有空白侧栏或错位。
2. 移动端 `390 × 844`：无横向溢出，根页面文字不截断。
3. 使用测试注入或临时测试数据验证顶部一级与左侧二三级行为；若创建临时文件，验证后必须删除并重新运行 `npm run verify`。

- [ ] **Step 4: 清理并检查仓库卫生**

Run: `npm run clean:ai && git status --short`
Expected: `.ai-tmp` 不存在；除本任务待提交文件外无临时产物。`dist/` 和 `node_modules/` 均被忽略。

- [ ] **Step 5: 更新 README 并提交**

`README.md` 至少包含：项目定位、启动命令、验证命令、目录说明，以及 `AGENTS.md`、`CONTRIBUTING.md`、`docs/ai-operating-system.md`、设计规范的链接。明确当前没有学习内容，首个真实输入将用于验证并继续演进 `daily-entry` Skill。

```bash
git add package.json README.md
git commit -m "docs: add project usage and verification guide" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>"
git status --short
git log --oneline -8
```

Expected: 工作区干净，初始化任务完成，可进入首个真实学习内容验收。
