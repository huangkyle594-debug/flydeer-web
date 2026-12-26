import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Field, FieldError, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { FormDialog, FormDialogFooter } from '@/components/form-dialog.tsx'
import type { UserProfile } from '@/features/user/profile.ts'
import {
  MAX_NICKNAME_LENGTH,
  validateNickname,
} from '@/features/user/profile-rules.ts'
import { apiErrorMessage } from '@/lib/http.ts'

interface RenameDialogProps {
  open: boolean
  profile: UserProfile
  onOpenChange: (open: boolean) => void
  onSave: (name: string) => Promise<void>
}

export function RenameDialog({
  open,
  profile,
  onOpenChange,
  onSave,
}: RenameDialogProps) {
  const [name, setName] = useState(profile.name)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (nextOpen) {
      setName(profile.name)
      setError(null)
      setSaving(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationError = validateNickname(name)
    if (validationError) {
      setError(validationError)
      return
    }
    setSaving(true)
    try {
      await onSave(name.trim())
      onOpenChange(false)
    } catch (caught) {
      setError(apiErrorMessage(caught, '昵称保存失败'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="修改昵称"
      description={`已实名用户可以修改昵称，最长 ${MAX_NICKNAME_LENGTH} 个字符。`}
    >
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="rename-nickname">昵称</FieldLabel>
          <Input
            id="rename-nickname"
            value={name}
            maxLength={MAX_NICKNAME_LENGTH}
            disabled={saving}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              setName(event.target.value)
              setError(null)
            }}
          />
          {error ? <FieldError>{error}</FieldError> : null}
        </Field>
        <FormDialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? '保存中' : '保存'}
          </Button>
        </FormDialogFooter>
      </form>
    </FormDialog>
  )
}
