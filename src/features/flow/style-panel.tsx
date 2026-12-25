import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Checkbox } from '@/components/ui/checkbox.tsx'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { ScrollArea } from '@/components/ui/scroll-area.tsx'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { Slider } from '@/components/ui/slider.tsx'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group.tsx'
import type {
  Align,
  Arrow,
  ArrowKind,
  ConnectorData,
  ConnectorStyle,
  ConnectorTextStyle,
  Dash,
  GradientDirection,
  Route,
  ShapeData,
  ShapeStyle,
  TextStyle,
  VerticalAlign,
} from '@/features/flow/model.ts'
import type { ConnectorEdge, ShapeNode } from '@/features/flow/to-flow.ts'

const segmentClass =
  'border-[#323f49] bg-[#12181d] text-[#8d98a4] hover:bg-[#222b33] hover:text-[#e7edf2] data-[state=on]:bg-[#222b33] data-[state=on]:text-[#e7edf2]'

const fieldLabelClass = 'text-[#8d98a4]'
const controlClass = 'border-[#323f49] bg-[#12181d] text-[#e7edf2]'

const arrows: { value: ArrowKind; label: string }[] = [
  { value: 'none', label: '无' },
  { value: 'classic', label: '三角' },
  { value: 'classicThin', label: '细三角' },
  { value: 'open', label: '开口' },
  { value: 'openThin', label: '细开口' },
  { value: 'block', label: '方块' },
  { value: 'blockThin', label: '细方块' },
  { value: 'diamond', label: '菱形' },
  { value: 'diamondThin', label: '细菱形' },
  { value: 'oval', label: '椭圆' },
  { value: 'dash', label: '短线' },
  { value: 'async', label: '半箭头' },
  { value: 'manyOptional', label: '鸦脚' },
]

const routes: { value: Route; label: string }[] = [
  { value: 'straight', label: '直线' },
  { value: 'orthogonal', label: '正交' },
  { value: 'elbow', label: '肘形' },
  { value: 'curved', label: '曲线' },
]

const dashes: { value: Dash; label: string }[] = [
  { value: 'solid', label: '实线' },
  { value: 'dashed', label: '虚线' },
  { value: 'dotted', label: '点线' },
]

const aligns: { value: Align; label: string }[] = [
  { value: 'left', label: '左' },
  { value: 'center', label: '中' },
  { value: 'right', label: '右' },
]

const verticalAligns: { value: VerticalAlign; label: string }[] = [
  { value: 'top', label: '上' },
  { value: 'middle', label: '中' },
  { value: 'bottom', label: '下' },
]

const directions: { value: GradientDirection; label: string }[] = [
  { value: 'north', label: '上' },
  { value: 'east', label: '右' },
  { value: 'south', label: '下' },
  { value: 'west', label: '左' },
]

function readSlider(value: number | readonly number[]): number | undefined {
  const next = typeof value === 'number' ? value : value[0]
  return typeof next === 'number' ? next : undefined
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xs font-medium text-[#8d98a4]">{title}</h2>
      {children}
    </section>
  )
}

function SliderField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <Field>
      <FieldLabel className={fieldLabelClass}>{label}</FieldLabel>
      <Slider
        aria-label={label}
        min={min}
        max={max}
        step={1}
        value={[value]}
        onValueChange={(next) => {
          const resolved = readSlider(next)
          if (resolved !== undefined) onChange(resolved)
        }}
      />
    </Field>
  )
}

