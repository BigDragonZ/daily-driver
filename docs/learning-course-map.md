# 课程来源与页面映射表

> 用途：记录已学习 / 进行中的课程原文路径、课程名称与 daily-driver 知识页面之间的对应关系，避免跨会话遗忘或与其他项目混淆。
> 维护规则：每次新增或更新课程学习页面时，同步更新本表（见 `ai/sop/daily-entry.md`）。

## 1. 项目与素材边界

- **当前项目**：`daily-driver`（`/Users/naihe/Documents/daily-driver`），个人学习知识站点，唯一产出为 `src/learning/entries/` 下的 TSX 阅读页与 `src/learning/navigation.json`。
- **课程原文来源**：`/Users/naihe/Documents/tools/youtube_learning/input/`（只读引用，严禁复制原始转录或内容 JSON 到本仓库）。
- **隔离项目**：`/Users/naihe/Documents/academy/` 是另一套独立学习系统。除非用户明确要求，否则不要读取或套用其 KP 图谱、`new_subject.py` 建科流水线、`state/` 或 `content/` 状态。

## 2. 课程与页面对应关系

| 课程 ID | 课程名称 | 原文路径（`tools/youtube_learning/input/` 下） | 导航归属（`navigation.json`） | daily-driver 页面与路由 | 状态 |
| --- | --- | --- | --- | --- | --- |
| `DLA_Agentic_AI` | Andrew Ng（吴恩达）《Agentic AI》（DeepLearning.AI，5 模块 31 讲） | `DLA_Agentic_AI/` | `agentic-ai-engineering`（人工智能 / Agentic AI / 工程方法论与设计模式） | `src/learning/entries/2026-12-14-agentic-ai-engineering.tsx`<br>《Agentic AI：从任务分解到评估驱动的工程方法论》<br>路由：`/learn/2026-12-14-agentic-ai-engineering` | 已生成（已提交，PR #1） |
| `DLA_AI_Prompting_Full` | Andrew Ng（吴恩达）《Full AI Prompting Course with Andrew Ng》（单集长课） | `DLA_AI_Prompting_Full/01-Full AI Prompting Course with Andrew Ng.md` | `ai-prompting-workflows`（人工智能 / AI 素养与提示词协作 / 上下文、推理与多模态实践） | `src/learning/entries/2026-12-15-ai-prompting-collaboration.tsx`<br>《从“提问”到“协作”：2026 年 AI 高级用户的心智模型》<br>路由：`/learn/2026-12-15-ai-prompting-collaboration` | 已生成（待人工验收提交） |
| `DLA_Spec_Driven_Dev` | Andrew Ng / Paul Ehrlich（JetBrains）《Spec-Driven Development with Coding Agents》（单集长课） | `DLA_Spec_Driven_Dev/01-Full Course_ Spec-Driven Development with Coding Agents.md` | `spec-driven-agent-coding`（人工智能 / Agentic AI / 规范驱动与编码智能体） | `src/learning/entries/2026-12-15-spec-driven-development.tsx`<br>《规范驱动开发（SDD）：用章程、功能规范与 Skills 驾驭编码智能体》<br>路由：`/learn/2026-12-15-spec-driven-development` | 已生成（待人工验收提交） |

## 3. 下一步学习方向（已确认）

- **下一门主攻课程**：`HY_ML_2026/` —— 李宏毅《機器學習 2026》（共 11 讲）
  - **原文路径**：`/Users/naihe/Documents/tools/youtube_learning/input/HY_ML_2026/`
  - **选择理由**：延续已完成的 `DLA_AI_Prompting_Full` → `DLA_Agentic_AI` → `DLA_Spec_Driven_Dev` 的 AI 工程与 Agent 实战主线。前 4 讲深入 OpenClaw 源码级 Agent 解剖、Context Engineering（上下文工程）与多 Agent 互动；第 8 讲聚焦 Harness Engineering（智能体引导脚手架）；中间穿插 Flash Attention / KV Cache / RoPE 补齐推理底层；末 3 讲探讨 Reasoning、自我修正与自我成长 AI。
  - **当前状态**：下一步主攻；已按内容拆分为 4 个阶段（共 7 篇页面规划），粗纲待用户确认后逐阶段生成。
  - **阶段划分（每阶段对应独立页面）**：
    1. **Agent 解剖与上下文工程（第 1–4 讲，2 篇）**：OpenClaw 底层运行机制与安全边界；Context Engineering 压缩/记忆与多智能体交互及科研冲击。
    2. **推理加速与位置编码底座（第 5–7 讲，2 篇）**：Flash Attention 与 KV Cache 优化；位置编码演进（Sinusoidal → RoPE → 长度外推 → NoPE）。
    3. **Harness Engineering 与自我修正（第 8–9 讲，2 篇）**：规则文件、工具设计与评估反馈闭环；Decoding / Workflow 反思到 Reasoning 的演进。
    4. **自我成长 AI（第 10–11 讲，1 篇）**：自定义 Loss 与测试时训练、Harness 演化（GEPA / DSPy）与协同进化风险。
  - **启动方式**：先通读 `input/HY_ML_2026/` 转录生成阶段性粗纲供诊断，确认导航归属与详略后，按阶段逐篇生成正式 TSX 页面。

## 4. 后续候选课程（尚未开始学习）

- `HY_GenAI_ML_Intro_2025/`：李宏毅《生成式人工智慧與機器學習導論 2025》（11 讲，偏生成式 AI 原理、模型微调与评估）。
- `DLA_MLOps/`：DeepLearning.AI《Machine Learning Engineering for Production》（40 集，偏生产部署与监控）。
- 完整课程池见 `/Users/naihe/Documents/tools/youtube_learning/input/`。
