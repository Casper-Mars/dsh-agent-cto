# 概念页：persona 槽位与遮蔽

dsh 的系统提示词是**按段落拼**的，段落靠 order 排序、同名靠作用域遮蔽。角色包"接管"默认人格靠的不是新增一段，而是**用同名段在更近的作用域里遮蔽掉默认值**。理解这一点，才能理解为什么 persona 必须放在 preset 层。

## 槽位

- 段名固定为 `deployment:persona-prefix`，见 `src/assets.ts#PERSONA_SECTION`。
- order 取自宿主的具名槽 `getSectionOrder('DEPLOYMENT_PERSONA_PREFIX')`，宿主里等于 **0**。
- 宿主第一方段落的 order 分布：`0` persona 前缀 ／ `10000` harness 源码 ／ `10100` web 表层 ／ `10200` persona 后缀。中间是空档，外部插件可以用，但别抢 0。

## 遮蔽规则

- `agent.ctx` 里注册的段只影响该 agent，并且**遮蔽同名全局段**——所以角色包和宿主默认 persona 段同名，是刻意的接管，不是覆盖别人。
- 同一 scope 注册两个同名段会打架（后注册胜还是报错取决于宿主实现，未验证）。这就是 AGENTS.md 里"一个 profile 只装一个角色包"那条硬规则的来由。
- `complete: true` 的段会顶掉整份提示词；同时存在两个有效 complete 时组装直接失败。角色包永远不要用它。

## 为什么必须放 preset 层

persona 跟着 preset 组合同生共死：切 preset 时旧 scope 销毁、新人设随新 scope 挂载，首轮前切换也正确。放在宿主层则相反——只在 `agent/created` 注入一次，用户在首轮前切到别的 preset 会留在旧人设上。

宿主层插件 `cto-domain` 现在什么都不注册，只在被误挂到宿主层时 warn；persona 的唯一注册点是 `src/assets.ts#apply`。

## 与"进场规程"的关系

persona 正文里有一条「拿到涉及某个代码仓库的任务，先读仓库根 AGENTS.md」。它是 persona（schema 的下发载体），不是 Wiki；两套东西的分工是：persona 定行为，AGENTS.md 定本仓库的硬规则，本目录定业务知识。
