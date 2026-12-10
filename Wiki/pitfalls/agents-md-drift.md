# 坑：AGENTS.md 会漂移，而且没人发现

## 症状

0.10.2 之前，AGENTS.md §1 写着「人设唯一来源：`src/persona.ts` 的 `CTO_PERSONA`，由插件注入 **depth 0 根会话**；`preset-cto` 不挂 persona」。这句话在更早的版本是对的，但人设后来下沉到了 preset 层的 `cto-assets`，宿主层 `src/plugin.ts` 早就不再注入 person——而**说明性文字没人改**。

它是在 0.10.2 改人设时被人肉读代码才发现的，不是任何检查发现的。

## 根因

- 硬规则（§4）活下来了，因为它有测试和流程照着执行；
- 说明性文字（§1 的"这个仓库是什么"）没有任何东西引用，改代码时不会有人想起它；
- 当时仓库里 `grep -rln "AGENTS.md" tests scripts` 为空——没有任何测试或脚本引用这份文件。

## 现在怎么防

1. `make check` 里的 `lint:wiki` 校验 Wiki 页里的锚点（`文件#符号`）是否还存在。它治不了语义漂移，但能治"引用的东西已经没了"。
2. 改 `src/assets.ts`、`src/plugin.ts`、`src/domain.ts`、`src/persona.ts`、`cordis.patch.yml` 时，必须同 commit 检查 AGENTS.md §1 与对应 Wiki 页是否还成立。
3. 本页就是这条规矩的证据：把事故写下来，比加一句"注意同步"有用。

## 教训

schema 层过期比知识页过期更严重：知识页错了是知识不准，AGENTS.md 错了是 agent 按错的地契干活。所以宁可让说明性文字少写，也不要写那些改代码时没人会想起的细节——细节该放在 Wiki 页里，那里有锚点会红。
