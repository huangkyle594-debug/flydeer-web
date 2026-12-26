import type { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import { cn } from '@/lib/utils.ts'

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  children: ReactNode
  className?: string
  contentClassName?: string
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
  contentClassName,
}: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'gap-4 rounded-2xl border border-border bg-popover sm:max-w-[360px]',
          className,
        )}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className={cn('flex flex-col gap-3', contentClassName)}>{children}</div>
      </DialogContent>
    </Dialog>
  )
}

export function FormDialogFooter({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <DialogFooter
      className={cn('mx-0 mb-0 border-0 bg-transparent p-0', className)}
    >
      {children}
    </DialogFooter>
  )
}
