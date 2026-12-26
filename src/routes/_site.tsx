import { createFileRoute, Outlet } from '@tanstack/react-router'
import { SiteLayout } from '@/components/layout/site-layout.tsx'

export const Route = createFileRoute('/_site')({
  component: SiteRouteLayout,
})

function SiteRouteLayout() {
  return (
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  )
}
