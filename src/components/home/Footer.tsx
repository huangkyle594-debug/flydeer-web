const docLinks = [
    {name: '用户协议', href: '/user-agreement'},
    {name: '服务条款', href: '/terms'},
    {name: '联系方式', href: '/contact'},
    {name: '投诉渠道', href: '/complaint'},
] as const

const linkClass = 'text-[#8d98a4] transition-colors hover:text-[#e7edf2]'

export function Footer() {
    return (
        <footer className="grid grid-cols-3 items-center gap-4 bg-[#12181d] px-5 py-3 text-xs">
            <nav className="flex items-center gap-4">
                {docLinks.map((link) => (
                    <a key={link.name} href={link.href} className={linkClass}>
                        {link.name}
                    </a>
                ))}
            </nav>
            <div className="flex items-center justify-center gap-4">
                <a
                    href="https://beian.mps.gov.cn/#/query/webSearch"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[#50b0c8] transition-colors hover:text-[#7ec8db]"
                >
                    <img src="/beian-icon.png" alt="" className="size-4"/>
                    沪公网安备31010502008046号
                </a>
                <a
                    href="https://beian.miit.gov.cn/#/Integrated/index"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#50b0c8] transition-colors hover:text-[#7ec8db]"
                >
                    沪ICP备2026035340号-1
                </a>
            </div>
            <p className="text-right text-[#8d98a4]">© 2026 kyle 版权所有</p>
        </footer>
    )
}
