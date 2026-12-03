/**
 * preview-types.ts — 预览模型类型
 * ---------------------------------------------------------------------------
 * 单独放类型，避免 definition ↔ preview 的类型循环依赖。
 */

import type { Diagnostic } from './types.ts'

export interface PreviewScenario {
  id: string
  label: string
  description?: string
}

/** 表格单元格只放可序列化值；颜色写 hex 字符串，由 UI 决定是否画色块。 */
export type PreviewCell = string | number | null

/** `type` 是数据类型提示，不含对齐、宽度或控件形态。 */
export type PreviewColumnType = 'text' | 'number' | 'color'

export interface PreviewTableColumn {
  key: string
  label: string
  type?: PreviewColumnType
}

/**
 * 只读表格数据：给 UI 渲染色阶 / 对比度审计 / 渐变采样等结果。
 * 不参与 normalize / validate / export，也不承担分页、排序或视觉样式。
 */
export interface PreviewTable {
  id: string
  label: string
  /** 指向 GroupSpec.key，只做归属提示 */
  group?: string
  columns: readonly PreviewTableColumn[]
  /** 每行必须覆盖全部列，缺值写 null */
  rows: readonly Record<string, PreviewCell>[]
  note?: string
}

export interface PreviewModel {
  /** 与导出一份源的整段 CSS */
  css?: string
  /** 兼容路径：只吃变量的宿主 */
  vars?: Record<string, string>
  scenarios?: readonly PreviewScenario[]
  /** 只读审计数据；未提供时宿主不渲染表格 */
  tables?: readonly PreviewTable[]
  /** 预览生成失败时的诊断；成功时为空 */
  diagnostics?: readonly Diagnostic[]
}
