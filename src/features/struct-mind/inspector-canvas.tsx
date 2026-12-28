import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Switch } from '@/components/ui/switch.tsx'
import type { GraphCanvas } from '@/features/struct-mind/model.ts'
import { ColorField } from '@/features/struct-mind/inspector-fields.tsx'
import { asNumber } from '@/features/struct-mind/inspector-utils.ts'

export function CanvasInspector({
  canvas,
  onCanvasChange,
}: {
  canvas: GraphCanvas
  onCanvasChange: (canvas: GraphCanvas) => void
}) {
  return (
    <FieldGroup>
      <Field orientation="horizontal">
        <FieldLabel htmlFor="canvas-grid">网格</FieldLabel>
        <Switch
          id="canvas-grid"
          checked={canvas.grid}
          onCheckedChange={(grid) => onCanvasChange({ ...canvas, grid })}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="canvas-grid-size">网格大小</FieldLabel>
        <Input
          id="canvas-grid-size"
          type="number"
          min={4}
          value={canvas.gridSize}
          onChange={(event) =>
            onCanvasChange({
              ...canvas,
              gridSize: asNumber(event.target.value, canvas.gridSize),
            })
          }
        />
      </Field>
      <ColorField
        id="canvas-background"
        label="背景"
        value={canvas.background}
        onChange={(background) => onCanvasChange({ ...canvas, background })}
      />
      <Field orientation="horizontal">
        <FieldLabel htmlFor="canvas-page">分页</FieldLabel>
        <Switch
          id="canvas-page"
          checked={canvas.page}
          onCheckedChange={(page) => onCanvasChange({ ...canvas, page })}
        />
      </Field>
      {canvas.page ? (
        <>
          <Field>
            <FieldLabel htmlFor="canvas-page-width">页宽</FieldLabel>
            <Input
              id="canvas-page-width"
              type="number"
              value={canvas.pageWidth}
              onChange={(event) =>
                onCanvasChange({
                  ...canvas,
                  pageWidth: asNumber(event.target.value, canvas.pageWidth),
                })
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="canvas-page-height">页高</FieldLabel>
            <Input
              id="canvas-page-height"
              type="number"
              value={canvas.pageHeight}
              onChange={(event) =>
                onCanvasChange({
                  ...canvas,
                  pageHeight: asNumber(event.target.value, canvas.pageHeight),
                })
              }
            />
          </Field>
        </>
      ) : null}
    </FieldGroup>
  )
}
