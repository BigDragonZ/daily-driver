# 已确认偏好记忆

本文件只记录用户已明确确认的协作偏好。每条记录附来源、日期和适用范围；一次性要求不自动升级为长期偏好，用户可随时要求修改或删除。

- 人主导且 AI 高自动化协作：人负责目标、输入、偏好与最终验收；AI 自主完成理解、规划、加工、实现、验证、清理和资产沉淀，不因可自行判断的细节反复等待提示，但不可逆、外部发布和核心规则变更需明确授权。
  - 来源：`docs/superpowers/specs/2026-12-14-daily-driver-design.md` 第 1–2 节；根目录 `AGENTS.md`
  - 日期：2026-12-14
  - 范围：所有任务的人机分工与自动化边界

- 只保留最终成果：每次任务只提交最终页面、代码、文档和必要的正式资产，不保留原始转录副本、内容 JSON 副本、中间草稿或无复用价值的空框架。
  - 来源：`docs/superpowers/specs/2026-12-14-daily-driver-design.md` 第 4、6、7.2、8 节；`CONTRIBUTING.md` 第 5 节
  - 日期：2026-12-14
  - 范围：每日页面生成、文档与 AI 资产变更、Git 提交

- 临时产物验证后删除：一次性计划、草稿、复现脚本和日志快照只放入 `.ai-tmp/<task-id>/`，验证通过后全部删除并检查 Git 状态；正式测试和评估用例不得误删。
  - 来源：`docs/ai-operating-system.md` 第 5 节；`CONTRIBUTING.md` 第 7–8 节
  - 日期：2026-12-14
  - 范围：所有任务的临时文件与验证清理流程

- 根页面不展示近期学习：网站根页面保持中性入口，不显示“近期学习”或虚构学习内容，不提前设计主页内容。
  - 来源：`docs/superpowers/specs/2026-12-14-daily-driver-design.md` 第 3.2 节；`docs/superpowers/plans/2026-12-14-daily-driver-foundation.md` Global Constraints
  - 日期：2026-12-14
  - 范围：根页面 `HomePage` 与网站信息架构

- 学习站点与课程原文边界：当前学习页面统一生成在 `daily-driver` 项目中；课程转录原文取自 `/Users/naihe/Documents/tools/youtube_learning/input/`，只读引用不复制原文。不要混入 `academy/` 项目的建科流水线或学习状态。已学/在学课程的路径、名称与页面路由对应关系维护在 `docs/learning-course-map.md`，每次新增课程页面时同步更新。
  - 来源：2026-12-15 用户明确纠正“你现在是在 daily-driver 项目，不要被另一个项目干扰，我们只是需要他的课程内容”，并要求记录已学课程路径、名称和页面的对应关系
  - 日期：2026-12-15
  - 范围：课程学习规划、`daily-entry` 页面生成与跨会话上下文恢复
