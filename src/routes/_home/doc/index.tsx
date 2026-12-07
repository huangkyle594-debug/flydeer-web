import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_home/doc/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/doc/doc"!</div>
}
