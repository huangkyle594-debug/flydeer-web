import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Field, FieldError, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { FormDialog, FormDialogFooter } from '@/components/form-dialog.tsx'

interface CreateDelegateDialogProps {
  open: boolean
  pending?: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (delegatedUserId: number) => void
}

export function CreateDelegateDialog({
  open,
  pending = false,
  onOpenChange,
  onSubmit,
}: CreateDelegateDialogProps) {
  const [targetId, setTargetId] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) {
      setTargetId('')
      setError(null)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const delegatedId = Number(targetId)
    if (!Number.isInteger(delegatedId) || delegatedId <= 0) {
      setError('请输入对方的用户 ID')
      return
    }
    onSubmit(delegatedId)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="发起申请"
      description="填写对方的用户 ID。对方同意后，你可以管理对方已有的图集和图。"
    >
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="delegate-user-id">对方用户 ID</FieldLabel>
          <Input
            id="delegate-user-id"
            inputMode="numeric"
            placeholder="对方用户 ID"
            value={targetId}
            disabled={pending}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              setTargetId(event.target.value.replace(/\D/g, ''))
              setError(null)
            }}
          />
          {error ? <FieldError>{error}</FieldError> : null}
        </Field>
        <FormDialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => handleOpenChange(false)}
          >
            取消
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <>
                <Spinner data-icon="inline-start" />
                提交中
              </>
            ) : (
              '发起申请'
            )}
          </Button>
        </FormDialogFooter>
      </form>
    </FormDialog>
  )
}
