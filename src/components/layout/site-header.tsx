import { Link, useRouterState } from '@tanstack/react-router'
import { AuthMenu } from '@/components/auth/auth-menu.tsx'
import { SocialIcon } from '@/components/layout/social-icon.tsx'
import { cn } from '@/lib/utils.ts'
import logo from '@/assets/figma/logo.png'
import github from '@/assets/figma/github.svg'
import githubHover from '@/assets/figma/github-hover.svg'
import gitee from '@/assets/figma/gitee.svg'
import giteeHover from '@/assets/figma/gitee-hover.svg'
import mail from '@/assets/figma/mail.svg'
import mailHover from '@/assets/figma/mail-hover.svg'
import { site } from '@/lib/site.ts'

const navItems = [
  { to: '/', label: '首页' },
  { to: '/doc', label: '文档' },
] as const

export function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <header className="border-b border-header-border bg-header">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between px-4 md:h-16 md:px-6 xl:px-36">
        <div className="flex items-center gap-2 md:gap-3">
          <Link to="/" className="flex shrink-0 items-center gap-1.5">
            <img
              alt=""
              src={logo}
              width={32}
              height={32}
              className="size-8 object-cover"
            />
            <span className="text-base leading-6 font-bold whitespace-nowrap text-header-title">
              {site.name}
            </span>
          </Link>
          <nav className="flex items-center gap-0.5">
            {navItems.map((item) => {
              const active =
                item.to === '/'
                  ? pathname === '/'
                  : pathname === '/doc' || pathname.startsWith('/doc/')

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-sm leading-5 font-medium whitespace-nowrap transition-colors duration-150',
                    active
                      ? 'text-primary'
                      : 'text-nav hover:bg-nav-hover hover:text-foreground',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="hidden items-center gap-0.5 md:flex">
            <SocialIcon
              label="GitHub"
              href={site.social.github}
              src={github}
              hoverSrc={githubHover}
              external
            />
            <SocialIcon
              label="Gitee"
              href={site.social.gitee}
              src={gitee}
              hoverSrc={giteeHover}
              external
            />
            <SocialIcon
              label="邮件"
              href={site.social.email}
              src={mail}
              hoverSrc={mailHover}
            />
          </div>
        </div>
        <AuthMenu />
      </div>
    </header>
  )
}