function ChoiceField<Value extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: Value
  options: { value: Value; label: string }[]
  onChange: (value: Value) => void
}) {
  return (
    <Field>
      <FieldLabel className={fieldLabelClass}>{label}</FieldLabel>
      <ToggleGroup
        aria-label={label}
        spacing={0}
        size="sm"
        variant="outline"
        value={[value]}
        onValueChange={(next) => {
          const picked = options.find((option) => option.value === next[0])
          if (picked) onChange(picked.value)
        }}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} className={segmentClass}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
  )
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string | null
  onChange: (value: string | null) => void
}) {
  return (
    <Field orientation="horizontal">
      <FieldLabel className={fieldLabelClass}>{label}</FieldLabel>
      <input
        type="color"
        aria-label={label}
        value={value ?? '#ffffff'}
        onChange={(event) => onChange(event.target.value)}
        className="size-7 cursor-pointer rounded-md border border-[#323f49] bg-transparent p-0.5"
      />
      <Button
        type="button"
        size="xs"
        variant="outline"
        aria-pressed={value === null}
        onClick={() => onChange(value === null ? '#000000' : null)}
        className={controlClass}
      >
        {value === null ? '实色' : '无'}
      </Button>
    </Field>
  )
}

function CheckField({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <Field orientation="horizontal">
      <Checkbox checked={checked} onCheckedChange={(next) => onChange(next === true)} aria-label={label} />
      <FieldLabel className={fieldLabelClass}>{label}</FieldLabel>
    </Field>
  )
}

