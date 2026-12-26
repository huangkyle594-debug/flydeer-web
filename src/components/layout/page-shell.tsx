import type { ReactNode } from 'react'
import { cn } from '@/lib/utils.ts'

interface PageShellProps {
  width?: 'wide' | 'narrow'
  className?: string
  children: ReactNode
}

export function PageShell({
  width = 'wide',
  className,
  children,
}: PageShellProps) {
  return (
    <section
      className={cn(
        'mx-auto flex w-full flex-1 flex-col',
        width === 'wide'
          ? 'max-w-[1440px] px-4 md:px-6 xl:px-36'
          : 'max-w-[880px] px-4 md:px-6',
        className,
      )}
    >
      {children}
    </section>
  )
}
