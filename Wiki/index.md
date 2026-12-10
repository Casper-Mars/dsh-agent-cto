# Wiki 索引

本仓库的业务知识层。原始素材就是仓库本身（代码 + git 历史），所以没有单独的 raw 目录；
规则在 [AGENTS.md](../AGENTS.md)；这里只放**从代码里读不出来的东西**：为什么这样设计、边界在哪、别碰哪儿。

读的顺序：先看下表找到相关页，再顺着页里的锚点去看代码。锚点写成 `文件#符号`，不写行号——行号会漂。

| 页面 | 一句话 | 主要锚点 |
|---|---|---|
| [modules/preset-assembly](modules/preset-assembly.md) | preset 怎么装、16 项工具面从哪来、persona 与 Skill 谁在哪一层注册 | `cordis.patch.yml#preset-cto` |
| [concepts/persona-slot](concepts/persona-slot.md) | `deployment:persona-prefix` 槽位的遮蔽机制，以及为什么一个 profile 只能装一个角色包 | `src/assets.ts#PERSONA_SECTION` |
| [pitfalls/three-repo-sync](pitfalls/three-repo-sync.md) | plugin 与 firmware 跟 dev、pm 三仓同源，改一处要三家同改 | `src/plugin.ts#registerDomainFirmwareSkills` |
| [pitfalls/agents-md-drift](pitfalls/agents-md-drift.md) | 硬规则活下来了、说明性文字烂了——一个真实的漂移案例 | `AGENTS.md#硬规则` |
