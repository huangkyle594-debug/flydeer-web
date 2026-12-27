import { createFileRoute } from '@tanstack/react-router'
import { HeroMarquee } from '@/components/home/hero-marquee.tsx'
import { ProductCard } from '@/components/home/product-card.tsx'
import { PageShell } from '@/components/layout/page-shell.tsx'
import logo from '@/assets/figma/logo.png'
import { site } from '@/lib/site.ts'

export const Route = createFileRoute('/_site/')({
  component: HomePage,
})

function HomePage() {
  return (
    <section
      className="flex flex-1 flex-col"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 792px 369px at 50% 16%, #102a34 0%, #0a161c 42%, #070e12 100%)',
      }}
    >
      <PageShell className="gap-7 pt-5 pb-6 md:gap-10 md:pt-0 md:pb-10">
        <div className="relative flex flex-col items-center gap-5 pt-12 pb-2 md:pt-16">
          <HeroMarquee />
          <div className="relative z-10 flex w-full flex-col items-center gap-3">
            <img
              alt={site.name}
              src={logo}
              width={128}
              height={128}
              className="size-24 rounded-2xl object-contain md:size-32"
            />
            <div className="flex w-full flex-col items-center gap-1.5">
              <h1 className="w-full text-center font-['ZCOOL_KuaiLe'] text-[28px] leading-10 font-normal tracking-[0.12em] text-hero-title sm:text-[43px] sm:leading-[54px] sm:tracking-[0.2em]">
                {site.title}
              </h1>
              <div className="h-px w-[240px] bg-[linear-gradient(90deg,transparent_0%,var(--horizon)_20%,var(--primary)_50%,var(--horizon)_80%,transparent_100%)] shadow-[0_0_12px_color-mix(in_srgb,var(--primary)_35%,transparent)] md:w-full md:max-w-[576px]" />
            </div>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-5">
          <h2 className="text-2xl leading-8 font-bold tracking-[-0.025em] text-foreground">
            产品与工具
          </h2>
          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:gap-4">
            <ProductCard
              title="结构化思维导图"
              description="以图组织思维，图中嵌图、层层深入，构建属于你的结构化知识网络。"
              to="/struct-mind"
            />
            <ProductCard
              title="敬请期待"
              description="更多工具正在孵化中……"
              disabled
            />
          </div>
        </div>
      </PageShell>
    </section>
  )
}
