# Changelog

## 0.6.0 - 2026-12-04

### Added

- `PreviewModel.tables`：只读表格数据（`PreviewTable` / `PreviewTableColumn`），给 UI 渲染色阶、对比度审计与渐变采样；不进 config 与导出。
- `defineRules(rules)`：把规则的读值、条件与异步校验收敛成标准 `validate()`，支持 `path` / `when` / `code` / `message` / `hint` / `level`。
- `definePreset(defaults, spec)`：预设可写完整快照，也可只写基于默认值的 patch，定义期展开。
- 契约测试新增表格结构检查（id / 列 key 唯一、行覆盖全部列、单元格类型、`group` 命中）与预设字段 / 领域校验。

## 0.5.0 - 2026-11-28

### Added

- 通用诊断带 `fix`：字段缺失时按 `defaults` 补 `add`，数值越界 clamp 到边界，`select` 非法值回落默认，`multi-select` 只过滤非法项；目标值推不出来时不给 `fix`，只留 `hint`。
- 新出口 `applyDiagnosticFix(config, diagnostic)`：应用一条诊断的 patch，返回新配置，不改入参；没有 `fix` 时抛 `fix/missing`。
- 契约测试补 fix 检查：默认值存在时缺失必须有 fix，fix 必须可应用、不改写入参、应用后同路径不再有同级诊断。

## 0.4.2 - 2026-11-27

### Changed

- 包内脚本改为 `vp run` 入口，`prepublishOnly` 与循环检查不再硬依赖 pnpm 二进制；开发者可用任意包管理器通过脚本入口调用。协议与运行时不变。

## 0.4.1 - 2026-11-27

### Changed

- README 改为入口卡：安装、入口、三层分工与快速用法留在入口；语义约定、契约测试、目录与命令下沉到 `USAGE.md`。协议与运行时不变。

## 0.4.0 - 2026-11-22

### Added

- 诊断契约测试：同输入排序稳定、重复 path 不丢、未知 path 与缺 hint 原样保留、空配置必填、通用与领域诊断合并后仍稳定。
- 无运行时行为变化；诊断形状与导出结果不变。

## 0.3.1 - 2026-11-15

- `normalizeConfig` 读取根 `$version` 参与迁移，并在规范化结果中剥离；`serializeConfig` 不再输出 `$version`。
- JSON Pointer 数组下标只接受 `0` 或非前导零整数；空段 / 前导零不再命中数组。
- `applyPatch` 拒绝未知 op；数组 `remove` 越界抛错。
- 导出产物路径重复返回 `export/duplicate-path` error 诊断，不再静默覆盖 lock。

## 0.3.0 - 2026-11-12

- `Diagnostic` 新增可选 `hint`；通用字段诊断补齐修复说明。
- 契约测试新增 `inspect` / `preview` 的确定性、只读与抛错检查（`inspect/*` / `preview/*`）。
- 补 `$version` 迁移与未知字段策略的导入测试；协议形状只增不改。

## 0.2.2 - 2026-11-11

- 发布产物默认压缩：`dist/*.js` 开启 `minify`，去掉格式与注释；`dist/*.d.ts` 保持可读，`sourcemap` 仍不随包发布。
- `README` 同步产物说明；协议与导出不变。

## 0.2.1 - 2026-11-11

- 构建改用 `vp pack`，产物同时生成 `dist/index.js` 与 `dist/index.d.ts`。
- `exports.types` 指向 `dist/index.d.ts`，包体不再包含 `src/`；安装后类型解析不依赖源码。
- `PreviewModel` 新增可选 `diagnostics`，用于承载预览生成失败的原因。

## 0.2.0 - 2026-11-10

- **行为变更**：字段范围分两层——`min` / `max` 是合法域，越界给 `error` 并阻断导出（API 侧防乱传）；新增 `suggested` 建议区间，越界只给 `warn`。类型 / 枚举 / 缺失仍是 `error`。
- `hue` 明确为控件提示：运行时等同 `number`，不强制 0–360，也不隐式回绕。
- 包内新增 `llms.txt` / `SKILLS.md` 作为消费侧 AI 入口，并与 `exports` 对齐；`rules/` 留仓，操作约束并入 `AGENTS.md`。
- 协议注释与 README 同步上述口径。

## 0.1.2 - 2026-11-09

- 测试与文档领域中立化：fixture 改为通用 `theme` 配置，不再使用任何具体领域的路径或字段。
- 新增 JSON / JSON Pointer / 编解码 / 导出 lock 的 API 测试，并补包内容边界测试。
- `serialize` 文档不再绑定特定配置文件；README / rules 去掉跨包名称与发布顺序。
- `keywords` 改为通用配置器词，不再绑定特定领域。
- 补 `@types/node` 与 tsconfig `types: ["node"]`，修复 CI 中 `prepublishOnly` 的类型检查失败。

## 0.1.1 - 2026-11-04

- 仓库自带 `pnpm-lock.yaml` 并声明 `packageManager`，依赖可复现，CI 用 `--frozen-lockfile`。
- 包内补齐格式化与 lint 配置，独立仓的 `pnpm check` 与元仓口径一致。

## 0.1.0 - 2026-11-04

- 首次发布：定义协议、控制器、规范化、诊断、编解码、预览模型与导出编排。
- 零第三方运行时依赖；不依赖领域包，不做 UI 与文件 IO。
