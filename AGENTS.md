# AGENTS.md — @ultime/studio

> 给在本仓库工作的 AI 与协作者：入口、可写 / 只读、红线与验收。
> 适用版本：0.6.x

## 先读

1. [`README.md`](./README.md) — 协议、控制器、导出与边界。
2. [`rules/README.md`](./rules/README.md) — 本包开发规范。
3. [`llms.txt`](./llms.txt) — AI 索引；能力表见 [`SKILLS.md`](./SKILLS.md)。
4. [`src/definition.ts`](./src/definition.ts) — 定义协议；先看它再改运行时。
5. [`rules/04-release.md`](./rules/04-release.md) — 发布前内容边界、版本、产物与检查清单。

## 可写 / 只读

| 路径 | 条件 |
|---|---|
| `src/definition.ts` | 协议变更；必须同步所有领域包与契约测试 |
| `src/controller.ts` | 状态 / 历史 / 校验 / 导出编排 |
| `src/normalize.ts` / `src/diagnostics.ts` | 规范化与通用校验 |
| `src/persistence.ts` / `src/preview.ts` / `src/export.ts` | 纯编解码 / 预览模型 / 导出编排 |
| `tests/**` | 与改动同批 |
| `rules/` / `llms.txt` / `SKILLS.md` | 随版本同批更新 |

只读：`node_modules/**`；领域包的源码与产物（只在定义层消费，不跨包改）。

## 红线

- **本包是上游通用运行时**：只放协议与运行时；领域字段 / 默认值 / 示例 / UI 都在上层包，不进入本包。
- **不依赖领域包**：不 import 任何领域包；领域定义放各包 `/studio` 子入口。
- **UI 与文件 IO 归上游**：表单、预览宿主、下载、localStorage 由上游负责。
- **不决定布局与控件形态**：运行时只处理配置数据。
- **导出确定性**：同输入逐字节相同，lock 不含时间戳。
- **字段是唯一 schema 载体**：不在别处维护第二份字段表。
- **开发方式**：测试先行；文档简洁、机制优先；review 节点与判定见「流程」。
- **不改已发布版本元数据**：版本、许可与作者信息随新版本生效。
- **内容边界**：先按本包定位与受众审内容；发布物不含内部路径 / 内部包名 / 路线图 / 未发布内容 / 其它产品名。
- **只写做什么**：README / DESIGN / features / usage 只写负责范围与归属，不写「不做」清单；没写即不做。
- **代码优先自描述**：注释只补充非显然原因、约束与平台差异，不写流程、日期、内部路径或变更日志。

## 流程

- 分支与合并：一个主题一个分支；合并前 rebase 到 `main`，合并后删除分支。
- review：计划定案、提交前、发布后各一次；交给独立 reviewer（可由子 agent 担任），作者逐条判断真问题与误报，不盲从；结论写入 PR 或 `CHANGELOG`。
- 版本与发布：包版本、tag 与 `CHANGELOG` 一致，tag 指向 `main`，由 CI 发布；发布前检查见 [`rules/04-release.md`](./rules/04-release.md)。

## 验证

```bash
pnpm check
pnpm test
```

- 改协议：同步 README、`SKILLS.md`、受影响的领域包与版本戳；
- 没跑或没跑通时，必须说明是哪一条、为什么。
