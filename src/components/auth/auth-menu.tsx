import { useState } from 'react'
import { Button } from '@/components/ui/button.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.tsx'
import { LoginDialog } from '@/components/auth/login-dialog.tsx'
import { logout } from '@/features/auth/auth-slice.ts'
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts'

const authButtonClassName =
  'h-8 max-w-[140px] rounded-[10px] px-2.5 py-1.5 text-sm hover:bg-primary/90'

export function AuthMenu() {
  const username = useAppSelector((state) => state.auth.username)
  const dispatch = useAppDispatch()
  const [loginOpen, setLoginOpen] = useState(false)

  if (username) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" className={authButtonClassName}>
            <span className="truncate">{username}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{username}</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => dispatch(logout())}>
              退出登录
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <>
      <Button
        type="button"
        className={authButtonClassName}
        onClick={() => setLoginOpen(true)}
      >
        登录
      </Button>
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  )
}
