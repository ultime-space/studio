/**
 * preset.ts — 预设声明辅助
 * ---------------------------------------------------------------------------
 * 作者可以写完整快照，也可以只写 patch；patch 在定义期展开成完整配置，
 * 运行时的 `Preset.config` 语义不变（仍是完整快照）。
 */

import type { Preset } from './definition.ts'
import { applyPatch } from './pointer.ts'
import type { ConfigPatch } from './types.ts'

export interface PresetSpec<TConfig> {
  id: string
  label: string
  description?: string
  /** 完整配置；与 patch 二选一 */
  config?: TConfig
  /** 基于 defaults 的补丁；与 config 二选一 */
  patch?: ConfigPatch
}

export function definePreset<TConfig>(defaults: TConfig, spec: PresetSpec<TConfig>): Preset<TConfig> {
  if ((spec.config === undefined) === (spec.patch === undefined)) {
    throw new Error(`definePreset：${spec.id} 需要 config 或 patch 二选一`)
  }

  const config = spec.config ?? applyPatch(defaults, spec.patch ?? [])

  return {
    id: spec.id,
    label: spec.label,
    ...(spec.description === undefined ? {} : { description: spec.description }),
    config,
  }
}
