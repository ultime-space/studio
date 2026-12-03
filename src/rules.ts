/**
 * rules.ts — 领域校验规则的声明辅助
 * ---------------------------------------------------------------------------
 * `defineRules` 只把「读值 → 判断 → 产出诊断」这一段收敛成固定形状；
 * 字段仍是唯一 schema 载体，规则不承载类型、默认值或控件形态。
 */

import { matchesCondition, type Condition } from './definition.ts'
import { getAt } from './pointer.ts'
import type { Awaitable, Diagnostic, DiagnosticLevel, ValidationContext } from './types.ts'

export interface RuleSpec<TConfig> {
  /** 诊断锚点，JSON Pointer；省略时把整棵配置传给 validate */
  path?: string
  /** 命中条件；不满足时整条规则跳过 */
  when?: Condition
  /** 诊断级别，默认 error */
  level?: DiagnosticLevel
  /** 返回 true / undefined 视为通过；返回 false 或字符串视为失败 */
  validate(value: unknown, config: TConfig): Awaitable<boolean | string | void>
  code: string
  message: string | ((value: unknown, config: TConfig) => string)
  hint?: string | ((value: unknown, config: TConfig) => string)
}

function resolve<TConfig>(
  field: string | ((value: unknown, config: TConfig) => string),
  value: unknown,
  config: TConfig,
): string {
  return typeof field === 'function' ? field(value, config) : field
}

export function defineRules<TConfig>(
  rules: readonly RuleSpec<TConfig>[],
): (config: TConfig, context: ValidationContext) => Promise<readonly Diagnostic[]> {
  return async (config, _context) => {
    const diagnostics: Diagnostic[] = []

    for (const rule of rules) {
      if (rule.when && !matchesCondition((path) => getAt(config, path), rule.when)) continue

      const value = rule.path === undefined ? config : getAt(config, rule.path)
      const result = await rule.validate(value, config)
      if (result === true || result === undefined) continue

      const message = typeof result === 'string' ? result : resolve(rule.message, value, config)
      const hint = rule.hint === undefined ? undefined : resolve(rule.hint, value, config)

      diagnostics.push({
        level: rule.level ?? 'error',
        code: rule.code,
        message,
        ...(rule.path === undefined ? {} : { path: rule.path }),
        ...(hint === undefined ? {} : { hint }),
      })
    }

    return diagnostics
  }
}
