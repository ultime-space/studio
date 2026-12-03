import { describe, expect, it } from 'vite-plus/test'
import {
  applyPatch,
  checkContract,
  defineConfigurator,
  definePreset,
  defineRules,
  type ConfiguratorDefinition,
  type PreviewTable,
} from '../src/index.ts'
import { demoDefaults, demoDefinition, type DemoConfig } from './fixtures/theme.ts'

const demoConfig = (): DemoConfig => structuredClone(demoDefaults)

describe('defineRules', () => {
  it('按顺序产出诊断，支持 path / code / message / hint', async () => {
    const validate = defineRules<DemoConfig>([
      {
        path: '/theme/accent/hue',
        validate: (value) => (typeof value === 'number' && value > 300 ? '色相超过示例上限' : true),
        code: 'demo/hue',
        message: '色相超出范围',
        hint: '改到 300 以内',
      },
    ])

    const config = demoConfig()
    expect(await validate(config, { mode: 'edit' })).toEqual([])
    config.theme.accent.hue = 330
    expect(await validate(config, { mode: 'edit' })).toEqual([
      {
        level: 'error',
        code: 'demo/hue',
        message: '色相超过示例上限',
        path: '/theme/accent/hue',
        hint: '改到 300 以内',
      },
    ])
  })

  it('when 不满足时跳过，validate 支持异步', async () => {
    const calls: string[] = []
    const validate = defineRules<DemoConfig>([
      {
        path: '/theme/accent/hue',
        when: { path: '/meta/dark', op: 'truthy' },
        validate: async () => {
          calls.push('run')
          return false
        },
        code: 'demo/dark-hue',
        message: '深色模式需要单独检查',
        level: 'warn',
      },
    ])

    expect(await validate(demoConfig(), { mode: 'edit' })).toEqual([])
    expect(calls).toEqual([])

    const dark = demoConfig()
    dark.meta.dark = true
    const diagnostics = await validate(dark, { mode: 'edit' })
    expect(calls).toEqual(['run'])
    expect(diagnostics[0]?.level).toBe('warn')
  })

  it('message / hint 可按值生成，未写 path 时校验整棵配置', async () => {
    const validate = defineRules<DemoConfig>([
      {
        validate: (value) => (Array.isArray((value as DemoConfig).theme.spacing) ? true : false),
        code: 'demo/spacing',
        message: () => '间距必须是数组',
        hint: (value) => {
          const spacing = (value as DemoConfig).theme.spacing
          return `当前类型：${Array.isArray(spacing) ? 'array' : typeof spacing}`
        },
      },
    ])

    expect(await validate(demoConfig(), { mode: 'edit' })).toEqual([])
    const broken = demoConfig() as unknown as { theme: { spacing: unknown } }
    broken.theme.spacing = 'x'
    expect(await validate(broken as unknown as DemoConfig, { mode: 'edit' })).toEqual([
      { level: 'error', code: 'demo/spacing', message: '间距必须是数组', hint: '当前类型：string' },
    ])
  })
})

describe('definePreset', () => {
  it('patch 在默认值上展开，不修改默认值', () => {
    const preset = definePreset<DemoConfig>(demoDefaults, {
      id: 'tight',
      label: '紧凑',
      patch: [{ op: 'replace', path: '/theme/accent/hue', value: 280 }],
    })

    expect(preset.id).toBe('tight')
    expect(preset.config.theme.accent.hue).toBe(280)
    expect(demoDefaults.theme.accent.hue).toBe(210)
    expect(applyPatch(demoDefaults, [])).not.toBe(preset.config)
  })

  it('config 直接作为完整快照', () => {
    const preset = definePreset<DemoConfig>(demoDefaults, {
      id: 'calm',
      label: '沉稳',
      description: '低明度',
      config: { ...demoDefaults, meta: { ...demoDefaults.meta, name: 'calm' } },
    })

    expect(preset.description).toBe('低明度')
    expect(preset.config.meta.name).toBe('calm')
  })

  it('config 与 patch 必须二选一', () => {
    expect(() => definePreset<DemoConfig>(demoDefaults, { id: 'x', label: 'x' })).toThrow(/config 或 patch/)
    expect(() =>
      definePreset<DemoConfig>(demoDefaults, {
        id: 'x',
        label: 'x',
        config: demoDefaults,
        patch: [],
      }),
    ).toThrow(/config 或 patch/)
  })
})

