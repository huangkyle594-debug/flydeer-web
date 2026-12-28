import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Switch } from '@/components/ui/switch.tsx'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group.tsx'
import type { Cell } from '@/features/struct-mind/model.ts'
import { isVertex } from '@/features/struct-mind/model.ts'
import { ColorField } from '@/features/struct-mind/inspector-fields.tsx'
import {
  asNumber,
  sharedValue,
} from '@/features/struct-mind/inspector-utils.ts'
import { shapeLibrary } from '@/features/struct-mind/shapes.ts'
import {
  FONT_BOLD,
  FONT_ITALIC,
  FONT_UNDERLINE,
  hasFontFlag,
  toggleFontFlag,
  type Align,
  type CellStyle,
  type GradientDirection,
  type GradientType,
  type VAlign,
} from '@/features/struct-mind/style.ts'

function handlesForCells(cells: Cell[]) {
  if (cells.length !== 1 || !isVertex(cells[0])) return []
  const cell = cells[0]
  const template = shapeLibrary.find(
    (shape) =>
      shape.style.shape === cell.style.shape &&
      Boolean(shape.style.treeContainer) === Boolean(cell.style.treeContainer) &&
      Boolean(shape.style.container) === Boolean(cell.style.container) &&
      Boolean(shape.style.rounded) === Boolean(cell.style.rounded),
  )
  return template?.handles ?? []
}

