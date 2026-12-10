import {Link} from '@tanstack/react-router'
import {MailIcon} from 'lucide-react'
import {AccountEntry} from '@/features/auth/AccountEntry.tsx'
import {GiteeMark, GithubMark} from '@/components/icon/marks.tsx'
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
            <AccountEntry/>
        </header>
    )
}
