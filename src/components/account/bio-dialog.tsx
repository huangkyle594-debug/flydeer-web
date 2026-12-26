import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Field, FieldError, FieldLabel } from '@/components/ui/field.tsx'
import { Textarea } from '@/components/ui/textarea.tsx'
import { FormDialog, FormDialogFooter } from '@/components/form-dialog.tsx'
import type { UserProfile } from '@/features/user/profile.ts'
import { MAX_BIO_LENGTH, validateBio } from '@/features/user/profile-rules.ts'
import { apiErrorMessage } from '@/lib/http.ts'

interface BioDialogProps {
  open: boolean
  profile: UserProfile
  onOpenChange: (open: boolean) => void
  onSave: (bio: string) => Promise<void>
}

export function BioDialog({
  open,
  profile,
  onOpenChange,
  onSave,
}: BioDialogProps) {
  const [bio, setBio] = useState(profile.bio ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (nextOpen) {
      setBio(profile.bio ?? '')
      setError(null)
      setSaving(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationError = validateBio(bio)
    if (validationError) {
      setError(validationError)
      return
    }
    setSaving(true)
    try {
      await onSave(bio.trim())
      onOpenChange(false)
    } catch (caught) {
      setError(apiErrorMessage(caught, '简介保存失败'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="修改简介"
      description={`已实名用户可以修改简介，最长 ${MAX_BIO_LENGTH} 个字符，留空则清空。`}
    >
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="edit-bio">简介</FieldLabel>
          <Textarea
            id="edit-bio"
            value={bio}
            maxLength={MAX_BIO_LENGTH}
            disabled={saving}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              setBio(event.target.value)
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
