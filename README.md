# daily-driver（日常手记）

由人主导、AI 高自动化协作并持续进化的个人学习知识站点。

项目由两部分组成：

1. **学习成果系统**：把每日学习提炼与课程转录加工为可长期浏览、可维护的三级知识导航和每日阅读页面。
2. **AI 运行系统**：通过 SOP、Skill、确定性脚本、评估和偏好记忆，让 AI 跨会话自主完成加工、验证、清理与资产沉淀。

> **当前状态**：仓库已完成前端骨架与 AI 运行基础建设，**尚未包含任何学习内容**（`src/learning/navigation.json` 为空，`src/learning/entries/` 无每日页面）。首个真实学习输入将用于端到端验证，并继续演进 [`daily-entry` Skill](.claude/skills/daily-entry/SKILL.md) 及其评估。

## 快速开始

要求：Node.js 24+ 与 npm（依赖版本由 `package-lock.json` 锁定）。

```bash
npm install
npm run dev
```

其他常用命令：

```bash
npm run build     # 类型检查并生成生产构建到 dist/
npm run preview   # 本地预览生产构建
npm run lint      # 使用 oxlint 进行静态检查
```

## 统一验证

交付网站、导航或 AI 资产变更前，运行单一质量门禁：

```bash
npm run verify
```

该命令依次执行以下检查，任何一步失败都会以非零状态退出：

| 命令 | 检查内容 |
| --- | --- |
| `npm run lint` | Oxlint 静态检查 |
| `npm run typecheck` | `tsc -b --pretty false` TypeScript 类型检查 |
| `npm run test` | Vitest 单元测试与组件测试 |
| `npm run validate:learning` | 校验真实仓库 `navigation.json` 与 `entries/` 页面归属 |
| `npm run validate:ai` | 校验 SOP / Skill 元信息、引用、评估结构和 `.ai-tmp` 未跟踪状态 |
| `npm run build` | 生产构建验证 |

验证通过后，删除一次性临时产物：

```bash
npm run clean:ai
```

### 浏览器验收流程

涉及 UI、样式或导航行为变更时，除 `npm run verify` 外还需实际打开浏览器检查：

1. 启动开发服务器：`npm run dev -- --host 127.0.0.1`。
2. 使用 Playwright 检查桌面端 `1440 × 900`：无控制台错误；空导航时不渲染空白侧栏或顶部导航；根页面仅显示中性提示，不显示“近期学习”。
3. 使用 Playwright 检查移动端 `390 × 844`：无横向溢出，根页面与阅读页文字不截断；左侧目录折叠为“目录 · <领域>”，点击条目后自动收起。
4. 验证顶部一级领域切换与左侧二三级目录时，可注入测试 Repository，或临时修改 `navigation.json` 并在 `src/learning/entries/` 放入测试页面；验证完成后必须恢复配置、删除临时文件，重新运行 `npm run verify`，并执行 `npm run clean:ai`。

## 目录结构

```text
daily-driver/
├── AGENTS.md                # AI 协作入口与工作闭环
├── CLAUDE.md                # Claude Code 项目入口
├── CONTRIBUTING.md          # 代码、内容、测试与仓库规范
├── docs/                    # 设计规范、实施计划与 AI 运行系统文档
├── ai/
│   ├── sop/                 # 可复用的详细流程说明
│   ├── memory/              # 已确认的用户协作偏好
│   └── evals/               # Skill 合成评估用例
├── .claude/skills/          # 项目级可触发 Skills
├── scripts/                 # 确定性验证与临时产物清理脚本
└── src/
    ├── app/                 # 路由与应用外壳（App、AppShell、HomePage、EntryPage、NotFoundPage）
    ├── components/          # 顶部导航、左侧目录与阅读排版组件
    └── learning/
        ├── domain/          # 导航与页面元信息的类型、Schema 和纯函数
        ├── registry/        # 每日 TSX 页面发现与元信息索引
        ├── repository/      # 隔离导航与页面读取的公开查询接口
        ├── entries/         # 每日学习 TSX 页面（按日期积累）
        └── navigation.json  # 唯一持久化导航配置（最多三级）
```

运行期间的计划、草稿、复现脚本和验证截图统一放入被 Git 忽略的 `.ai-tmp/<task-id>/`，验证通过后删除。

## 协作文档

- [AGENTS.md](AGENTS.md)：跨代理工作入口与默认任务闭环
- [CONTRIBUTING.md](CONTRIBUTING.md)：模块边界、TypeScript/React、导航、内容与测试规范
- [docs/ai-operating-system.md](docs/ai-operating-system.md)：AI 人机职责、资产生命周期与自进化机制
- [docs/superpowers/specs/2026-12-14-daily-driver-design.md](docs/superpowers/specs/2026-12-14-daily-driver-design.md)：项目目标、范围、知识架构与取舍
- [ai/sop/daily-entry.md](ai/sop/daily-entry.md)：每日学习内容加工 SOP
