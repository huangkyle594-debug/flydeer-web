import {Link} from '@tanstack/react-router'
import {MailIcon} from 'lucide-react'
import {Button} from '@/components/ui/button.tsx'
import type {Contact} from "@/lib/type.ts";

const CONTACTS: Contact[] = [
    {
        name: "Github",
        ref: "https://github.com/huangkyle594-debug",
        icon: <GithubMark/>,
    },
    {
        name: "Gitee",
        ref: "https://gitee.com/huangkyle594",
        icon: <GiteeMark/>,
    },
    {
        name: "Email",
        ref: "mailto:sd_hws@sjtu.edu.cn",
        icon: <MailIcon/>,
    },
]

const navLinkClass =
    'rounded-lg px-3 py-1.5 text-sm text-[#8d98a4] transition-colors hover:text-[#e7edf2] [&.active]:bg-[#1a2026] [&.active]:text-[#e7edf2] [&.active]:ring-1 [&.active]:ring-[#323f49]'

const contactButtonClass =
    'rounded-full border-[#323f49] bg-[#1a2026] text-[#8d98a4] hover:bg-[#222b33] hover:text-[#e7edf2] dark:border-[#323f49] dark:bg-[#1a2026] dark:text-[#8d98a4] dark:hover:bg-[#222b33] dark:hover:text-[#e7edf2]'

export function Header() {
    return (
        <header className="flex h-14 items-center justify-between gap-4 bg-[#12181d] px-5 text-[#e7edf2]">
            <div className="flex items-center gap-4">
                <Link to="/" className="flex items-center gap-2 text-sm font-medium">
                    <img src="/logo.png" alt="" className="size-8 object-contain"/>
                    飞天小鹭
                </Link>
                <nav className="flex items-center gap-1">
                    <Link to="/" activeOptions={{exact: true}} className={navLinkClass}>
                        首页
                    </Link>
                    <Link to="/doc" className={navLinkClass}>
                        文档
                    </Link>
                </nav>
                <div className="flex items-center gap-2">
                    {CONTACTS.map((contact) => {
                        const external = contact.ref.startsWith('http')

                        return (
                            <Button
                                key={contact.name}
                                variant="outline"
                                size="icon"
                                nativeButton={false}
                                render={
                                    <a
                                        href={contact.ref}
                                        aria-label={contact.name}
                                        target={external ? '_blank' : undefined}
                                        rel={external ? 'noreferrer' : undefined}
                                    />
                                }
                                className={contactButtonClass}
                            >
                                {contact.icon}
                            </Button>
                        )
                    })}
                </div>
            </div>
            <Button
                className="bg-[#3d90a8] px-4 text-white hover:bg-[#4aa3bd] dark:bg-[#3d90a8] dark:text-white dark:hover:bg-[#4aa3bd]"
            >
                登录
            </Button>
        </header>
    )
}

function GithubMark() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path
                d="M12 .5C5.73.5.75 5.48.75 11.76c0 4.98 3.23 9.2 7.71 10.69.56.1.77-.24.77-.54v-1.9c-3.14.68-3.8-1.52-3.8-1.52-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 .1.72 1.72 2.7 1.23.1-.76.39-1.28.71-1.57-2.5-.28-5.14-1.25-5.14-5.57 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.42.11-2.96 0 0 .95-.3 3.11 1.16a10.8 10.8 0 0 1 5.66 0c2.16-1.46 3.1-1.16 3.1-1.16.62 1.54.24 2.68.12 2.96.72.79 1.16 1.8 1.16 3.03 0 4.33-2.64 5.28-5.16 5.56.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.78.54 4.47-1.5 7.7-5.71 7.7-10.69C23.25 5.48 18.27.5 12 .5Z"/>
        </svg>
    )
}

function GiteeMark() {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path
                d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.016 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.592.592 0 0 1-.592-.592v-1.482a.593.593 0 0 1 .593-.592h6.815c.327 0 .593.265.593.592v3.408a4 4 0 0 1-4 4H5.926a.593.593 0 0 1-.593-.593V9.778a4.444 4.444 0 0 1 4.445-4.444h8.296z"/>
        </svg>
    )
}