export function StyleInspector({
  cells,
  disabled,
  onPatchStyle,
}: {
  cells: Cell[]
  disabled: boolean
  onPatchStyle: (style: CellStyle) => void
}) {
  const styleValue = <K extends keyof CellStyle>(key: K) =>
    sharedValue(cells.map((cell) => cell.style[key]))
  const fontStyle = sharedValue(cells.map((cell) => Number(cell.style.fontStyle ?? 0)))
  const handles = handlesForCells(cells)

  return (
    <FieldGroup>
      <ColorField
        id="fill-color"
        label="填充"
        disabled={disabled}
        value={styleValue('fillColor') as string | undefined}
        onChange={(fillColor) => onPatchStyle({ fillColor })}
      />
      <ColorField
        id="gradient-color"
        label="渐变色"
        disabled={disabled}
        value={styleValue('gradientColor') as string | undefined}
        onChange={(gradientColor) => onPatchStyle({ gradientColor })}
      />
      <Field data-disabled={disabled || undefined}>
        <FieldLabel>渐变类型</FieldLabel>
        <ToggleGroup
          type="single"
          disabled={disabled}
          value={(styleValue('gradientType') as GradientType | undefined) ?? ''}
          onValueChange={(value) => {
            if (value === 'linear' || value === 'radial') {
              onPatchStyle({ gradientType: value })
            }
          }}
        >
          <ToggleGroupItem value="linear">线性</ToggleGroupItem>
          <ToggleGroupItem value="radial">径向</ToggleGroupItem>
        </ToggleGroup>
      </Field>
      <Field data-disabled={disabled || undefined}>
        <FieldLabel>渐变方向</FieldLabel>
        <ToggleGroup
          type="single"
          disabled={disabled}
          value={(styleValue('gradientDirection') as GradientDirection | undefined) ?? ''}
          onValueChange={(value) => {
            if (
              value === 'north' ||
              value === 'south' ||
              value === 'east' ||
              value === 'west'
            ) {
              onPatchStyle({ gradientDirection: value })
            }
          }}
        >
          <ToggleGroupItem value="north">北</ToggleGroupItem>
          <ToggleGroupItem value="south">南</ToggleGroupItem>
          <ToggleGroupItem value="east">东</ToggleGroupItem>
          <ToggleGroupItem value="west">西</ToggleGroupItem>
        </ToggleGroup>
      </Field>
      <ColorField
        id="stroke-color"
        label="线条"
        disabled={disabled}
        value={styleValue('strokeColor') as string | undefined}
        onChange={(strokeColor) => onPatchStyle({ strokeColor })}
      />
      <Field data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="stroke-width">线宽</FieldLabel>
        <Input
          id="stroke-width"
          type="number"
          min={1}
          disabled={disabled}
          value={(styleValue('strokeWidth') as number | undefined) ?? ''}
          onChange={(event) =>
            onPatchStyle({ strokeWidth: asNumber(event.target.value, 1) })
          }
        />
      </Field>
      <Field orientation="horizontal" data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="stroke-dashed">虚线</FieldLabel>
        <Switch
          id="stroke-dashed"
          disabled={disabled}
          checked={Boolean(styleValue('dashed'))}
          onCheckedChange={(dashed) => onPatchStyle({ dashed })}
        />
      </Field>
      <Field data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="cell-opacity">透明度</FieldLabel>
        <Input
          id="cell-opacity"
          type="number"
          min={0}
          max={100}
          disabled={disabled}
          value={(styleValue('opacity') as number | undefined) ?? ''}
          onChange={(event) =>
            onPatchStyle({ opacity: asNumber(event.target.value, 100) })
          }
        />
      </Field>
      <Field data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="font-family">字体</FieldLabel>
        <Input
          id="font-family"
          disabled={disabled}
          value={(styleValue('fontFamily') as string | undefined) ?? ''}
          onChange={(event) => onPatchStyle({ fontFamily: event.target.value })}
        />
      </Field>
      <Field data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="font-size">字号</FieldLabel>
        <Input
          id="font-size"
          type="number"
          min={1}
          disabled={disabled}
          value={(styleValue('fontSize') as number | undefined) ?? ''}
          onChange={(event) =>
            onPatchStyle({ fontSize: asNumber(event.target.value, 12) })
          }
        />
      </Field>
      <ColorField
        id="font-color"
        label="字体颜色"
        disabled={disabled}
        value={styleValue('fontColor') as string | undefined}
        onChange={(fontColor) => onPatchStyle({ fontColor })}
      />
      <Field data-disabled={disabled || undefined}>
        <FieldLabel>字形</FieldLabel>
        <ToggleGroup
          type="multiple"
          disabled={disabled}
          value={[
            hasFontFlag(fontStyle, FONT_BOLD) ? 'bold' : '',
            hasFontFlag(fontStyle, FONT_ITALIC) ? 'italic' : '',
            hasFontFlag(fontStyle, FONT_UNDERLINE) ? 'underline' : '',
          ].filter(Boolean)}
          onValueChange={(values) => {
            let next = fontStyle ?? 0
            const wantBold = values.includes('bold')
            const wantItalic = values.includes('italic')
            const wantUnderline = values.includes('underline')
            if (wantBold !== hasFontFlag(next, FONT_BOLD)) {
              next = toggleFontFlag(next, FONT_BOLD)
            }
            if (wantItalic !== hasFontFlag(next, FONT_ITALIC)) {
              next = toggleFontFlag(next, FONT_ITALIC)
            }
            if (wantUnderline !== hasFontFlag(next, FONT_UNDERLINE)) {
              next = toggleFontFlag(next, FONT_UNDERLINE)
            }
            onPatchStyle({ fontStyle: next })
          }}
        >
          <ToggleGroupItem value="bold">粗体</ToggleGroupItem>
          <ToggleGroupItem value="italic">斜体</ToggleGroupItem>
          <ToggleGroupItem value="underline">下划线</ToggleGroupItem>
        </ToggleGroup>
      </Field>
      <Field data-disabled={disabled || undefined}>
        <FieldLabel>水平对齐</FieldLabel>
        <ToggleGroup
          type="single"
          disabled={disabled}
          value={(styleValue('align') as Align | undefined) ?? ''}
          onValueChange={(value) => {
            if (value === 'left' || value === 'center' || value === 'right') {
              onPatchStyle({ align: value })
            }
          }}
        >
          <ToggleGroupItem value="left">左</ToggleGroupItem>
          <ToggleGroupItem value="center">中</ToggleGroupItem>
          <ToggleGroupItem value="right">右</ToggleGroupItem>
        </ToggleGroup>
      </Field>
      <Field data-disabled={disabled || undefined}>
        <FieldLabel>垂直对齐</FieldLabel>
        <ToggleGroup
          type="single"
          disabled={disabled}
          value={(styleValue('verticalAlign') as VAlign | undefined) ?? ''}
          onValueChange={(value) => {
            if (value === 'top' || value === 'middle' || value === 'bottom') {
              onPatchStyle({ verticalAlign: value })
            }
          }}
        >
          <ToggleGroupItem value="top">上</ToggleGroupItem>
          <ToggleGroupItem value="middle">中</ToggleGroupItem>
          <ToggleGroupItem value="bottom">下</ToggleGroupItem>
        </ToggleGroup>
      </Field>
      <Field orientation="horizontal" data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="cell-rounded">圆角</FieldLabel>
        <Switch
          id="cell-rounded"
          disabled={disabled}
          checked={Boolean(styleValue('rounded'))}
          onCheckedChange={(rounded) => onPatchStyle({ rounded })}
        />
      </Field>
      {handles.map((handle) => (
        <Field key={handle.id} data-disabled={disabled || undefined}>
          <FieldLabel htmlFor={`handle-${handle.id}`}>{handle.title}</FieldLabel>
          <Input
            id={`handle-${handle.id}`}
            type="number"
            min={handle.min}
            max={handle.max}
            disabled={disabled}
            value={Number(cells[0]?.style[handle.styleKey] ?? handle.min)}
            onChange={(event) =>
              onPatchStyle({
                [handle.styleKey]: asNumber(event.target.value, handle.min),
              })
            }
          />
        </Field>
      ))}
    </FieldGroup>
  )
}