function ArrowField({
  label,
  arrow,
  onChange,
}: {
  label: string
  arrow: Arrow
  onChange: (arrow: Arrow) => void
}) {
  return (
    <Field>
      <FieldLabel className={fieldLabelClass}>{label}</FieldLabel>
      <Select
        items={arrows}
        value={arrow.kind}
        onValueChange={(value) => {
          const picked = arrows.find((item) => item.value === value)
          if (picked) onChange({ ...arrow, kind: picked.value })
        }}
      >
        <SelectTrigger className={`w-full ${controlClass}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-[#1a2026] text-[#e7edf2] ring-[#323f49]">
          <SelectGroup>
            {arrows.map((item) => (
              <SelectItem key={item.value} value={item.value} className="focus:bg-[#222b33] focus:text-[#e7edf2]">
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <CheckField label="填充" checked={arrow.filled} onChange={(filled) => onChange({ ...arrow, filled })} />
      <SliderField label="大小" value={arrow.size} min={6} max={24} onChange={(size) => onChange({ ...arrow, size })} />
    </Field>
  )
}

function ShapeForm({ node, onChange }: { node: ShapeNode; onChange: (recipe: (data: ShapeData) => ShapeData) => void }) {
  const { style, transform } = node.data
  const patch = (partial: Partial<ShapeStyle>) => {
    onChange((data) => ({ ...data, style: { ...data.style, ...partial } }))
  }
  const patchText = (partial: Partial<TextStyle>) => {
    onChange((data) => ({ ...data, style: { ...data.style, text: { ...data.style.text, ...partial } } }))
  }

  return (
    <FieldGroup className="gap-4">
      <Section title="形状">
        <ColorField label="填充" value={style.fill} onChange={(fill) => patch({ fill })} />
        <ColorField
          label="渐变"
          value={style.gradient?.color ?? null}
          onChange={(color) => patch({ gradient: color ? { color, direction: style.gradient?.direction ?? 'south' } : null })}
        />
        {style.gradient ? (
          <ChoiceField
            label="渐变方向"
            value={style.gradient.direction}
            options={directions}
            onChange={(direction) => patch({ gradient: { color: style.gradient?.color ?? '#000000', direction } })}
          />
        ) : null}
        <ColorField label="描边" value={style.stroke} onChange={(stroke) => patch({ stroke })} />
        <SliderField label="线宽" value={style.strokeWidth} min={1} max={10} onChange={(strokeWidth) => patch({ strokeWidth })} />
        <ChoiceField label="线型" value={style.dash} options={dashes} onChange={(dash) => patch({ dash })} />
        <SliderField label="透明" value={style.opacity} min={0} max={100} onChange={(opacity) => patch({ opacity })} />
        {node.data.kind !== 'ellipse' ? (
          <>
            <CheckField label="圆角" checked={style.rounded} onChange={(rounded) => patch({ rounded })} />
            {style.rounded ? (
              <SliderField label="圆角大小" value={style.arcSize} min={0} max={50} onChange={(arcSize) => patch({ arcSize })} />
            ) : null}
          </>
        ) : null}
        <CheckField label="阴影" checked={style.shadow} onChange={(shadow) => patch({ shadow })} />
      </Section>
      <Separator className="bg-[#323f49]" />
      <Section title="文字">
        <Field>
          <FieldLabel className={fieldLabelClass} htmlFor="shape-text">内容</FieldLabel>
          <Input
            id="shape-text"
            value={node.data.text}
            onChange={(event) => onChange((data) => ({ ...data, text: event.target.value }))}
            className={controlClass}
          />
        </Field>
        <SliderField label="字号" value={style.text.fontSize} min={8} max={48} onChange={(fontSize) => patchText({ fontSize })} />
        <ColorField label="字色" value={style.text.color} onChange={(color) => patchText({ color: color ?? '#000000' })} />
        <ChoiceField label="水平" value={style.text.align} options={aligns} onChange={(align) => patchText({ align })} />
        <ChoiceField label="垂直" value={style.text.verticalAlign} options={verticalAligns} onChange={(verticalAlign) => patchText({ verticalAlign })} />
        <Field>
          <FieldLabel className={fieldLabelClass}>字形</FieldLabel>
          <ToggleGroup
            multiple
            aria-label="字形"
            spacing={0}
            size="sm"
            variant="outline"
            value={[
              ...(style.text.bold ? ['bold'] : []),
              ...(style.text.italic ? ['italic'] : []),
              ...(style.text.underline ? ['underline'] : []),
            ]}
            onValueChange={(next) => patchText({
              bold: next.includes('bold'),
              italic: next.includes('italic'),
              underline: next.includes('underline'),
            })}
          >
            <ToggleGroupItem value="bold" className={segmentClass}>粗</ToggleGroupItem>
            <ToggleGroupItem value="italic" className={segmentClass}>斜</ToggleGroupItem>
            <ToggleGroupItem value="underline" className={segmentClass}>下划线</ToggleGroupItem>
          </ToggleGroup>
        </Field>
        <CheckField label="自动换行" checked={style.text.wrap} onChange={(wrap) => patchText({ wrap })} />
        <SliderField label="内边距" value={style.text.spacing} min={0} max={24} onChange={(spacing) => patchText({ spacing })} />
      </Section>
      <Separator className="bg-[#323f49]" />
      <Section title="排列">
        <SliderField
          label="旋转"
          value={transform.rotation}
          min={0}
          max={360}
          onChange={(rotation) => onChange((data) => ({ ...data, transform: { ...data.transform, rotation } }))}
        />
        <CheckField
          label="水平翻转"
          checked={transform.flipH}
          onChange={(flipH) => onChange((data) => ({ ...data, transform: { ...data.transform, flipH } }))}
        />
        <CheckField
          label="垂直翻转"
          checked={transform.flipV}
          onChange={(flipV) => onChange((data) => ({ ...data, transform: { ...data.transform, flipV } }))}
        />
        <CheckField
          label="锁定"
          checked={node.data.locked}
          onChange={(locked) => onChange((data) => ({ ...data, locked }))}
        />
      </Section>
    </FieldGroup>
  )
}

function ConnectorForm({ edge, onChange }: { edge: ConnectorEdge; onChange: (recipe: (data: ConnectorData) => ConnectorData) => void }) {
  const data = edge.data
  if (!data) return null
  const { style } = data
  const patch = (partial: Partial<ConnectorStyle>) => {
    onChange((current) => ({ ...current, style: { ...current.style, ...partial } }))
  }
  const patchText = (partial: Partial<ConnectorTextStyle>) => {
    onChange((current) => ({ ...current, style: { ...current.style, text: { ...current.style.text, ...partial } } }))
  }

  return (
    <FieldGroup className="gap-4">
      <Section title="连线">
        <ColorField label="描边" value={style.stroke} onChange={(stroke) => patch({ stroke })} />
        <SliderField label="线宽" value={style.strokeWidth} min={1} max={10} onChange={(strokeWidth) => patch({ strokeWidth })} />
        <ChoiceField label="线型" value={style.dash} options={dashes} onChange={(dash) => patch({ dash })} />
        <ChoiceField label="路径" value={style.route} options={routes} onChange={(route) => patch({ route })} />
        <CheckField label="圆角拐点" checked={style.rounded} onChange={(rounded) => patch({ rounded })} />
        <SliderField label="透明" value={style.opacity} min={0} max={100} onChange={(opacity) => patch({ opacity })} />
        <ArrowField label="起点" arrow={style.source} onChange={(source) => patch({ source })} />
        <ArrowField label="终点" arrow={style.target} onChange={(target) => patch({ target })} />
      </Section>
      <Separator className="bg-[#323f49]" />
      <Section title="标签">
        <Field>
          <FieldLabel className={fieldLabelClass} htmlFor="edge-label">文字</FieldLabel>
          <Input
            id="edge-label"
            value={data.label}
            onChange={(event) => onChange((current) => ({ ...current, label: event.target.value }))}
            className={controlClass}
          />
        </Field>
        <ChoiceField
          label="位置"
          value={style.text.position}
          options={[
            { value: 'start', label: '起点' },
            { value: 'center', label: '中点' },
            { value: 'end', label: '终点' },
          ]}
          onChange={(position) => patchText({ position })}
        />
        <ChoiceField
          label="侧向"
          value={style.text.side}
          options={[
            { value: 'above', label: '上' },
            { value: 'on', label: '线上' },
            { value: 'below', label: '下' },
          ]}
          onChange={(side) => patchText({ side })}
        />
        <ColorField label="字色" value={style.text.color} onChange={(color) => patchText({ color: color ?? '#e7edf2' })} />
        <ChoiceField
          label="底色"
          value={style.text.background.type}
          options={[
            { value: 'none', label: '无' },
            { value: 'solid', label: '实色' },
            { value: 'transparent', label: '挖空' },
          ]}
          onChange={(type) => {
            if (type === 'solid') patchText({ background: { type: 'solid', color: '#1a2026' } })
            else patchText({ background: { type } })
          }}
        />
        {style.text.background.type === 'solid' ? (
          <ColorField
            label="标签底"
            value={style.text.background.color}
            onChange={(color) => patchText({ background: { type: 'solid', color: color ?? '#1a2026' } })}
          />
        ) : null}
      </Section>
    </FieldGroup>
  )
}

type StylePanelProps = {
  node: ShapeNode | null
  edge: ConnectorEdge | null
  mixed: boolean
  onShape: (id: string, recipe: (data: ShapeData) => ShapeData) => void
  onConnector: (id: string, recipe: (data: ConnectorData) => ConnectorData) => void
}

export function StylePanel({ node, edge, mixed, onShape, onConnector }: StylePanelProps) {
  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-[#323f49] bg-[#1a2026] text-[#e7edf2]">
      <div className="flex h-12 shrink-0 items-center border-b border-[#323f49] px-4 text-sm font-medium">样式</div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-4 p-4">
          {mixed ? <p className="text-sm text-[#8d98a4]">选中了多个。可以一起删除，样式请单独改。</p> : null}
          {!mixed && node ? <ShapeForm node={node} onChange={(recipe) => onShape(node.id, recipe)} /> : null}
          {!mixed && edge ? <ConnectorForm edge={edge} onChange={(recipe) => onConnector(edge.id, recipe)} /> : null}
          {!mixed && !node && !edge ? (
            <p className="text-sm leading-relaxed text-[#8d98a4]">
              从顶栏选一个形状，在画布上点一下放下。选中之后在这里改填充、描边和文字。连线工具可以从一个形状拖到另一个形状。
            </p>
          ) : null}
        </div>
      </ScrollArea>
    </aside>
  )
}
