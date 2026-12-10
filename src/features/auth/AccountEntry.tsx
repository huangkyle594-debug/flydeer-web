import {useState} from 'react'
import {useMutation} from '@tanstack/react-query'
import {Link} from '@tanstack/react-router'
import {useAppDispatch, useAppSelector} from '@/app/hooks.ts'
import {Button} from '@/components/ui/button.tsx'
import {Avatar, AvatarFallback} from '@/components/ui/avatar.tsx'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.tsx'
import {Skeleton} from '@/components/ui/skeleton.tsx'
import {Spinner} from '@/components/ui/spinner.tsx'
import {messageFrom} from '@/features/auth/message.ts'
import {logoutSession, openLogin} from '@/features/auth/slice.ts'
import type {UserProfile} from '@/features/auth/types.ts'

const loginButtonClass =
    'bg-[#3d90a8] px-4 text-white hover:bg-[#4aa3bd] dark:bg-[#3d90a8] dark:text-white dark:hover:bg-[#4aa3bd]'

function displayName(name: string) {
    const trimmed = name.trim()
    return trimmed || '未命名'
}

function initial(name: string) {
    const trimmed = name.trim()
    if (!trimmed) return '我'
    return Array.from(trimmed)[0]
}

export function AccountEntry() {
    const dispatch = useAppDispatch()
    const phase = useAppSelector((state) => state.auth.phase)
    const profile = useAppSelector((state) => state.auth.profile)

    if (phase === 'booting') {
        return <Skeleton className="h-8 w-14 bg-[#1a2026]" aria-hidden/>
    }

    if (phase !== 'authenticated' || !profile) {
        return (
            <Button type="button" className={loginButtonClass} onClick={() => dispatch(openLogin())}>
                登录
            </Button>
        )
    }

    return <AccountMenu profile={profile}/>
}

function AccountMenu({profile}: { profile: UserProfile }) {
    const dispatch = useAppDispatch()
    const logout = useMutation({
        mutationKey: ['auth', 'session', 'logout'],
        mutationFn: () => dispatch(logoutSession()).unwrap(),
    })
    const [logoutError, setLogoutError] = useState('')
    const name = displayName(profile.name)

    function onLogout() {
        if (logout.isPending) return
        setLogoutError('')
        logout.mutate(undefined, {
            onError: (error) => {
                setLogoutError(messageFrom(error, '退出失败，请稍后重试'))
            },
        })
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`${name}的账号菜单`}
                className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-[#3d90a8]/60"
            >
                <Avatar className="after:border-0">
                    <AvatarFallback className="bg-[#3d90a8] text-sm text-white dark:bg-[#3d90a8] dark:text-white">
                        {initial(profile.name)}
                    </AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuGroup>
                    <DropdownMenuLabel
                        className="flex flex-col items-start gap-0.5 py-1.5 text-sm font-medium text-foreground">
                        <span>{name}</span>
                        <span className="text-xs font-normal text-muted-foreground">
              {profile.phone ?? '未绑定手机'}
            </span>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator/>
                <DropdownMenuGroup>
                    <DropdownMenuItem render={<Link to="/account"/>}>账号</DropdownMenuItem>
                    <DropdownMenuItem closeOnClick={false} disabled={logout.isPending} onClick={onLogout}>
                        {logout.isPending ? <Spinner data-icon="inline-start"/> : null}
                        退出登录
                    </DropdownMenuItem>
                    {logoutError ? (
                        <DropdownMenuLabel className="font-normal whitespace-normal text-destructive">
                            {logoutError}
                        </DropdownMenuLabel>
                    ) : null}
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
