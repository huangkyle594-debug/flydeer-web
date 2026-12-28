import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Switch } from '@/components/ui/switch.tsx'
import type { Cell } from '@/features/struct-mind/model.ts'
import { isVertex } from '@/features/struct-mind/model.ts'
import {
  asNumber,
  sharedValue,
} from '@/features/struct-mind/inspector-utils.ts'
import { setCellLocked, updateCellStyle } from '@/features/struct-mind/ops.ts'

export function ArrangeInspector({
  cells,
  disabled,
  onCellsPatch,
}: {
  cells: Cell[]
  disabled: boolean
  onCellsPatch: (cellIds: string[], patch: (cell: Cell) => Cell) => void
}) {
  const ids = cells.map((cell) => cell.id)
  const vertices = cells.filter(isVertex)
  const vertex = vertices.length === cells.length ? vertices : []
  const locked = cells.every((cell) => cell.locked)

  return (
    <FieldGroup>
      {vertex.length > 0 ? (
        <>
          <Field data-disabled={disabled || undefined}>
            <FieldLabel htmlFor="cell-x">X</FieldLabel>
            <Input
              id="cell-x"
              type="number"
              disabled={disabled}
              value={sharedValue(vertex.map((cell) => cell.geometry.x)) ?? ''}
              onChange={(event) =>
                onCellsPatch(ids, (cell) =>
                  isVertex(cell)
                    ? {
                        ...cell,
                        geometry: {
                          ...cell.geometry,
                          x: asNumber(event.target.value, cell.geometry.x),
                        },
                      }
                    : cell,
                )
              }
            />
          </Field>
          <Field data-disabled={disabled || undefined}>
            <FieldLabel htmlFor="cell-y">Y</FieldLabel>
            <Input
              id="cell-y"
              type="number"
              disabled={disabled}
              value={sharedValue(vertex.map((cell) => cell.geometry.y)) ?? ''}
              onChange={(event) =>
                onCellsPatch(ids, (cell) =>
                  isVertex(cell)
                    ? {
                        ...cell,
                        geometry: {
                          ...cell.geometry,
                          y: asNumber(event.target.value, cell.geometry.y),
                        },
                      }
                    : cell,
                )
              }
            />
          </Field>
          <Field data-disabled={disabled || undefined}>
            <FieldLabel htmlFor="cell-width">宽</FieldLabel>
            <Input
              id="cell-width"
              type="number"
              disabled={disabled}
              value={sharedValue(vertex.map((cell) => cell.geometry.width)) ?? ''}
              onChange={(event) =>
                onCellsPatch(ids, (cell) =>
                  isVertex(cell)
                    ? {
                        ...cell,
                        geometry: {
                          ...cell.geometry,
                          width: asNumber(event.target.value, cell.geometry.width),
                        },
                      }
                    : cell,
                )
              }
            />
          </Field>
          <Field data-disabled={disabled || undefined}>
            <FieldLabel htmlFor="cell-height">高</FieldLabel>
            <Input
              id="cell-height"
              type="number"
              disabled={disabled}
              value={sharedValue(vertex.map((cell) => cell.geometry.height)) ?? ''}
              onChange={(event) =>
                onCellsPatch(ids, (cell) =>
                  isVertex(cell)
                    ? {
                        ...cell,
                        geometry: {
                          ...cell.geometry,
                          height: asNumber(event.target.value, cell.geometry.height),
                        },
                      }
                    : cell,
                )
              }
            />
          </Field>
        </>
      ) : null}
      <Field data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="cell-rotation">旋转</FieldLabel>
        <Input
          id="cell-rotation"
          type="number"
          disabled={disabled}
          value={
            (sharedValue(cells.map((cell) => cell.style.rotation ?? 0)) as
              | number
              | undefined) ?? ''
          }
          onChange={(event) =>
            onCellsPatch(ids, (cell) =>
              updateCellStyle(cell, {
                rotation: asNumber(event.target.value, 0),
              }),
            )
          }
        />
      </Field>
      <Field orientation="horizontal" data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="cell-flip-h">水平翻转</FieldLabel>
        <Switch
          id="cell-flip-h"
          disabled={disabled}
          checked={Boolean(sharedValue(cells.map((cell) => Boolean(cell.style.flipH))))}
          onCheckedChange={(flipH) =>
            onCellsPatch(ids, (cell) => updateCellStyle(cell, { flipH }))
          }
        />
      </Field>
      <Field orientation="horizontal" data-disabled={disabled || undefined}>
        <FieldLabel htmlFor="cell-flip-v">垂直翻转</FieldLabel>
        <Switch
          id="cell-flip-v"
          disabled={disabled}
          checked={Boolean(sharedValue(cells.map((cell) => Boolean(cell.style.flipV))))}
          onCheckedChange={(flipV) =>
            onCellsPatch(ids, (cell) => updateCellStyle(cell, { flipV }))
          }
        />
      </Field>
      <Field orientation="horizontal">
        <FieldLabel htmlFor="cell-locked">锁定</FieldLabel>
        <Switch
          id="cell-locked"
          checked={locked}
          onCheckedChange={(nextLocked) =>
            onCellsPatch(ids, (cell) => setCellLocked(cell, nextLocked))
          }
        />
      </Field>
    </FieldGroup>
  )
}
