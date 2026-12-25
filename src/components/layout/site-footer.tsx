import { Link } from '@tanstack/react-router'
import beian from '@/assets/figma/beian.png'
import { site } from '@/lib/site.ts'

export function SiteFooter() {
  return (
    <footer className="border-t border-header-border bg-header">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-2.5 px-4 py-4 text-center md:gap-3 md:px-6 md:py-3 xl:flex-row xl:items-center xl:gap-4 xl:px-36 xl:text-left">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-4 xl:justify-start">
          {site.footerLinks.map((link) => (
            <Link
              key={link.slug}
              to="/doc/$slug"
              params={{ slug: link.slug }}
              className="text-xs leading-4 text-nav transition-colors duration-120 hover:text-primary"
            >
              {link.title}
            </Link>
          ))}
        </div>
        <div className="flex flex-col items-center justify-center gap-1.5 md:flex-row md:flex-wrap md:gap-3">
          <a
            href={site.filings.police.href}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs leading-4 text-filing transition-colors duration-120 hover:text-primary"
          >
            <img
              alt=""
              src={beian}
              width={16}
              height={18}
              className="h-[18px] w-4 object-contain"
            />
            {site.filings.police.label}
          </a>
          <a
            href={site.filings.icp.href}
            target="_blank"
            rel="noreferrer"
            className="text-xs leading-4 text-filing transition-colors duration-120 hover:text-primary"
          >
            {site.filings.icp.label}
          </a>
        </div>
        <p className="flex-1 text-xs leading-4 whitespace-nowrap text-filing xl:text-right">
          {site.copyright}
        </p>
      </div>
    </footer>
  )
}
