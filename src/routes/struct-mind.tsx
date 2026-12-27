import { createFileRoute } from '@tanstack/react-router'
import { StructMindEditor } from '@/features/struct-mind/editor.tsx'

export const Route = createFileRoute('/struct-mind')({
  component: StructMindPage,
})

function StructMindPage() {
  return <StructMindEditor />
}
