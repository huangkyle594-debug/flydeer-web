import { Field, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'

export function ColorField({
  id,
  label,
  value,
  disabled,
  onChange,
}: {
  id: string
  label: string
  value: string | undefined
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const color = value && value !== 'none' ? value : '#000000'
  return (
    <Field data-disabled={disabled || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="color"
          value={color}
          disabled={disabled}
          className="w-10 px-1"
          onChange={(event) => onChange(event.target.value)}
        />
        <Input
          value={value ?? ''}
          disabled={disabled}
          placeholder="none"
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </Field>
  )
}
