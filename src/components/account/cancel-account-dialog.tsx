import { Button } from '@/components/ui/button.tsx'
import { FormDialog, FormDialogFooter } from '@/components/form-dialog.tsx'

interface CancelAccountDialogProps {
  open: boolean
  pending?: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function CancelAccountDialog({
  open,
  pending = false,
  onOpenChange,
  onConfirm,
}: CancelAccountDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="注销账号"
      description="注销会删除当前账号，并清掉相关代理关系。同一登录渠道之后可以重新注册。"
    >
      <FormDialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => onOpenChange(false)}
        >
          取消
        </Button>
        <Button type="button" variant="destructive" disabled={pending} onClick={onConfirm}>
          {pending ? '注销中' : '确认注销'}
        </Button>
      </FormDialogFooter>
    </FormDialog>
  )
}
