# AGENTS.md - dsh-agent-cto

面向在本仓库工作的 agent 的硬规则。人类安装与使用说明见 [README.md](./README.md)。

## 0. 进场（任何 agent 先做这一步）

1. 先把本文件读完再动手。本文件的规则优先于 agent 自带的通用规则；发现冲突时在这里写明冲突点，不默默按自己的来。
2. 按 [§3](#3-分层谁能改什么) 只改自己那一层，不顺手重构别的层。
3. 交付前跑完 [§5](#5-常用命令) 的命令，不得用 skip / todo 掩盖失败。

## 1. 这个仓库是什么

`@casper-mars/dsh-agent-cto` 是 dsh 的 CTO（技术决策者 + 架构师）领域**原生单包**，产物是「人设 + 只读
Skill + agent preset」，不是业务应用。

- **原生单包**：不依赖任何外部 agent core 包；`dsh plugin add` 装本包即可。
- **零工具**：本包不声明任何 tools 实现（无 `tools()`，也无 `toolNames` 字段）；能力由
  `cordis.patch.yml` 的 preset 组合 dsh 内置插件提供。
- **零状态**：不写盘、不建资产目录、没有 bootstrap；12 个 Skill 只从包内 `skills/` 读取并注册。
- **只读 Skill**：Skill 正文不会被运行时改写。
- **知识层**：`wiki/` 只放"从代码里读不出来的东西"（为什么这样设计、边界在哪、别碰哪儿），入口
  `wiki/index.md`。锚点写成 `文件#符号`，不写行号（行号必然漂移）。`wiki/` 不进 npm 包
  （`package.json` 的 `files` 白名单不含它），也不注册成 Skill——那是每轮上下文成本，知识页必须按需读。
- **人设唯一来源**：`src/persona.ts` 的 `CTO_PERSONA`，由 preset 层的 `cto-assets`
  （`src/assets.ts`）注册进 preset scope 的 `deployment:persona-prefix` 槽位，随 preset 组合启停；
  宿主层 `src/plugin.ts`（`cto-domain`）不再注入 persona，误挂宿主层只 warn。
- **环境基线**：dsh `>=0.2.1-rc.2 <0.3.0`（已验证 `0.2.1-rc.2` 与 `0.2.2-rc.1`）、Node ≥ `22.19.0`、pnpm ≥ `11.7.0`。
  兼容范围**唯一真源**是 `package.json` 的 `engines.dsh`；放宽/收缩前必须 `pnpm compat <版本>` 实测。

## 2. 角色边界

- 本包只承载 **CTO（技术决策者 + 架构师）** 一个角色，五类职责顺序固定、不许跳步：
  决策 → 设计 → 评审 → 治理 → 拆任务。
- 不下场编码、不改业务代码；编码与验收由开发 Agent 执行。
- 方案不写排期与人日；任务计划不写文件名、函数名、提交顺序。

## 3. 分层（谁能改什么）

| 层 | 位置 | 规则 |
|----|------|------|
| Skill 正文 | `skills/<name>/SKILL.md` | 唯一真源，不在 `src/` 内联；正文必须点名本 Skill 的每个随包文件 |
| 随包文件 | `skills/<name>/assets/`、`skills/<name>/references/` | 只放被该 `SKILL.md` 引用的模板与参考文档；新增 / 删除必须同步自检清单 |
| Skill 元数据 | `src/domain.ts` | 增删技能时改，`dir` 一律 `import.meta.url` 推导 |
| 人设 | `src/persona.ts` | 只改文案，不改导出名，≤ 90 行 |
| 业务知识 | `wiki/<类型>/*.md` | 只写代码里读不出来的东西；每页必须在 `wiki/index.md` 挂一行；锚点用 `文件#符号`，不许用行号 |
| 插件行为 | `src/plugin.ts` | 注册 / 回滚 / 人设生命周期 |
| Skill 加载 | `src/firmware.ts` | 只解析 `name` / `description` / `whenToUse`，无副作用 |
| 装配 | `cordis.patch.yml` | preset 与默认值，`id`/`name`/`inject` 必须与 `src/plugin.ts` 一致 |

## 4. 硬规则

1. **一个 profile 只装一个角色包**（pm / cto 双装会互相覆盖 default preset 与人设槽位）。
2. `src/plugin.ts` / `src/firmware.ts` 与 `dsh-agent-dev`、`dsh-agent-pm` 同源：改一处必须三仓同改并各自跑测试。
3. 角色包不做子 agent 编排，不挂 `tool-subagent`；跨角色协作走驿传派单。界面设计已独立为
   `dsh-agent-uiux` 包，本包不声明 `designer` preset。
4. 十二个技能的 `description` / `whenToUse` 必须互斥，不得出现其它技能名（防路由串线，
   §10 L4′，`tests/domain.spec.ts` 机械校验）。
5. **Skill 资产双向可追溯**：`references/` 与 `assets/` 下每个文件都必须在对应 `SKILL.md` 正文被点名；
   正文点名的路径也必须真实存在（`tests/domain.spec.ts` 断言）。
6. **自检清单与计数同步**：`scripts/verify-install.mjs` 的 `EXPECTED_SKILLS` / `EXPECTED_ASSETS` /
   `EXPECTED_REFERENCES` 是唯一真源，当前 43 项（12 SKILL + 13 assets + 18 references）；增删文件必须同步
   `tests/verify-install.spec.ts` 的计数断言与 README。
7. frontmatter 只有 `name` / `description` / `whenToUse` 三个字段，单行扁平标量，`name` 必须等于目录名。
8. 不在本仓库改 `dsh-agent-dev` / `dsh-domain` / `dsh-agent-pm`；不执行 `npm publish` / `pnpm publish`。
9. 交付前跑 `pnpm typecheck`、`pnpm test`、`pnpm build`、`pnpm verify:install`、`pnpm lint:wiki`；
   不得用 skip / todo 掩盖失败。
10. **改代码要同 commit 更新对应 wiki 页**：`src/assets.ts` → `wiki/modules/preset-assembly.md` +
   `wiki/concepts/persona-slot.md`；`src/plugin.ts` / `src/firmware.ts` → `wiki/pitfalls/three-repo-sync.md`；
   `cordis.patch.yml` → `wiki/modules/preset-assembly.md`；`src/persona.ts` 的说明性段落 → 同时核对本节与 §1。
   `lint:wiki` 只查锚点是否还存在，查不出"描述过时"，所以这一条靠人，不靠脚本。

## 5. 常用命令

| 命令 | 作用 | 成功判据 |
|------|------|----------|
| `pnpm typecheck` | `tsc --noEmit` | 退出码 0 |
| `pnpm test` | `vitest run`（6 个 spec） | 全部 passed、0 failed、0 skipped |
| `pnpm build` | 清理 → 类型检查 → 编译 → 复制 patch | `dist-server/index.js` 与 `dist-server/cordis.patch.yml` 存在 |
| `pnpm verify:install` | 包内 43 项资产自检 | 43 行 PASS、退出码 0 |
| `pnpm lint:wiki` | `wiki/` 锚点存活 + 索引双向一致 + 大小写唯一 | 全部 PASS、锚点计数正常、退出码 0 |
| `make check` | build → test → verify → pack | 全绿 |

`verify:install` 默认检查包内 `skills/`，未安装也能全 PASS；`--assets <dir>` 只用于手工核查其它目录。

## 6. 提交与文档

- Conventional Commits：`<type>(<scope>): <描述>`，`type` ∈ `feat|fix|docs|test|chore`；
- 一次逻辑改动一个 commit；提交前 `git status --short` 与 `git diff --stat` 只应有预期文件；
- 不提交 `node_modules/`、`dist/`、`dist-server/`、日志与临时文件；
- 技能数量 / 自检条数 / 命令 / 装配变化，必须在同一 commit 同步 `README.md` 与本文件。
