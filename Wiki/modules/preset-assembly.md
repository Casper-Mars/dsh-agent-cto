# 模块页：preset 装配

**职责**：决定这个角色包被装进 dsh 后长什么样——默认 preset 是谁、主会话拿哪些工具、上下文压缩由谁挂。

**不做什么**：不实现任何工具；不注册 persona 与 Skill（那是 `cto-assets` 的活）；不写业务逻辑。

## 结构

一次 `insert` 完成两层装配：

1. `agent-preset-registry`：把默认 preset 指向 `cto`。主会话和驿传 `ensureSession` 都取这个默认值。
2. `preset-cto`：唯一 preset，`order: 10`，内部 16 项工具面，顺序固定。

16 项的形状见 `cordis.patch.yml#preset-cto`，拆成四类：

- 角色资产 1 项：`cto-assets`（persona + 12 个 Skill）。
- 呈现与外部工具：`tool-presentation`（mode `ptc`）、`echuan-tools`、`task-tools`。
- 7 个内置工具：fs、bash、jobs、skill、todo、web、schedule。
- 三个组：`planning`（plan-mode）、`workflow`（workflow-ptc + tool-workflow）、`compaction`（compaction-basic + command-compact + tool-result-pruner）。

## 不变量（改装配时必须守住）

- **只许 `insert`，不许顶层覆盖条目**。角色包是叠加物，不是所有权声明；测试会拒绝任何顶层 override。
- **只有 4 项允许带 `config`**：`tool-todo`、`tool-presentation`、`tool-subagent-fork`、以及 `cordis:group`。其余工具带 config 会被测试拒绝——加配置不是"顺手增强"，是越界。
- **`registry.default` 只能有一个角色包写**。本包持有；其他角色包合并时必须关闭这一行，否则换角色时默认值互相踩。
- 工具面数量与顺序由 `tests/patch.spec.ts#工具面` 断言，改数量等于改契约，必须同 PR 改测试与 AGENTS.md。

## 已知坑

- **压缩后端必须在 preset 里自己挂**。`dsh-web-app` 已把宿主层的 `compaction-basic` 与 `command-compact` 关掉，缺 `compaction` 组就等于没有 `/compact`、也没有自动压缩（0.9.4 修过这个问题）。
- **`tool-presentation` 默认 `ptc`**：模型只看得到 `run_code` 加一份由可见工具生成的 TS SDK。要回退成逐个工具直调，把 `mode` 改成 `native` 即可，不需要动其他项。

## 入口

改装配：`cordis.patch.yml#preset-cto`。改注册行为：`src/assets.ts#apply`。
