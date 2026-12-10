# 坑：三仓同源

`src/plugin.ts` 与 `src/firmware.ts` 和 `dsh-agent-dev`、`dsh-agent-pm` 是**同源实现**——注册语义、回滚、LIFO 卸载、日志包装、服务探测都一模一样，只有领域常量、插件 id 和标签不同。

## 症状

只在一个仓库里修了一个 bug（比如服务探测在 `agent.ctx` 还没 inject 时抛错），另外两个仓库继续带着同样的 bug，而且要等下一个角色包踩到才发现。

## 规矩

改 `src/plugin.ts#registerDomainFirmwareSkills` 或 `src/firmware.ts#parseFirmwareSkillMarkdown` 这类同源代码时，必须三仓同改，并各自跑一遍测试。对应 AGENTS.md 的硬规则第 2 条。

## 为什么不做成共享包

把公共部分抽成 `@casper-mars/dsh-agent-core` 会更省事，但会让三个角色包都依赖一个外部核心包——而本包的设计前提是**原生单包**：`dsh plugin add` 装一个包就能用，不引入任何外部 agent core 依赖。这是一个有代价的选择，不是疏忽：代价就是同源代码必须人工同步。

改这个决定之前，先看 `src/plugin.ts#ROLE` 附近的文件头注释——那里写了同源基线与当时的权衡。
