import type { EntryMeta } from '../domain/entry';

export const meta: EntryMeta = {
  id: '2026-12-14-agentic-ai-engineering',
  date: '2026-12-14',
  title: 'Agentic AI：从任务分解到评估驱动的工程方法论',
  topicId: 'agentic-ai-engineering',
};

export default function AgenticAiEngineeringEntry() {
  return (
    <>
      <p>
        学习 Andrew Ng（吴恩达）的 DeepLearning.AI 短课程《Agentic
        AI》后，如果只记住“反思、工具、规划、多智能体”四个名词，很容易把它当成一门介绍概念分类的概论课。但贯穿全课的真正主线是一条工程生命周期：<strong>如何将模糊的人类任务分解为离散步骤，快速搭建端到端工作流，再通过评估（Evals）与误差分析（Error
        Analysis）持续迭代，最终把 Demo 变成可靠的生产系统。</strong>
      </p>

      <h2>一、为什么需要 Agentic AI？</h2>
      <p>
        传统的 LLM 调用方式是直接生成（Zero-shot
        Prompting），就像要求一个人“不用退格键，坐下来一次性写完一篇文章”。面对深度研究、复杂代码或严谨的数据处理时，这种方式往往只能给出流于表面的答案。
      </p>
      <p>
        人类解决复杂问题通常是迭代式的：先列大纲，再调研资料，写出初稿，然后自我批评并反复修订。Agentic AI
        Workflow（智能体工作流）正是模拟这一过程——基于 LLM，通过执行多个离散步骤来完成任务。
      </p>
      <blockquote>
        <p>
          <strong>性能锚点（HumanEval 基准实验）：</strong>在代码生成基准
          HumanEval 上，GPT-3.5 直接生成的正确率为 48%，GPT-4 直接生成提升至
          67%；但用“生成 + 反思”的智能体工作流包裹 GPT-3.5，其性能提升幅度<strong>超过了直接换用 GPT-4</strong>。
        </p>
      </blockquote>
      <p>
        这个实验揭示了 Agentic AI 的工程本质：<strong>用更多的推理步骤、延迟和 Token
        成本，去换取任务质量的跃升。</strong>此外，工作流还带来了并行化（Parallelism，如同时抓取多个网页）和模块化（Modularity，自由替换不同厂商的模型与工具）的优势。
      </p>

      <h2>二、核心认知：自主性频谱与任务分解</h2>

      <h3>1. 自主性频谱（Degrees of Autonomy）</h3>
      <p>
        与其争论一个系统“是不是真正的 Agent”，不如用程度（<em>agentic</em>）来衡量它的自主性：
      </p>
      <ul>
        <li>
          <strong>低自主性（Low Autonomy）：</strong>执行步骤完全由工程师硬编码（Hard-coded），LLM
          只负责单步的文本生成或提取。可控性最高，也是目前企业落地最多的形态。
        </li>
        <li>
          <strong>半自主性（Semi-autonomous）：</strong>预定义好工具集，由 LLM
          自主决定调用哪个工具、传入什么参数以及何时停止（如自主搜索并筛选网页的研究智能体）。
        </li>
        <li>
          <strong>高自主性（High Autonomy）：</strong>LLM
          现场决定步骤序列，甚至现场编写并创建新工具。灵活性最高，但可预测性和可控性最低，仍属活跃研究方向。
        </li>
      </ul>

      <h3>2. 核心工程技能：任务分解（Task Decomposition）</h3>
      <p>
        构建智能体工作流的第一步不是选框架，而是把人类正在做的工作拆解为离散的步骤。面对每一步，都要问自己：<strong>这一步能否用
        LLM、一小段代码或一个工具调用来完成？如果不能，作为人类我会如何完成它，能否进一步拆小？</strong>
      </p>
      <p>以“写一篇深度研究文章”为例，任务分解可以逐步迭代深化：</p>
      <ol>
        <li>直接生成（1 步）：效果肤浅。</li>
        <li>
          拆为 3 步：撰写大纲 → 网络搜索 → 基于搜索结果撰写。如果产出文章前后脱节，则继续拆解。
        </li>
        <li>将“撰写”步再拆为 3 步：写初稿 → 通读并自我批评 → 根据批评意见修订。</li>
      </ol>
      <p>在评估应用落地难度时，课程给出了一个从易到难的阶梯：</p>
      <ul>
        <li>
          <strong>发票处理：</strong>有明确 SOP，输入为结构化/纯文本（PDF 转文本后提取字段入库），最容易落地。
        </li>
        <li>
          <strong>客户订单查询：</strong>提取邮件信息 → 查询数据库 → 撰写回复，可引入人工审核（Human-in-the-Loop）。
        </li>
        <li>
          <strong>通用客服：</strong>用户意图多样，步骤无法预先硬编码，需要更灵活的工具调用。
        </li>
        <li>
          <strong>计算机使用（Computer Use）：</strong>涉及多模态界面交互，处于前沿但可靠性仍低。
        </li>
      </ul>
      <p>
        完成分解后，我们用两类构建块（Building
        Blocks）来组装流程：<strong>AI 模型</strong>（LLM、多模态模型、PDF
        转文本等专用模型）与<strong>软件工具</strong>（搜索/邮件等 API、RAG
        信息检索、代码执行环境）。
      </p>

      <h2>三、四大设计模式：自主性递进的工具箱</h2>
      <p>
        课程中的四种设计模式并非彼此孤立，而是沿着“自主性由低到高、可控性由高到低”的谱系排列。实际工程中应从低自主性起步，按需升级。
      </p>

      <h3>1. 反思模式（Reflection）：让模型自我批判</h3>
      <p>
        当单纯堆砌提示词触及性能瓶颈时，可以让 LLM 先生成初稿，再在下一轮调用中按明确标准（事实准确性、语气、可读性）批判自己的输出，最后生成修订版（可换用推理模型进行批判）。例如在
        SQL 生成实验中，引入反思后正确率从 87% 提升至 95%。
      </p>
      <ul>
        <li>
          <strong>外部反馈放大器：</strong>纯靠模型内省容易“一本正经地胡说八道”，引入外部客观反馈效果显著——如运行代码后的报错日志、正则匹配拦截、网络搜索事实核查、代码统计字数，甚至多模态模型对图表的视觉推理。
        </li>
        <li>
          <strong>评估注意：</strong>评估两份输出优劣时，避免使用存在“位置偏见”的成对比较（Pairwise
          Comparison），改用多项 0/1 相加的二元评分细则（Rubric）。
        </li>
      </ul>

      <h3>2. 工具使用模式（Tool Use）：连接真实世界</h3>
      <p>
        LLM 本身并不直接执行函数，而是输出特定格式的调用请求，由外部代码执行后将结果塞回上下文。早期需要手动写提示词并用正则解析输出；现代实践中可使用
        <code>aisuite</code> 等库，从 Python
        docstring 自动生成 JSON Schema，并通过 <code>max_turns</code> 限制最大轮次以防死循环。
      </p>
      <ul>
        <li>
          <strong>代码执行：</strong>无需为每个数学或数据处理需求单独造工具，直接让 LLM 编写 Python
          代码执行，失败时结合反思重试。<strong>安全红线是必须使用 Docker 或 E2B
          等沙箱（Sandbox）隔离执行。</strong>
        </li>
        <li>
          <strong>MCP（Model Context
          Protocol）：</strong>Anthropic 提出的开放标准，通过统一的 Client-Server 协议接入外部数据源与工具，将集成工作量从
          M×N 降为 M+N。
        </li>
      </ul>

      <h3>3. 规划设计模式（Planning）：让模型决定步骤顺序</h3>
      <p>
        在提示词中提供工具列表，要求 LLM 针对用户请求输出一份结构化计划（每步包含任务描述、工具名和参数），再由代码逐步执行。计划格式的可靠性排序为：<strong>JSON
        / XML &gt; Markdown &gt; 纯文本</strong>。
      </p>
      <ul>
        <li>
          <strong>代码即计划（Code as Action）：</strong>面对复杂数据分析（如用 Pandas
          处理销售 CSV），与其不断新增工具，不如直接让 LLM 编写 Python
          代码组合已有函数。研究显示，编写代码的效果优于 JSON 计划，JSON 计划优于纯文本计划。
        </li>
        <li>
          <strong>适用边界：</strong>目前在智能体编程（Agentic
          Coding，生成检查清单并逐步构建软件）中最为成功；在其他业务领域仍偏实验性，因为开发者难以预知运行时生成的计划。
        </li>
      </ul>

      <h3>4. 多智能体模式（Multi-Agent）：模拟团队分工</h3>
      <p>
        将复杂任务拆给多个“角色 Prompt + 专属工具集”的 Agent（如 ChatDev
        中的产品经理、程序员、测试员），便于独立优化与跨项目复用。常见的通信拓扑有三种：
      </p>
      <ul>
        <li>
          <strong>线性顺序模式（Linear / Sequential）：</strong>固定流水线依次传递结果，最简单、最常用，实践中往往效果最好。
        </li>
        <li>
          <strong>层级模式（Hierarchical）：</strong>由 Manager Agent
          分配任务并审核产出，实践中以单一层级为主。
        </li>
        <li>
          <strong>全对全通信模式（All-to-All）：</strong>任意 Agent
          可随时互相发消息，直到共同宣布完成。灵活但结果最难预测，仅适合允许重试的探索性任务。
        </li>
      </ul>

      <h2>四、工程落地闭环：评估与误差分析驱动迭代</h2>
      <p>
        经验较少的团队往往把大量时间花在“构建（Building）”上，却很少做“分析（Analysis）”。实际上，构建智能体系统是在两者之间不断交替的迭代过程，而非线性开发：
      </p>

      <h3>1. 建立端到端评估（End-to-End Evals）</h3>
      <p>
        先快速搭建一个“粗糙但安全”的端到端原型，人工查看输出与运行轨迹（Traces）；随后建立仅含 10–20
        个样本的小型评估集，接受粗糙起步（Quick and dirty）。端到端评估可按“评估手段 ×
        有无真实标签”分为四类：
      </p>
      <ul>
        <li>
          <strong>有标签 + 代码：</strong>如发票到期日提取，统一格式后与人工标注精确比对。
        </li>
        <li>
          <strong>无标签 + 代码：</strong>如营销文案助手，用代码检查字数是否超过限制。
        </li>
        <li>
          <strong>有标签 + LLM-as-a-Judge：</strong>如研究智能体，人工列出黄金标准要点（Gold
          Standard Talking Points），由评判模型统计命中数。
        </li>
        <li>
          <strong>无标签 + LLM-as-a-Judge：</strong>如图表生成，所有样本共用同一份二元评分细则。
        </li>
      </ul>

      <h3>2. 误差分析（Error Analysis）：定位真正的瓶颈</h3>
      <p>
        聚焦失败案例，逐步检查运行轨迹（Trace，单步称为 Span），在电子表格中统计每个组件“明显差于人类专家”的错误频率，再按频率和可修复性排定优先级。
      </p>
      <blockquote>
        <p>
          <strong>关键原则：区分上下游责任。</strong>例如在研究智能体中，若搜索词生成错误率仅为
          5%，而搜索结果本身错误率高达 45%（搜出了低质量博客），就不应去调优下游“筛选 5
          篇来源”的步骤，而应修复搜索组件。
        </p>
      </blockquote>

      <h3>3. 组件级评估（Component-Level Evals）</h3>
      <p>
        端到端评估成本高、噪声大，其他组件的随机性可能掩盖单点优化的效果。因此可以为关键组件单独建立黄金标准数据集——例如为搜索组件准备黄金标准资源列表，用
        F1 分数快速测试不同搜索引擎或参数，调优后再回归端到端验证。
      </p>

      <h3>4. 问题修复手段（按成本递增）</h3>
      <p>
        非 LLM 组件优先调超参数（如 RAG 的 Chunk Size、相似度阈值）或更换供应商。LLM 组件则按以下顺序尝试：
      </p>
      <ol>
        <li>优化 Prompt，增加 Few-shot 示例。</li>
        <li>更换模型（如指令遵循要求高的任务换用前沿大模型）。</li>
        <li>进一步任务分解（拆成多步调用或引入反思）。</li>
        <li>微调（Fine-tuning）：仅在穷尽上述手段、用于成熟应用的最后冲刺时才考虑。</li>
      </ol>

      <h3>5. 延迟与成本优化：质量优先，优化后置</h3>
      <p>
        在输出质量达标之前，不必过早纠结成本。需要优化时，先逐步骤计时与核算费用，定位瓶颈：
      </p>
      <ul>
        <li>
          <strong>延迟：</strong>定位耗时最长的步骤（如最终长文撰写），采用并行化（如并发抓取网页）、换用更小模型或推理更快的服务商。
        </li>
        <li>
          <strong>成本：</strong>对比各环节 Token 费用与第三方 API 按次计费，集中优化占比最高的环节。
        </li>
      </ul>

      <h2>五、总结：从 Demo 到可靠系统的心法</h2>
      <p>
        模式服务于任务分解，评估驱动系统演进。构建 Agentic AI
        的稳健路径是：<strong>从可控的低自主工作流起步，用严谨的评估与误差分析决定下一步把构建精力投向哪里，以及何时引入更高自主性的模式。</strong>
      </p>
    </>
  );
}
