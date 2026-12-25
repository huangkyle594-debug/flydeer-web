import { createFileRoute } from '@tanstack/react-router'
import { FlowEditor } from '@/features/flow/FlowEditor.tsx'

export const Route = createFileRoute('/flow/')({
  component: FlowPage,
})

function FlowPage() {
  return <FlowEditor />
}