const withTables = (tables: unknown): ConfiguratorDefinition<DemoConfig> =>
  defineConfigurator<DemoConfig>({
    ...demoDefinition,
    preview: () => ({ css: '', tables: tables as PreviewTable[] }),
  })

const echoTable = (): PreviewTable => ({
  id: 'echo',
  label: '示例数据',
  group: 'theme',
  columns: [
    { key: 'name', label: '名称' },
    { key: 'value', label: '值', type: 'number' },
    { key: 'color', label: '颜色', type: 'color' },
  ],
  rows: [
    { name: 'a', value: 1, color: '#000000' },
    { name: 'b', value: null, color: null },
  ],
  note: '只读示例',
})

describe('契约测试 · 预览表格', () => {
  it('合法表格通过', async () => {
    const definition = defineConfigurator<DemoConfig>({
      ...demoDefinition,
      groups: [{ key: 'theme', label: '主题' }],
      preview: () => ({ css: '', tables: [echoTable()] }),
    })

    const report = await checkContract(definition, { export: false })
    expect(report.issues).toEqual([])
  })

  it('id 重复、列 key 重复、label 缺失会报错', async () => {
    const table = echoTable()
    const definition = withTables([
      table,
      { ...table },
      {
        ...table,
        id: 'broken',
        label: '',
        columns: [
          { key: 'a', label: 'A' },
          { key: 'a', label: 'B' },
        ],
      },
    ])

    const report = await checkContract(definition, { export: false })
    const codes = report.issues.map((item) => item.code)
    expect(codes).toContain('table/duplicate')
    expect(codes).toContain('table/label')
    expect(codes).toContain('table/column')
  })

  it('行必须覆盖全部列，且不能有未声明列', async () => {
    const table = echoTable()
    const missing = { ...table, id: 'missing', rows: [{ name: 'a', value: 1 }] }
    const extra = { ...table, id: 'extra', rows: [{ name: 'a', value: 1, color: null, other: 2 }] }

    const report = await checkContract(withTables([missing, extra]), { export: false })
    const codes = report.issues.map((item) => item.code)
    expect(codes).toContain('table/row')
    expect(report.issues.some((item) => item.message.includes('缺少列'))).toBe(true)
    expect(report.issues.some((item) => item.message.includes('未声明列'))).toBe(true)
  })

  it('单元格只接受 string / number / null', async () => {
    const table = echoTable()
    const broken = { ...table, rows: [{ name: 'a', value: Number.NaN, color: { hex: '#000000' } }] }

    const report = await checkContract(withTables([broken]), { export: false })
    expect(report.issues.map((item) => item.code)).toContain('table/value')
  })

  it('group 必须命中 groups，空行允许', async () => {
    const broken = withTables([echoTable()])
    const report = await checkContract(broken, { export: false })
    expect(report.issues.map((item) => item.code)).toContain('table/group')

    const empty = defineConfigurator<DemoConfig>({
      ...demoDefinition,
      groups: [{ key: 'theme', label: '主题' }],
      preview: () => ({ css: '', tables: [{ ...echoTable(), rows: [] }] }),
    })
    expect((await checkContract(empty, { export: false })).issues).toEqual([])
  })
})

describe('契约测试 · 预设', () => {
  it('预设规范化后要过字段校验与领域校验', async () => {
    const definition = defineConfigurator<DemoConfig>({
      ...demoDefinition,
      presets: [
        {
          id: 'empty-spacing',
          label: '空间距',
          config: {
            ...demoDefaults,
            theme: { ...demoDefaults.theme, spacing: [] },
          },
        },
      ],
    })

    const report = await checkContract(definition, { export: false })
    expect(report.issues.map((item) => item.code)).toContain('preset/validate')
  })

  it('definePreset 产出的预设能通过契约', async () => {
    const definition = defineConfigurator<DemoConfig>({
      ...demoDefinition,
      presets: [
        definePreset<DemoConfig>(demoDefaults, {
          id: 'tight',
          label: '紧凑',
          patch: [{ op: 'replace', path: '/theme/accent/lightness', value: 0.5 }],
        }),
      ],
    })

    expect((await checkContract(definition, { export: false })).issues).toEqual([])
  })
})
