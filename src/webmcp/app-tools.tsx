import { useNavigate } from '@tanstack/react-router'
import { useWebMCP } from 'use-webmcp-tool'
import { setTheme, type ThemeMode } from '@/features/theme/theme-slice.ts'
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts'

const themes = ['light', 'dark'] as const
const pages = ['home', 'posts', 'post'] as const

function isTheme(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark'
}

function isPage(value: unknown): value is (typeof pages)[number] {
  return value === 'home' || value === 'posts' || value === 'post'
}

// 把当前页面能做的事注册成 WebMCP 工具。浏览器没有 document.modelContext 时，hook 不会注册，页面照常工作。
export function AppTools() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.theme.mode)

  useWebMCP({
    name: 'get_theme',
    description: 'Returns the color theme currently applied to the page.',
    annotations: { readOnlyHint: true },
    execute: () => ({ theme }),
  })

  useWebMCP<{ theme: unknown }, { theme: ThemeMode } | { error: string; themes: readonly string[] }>({
    name: 'set_theme',
    description: 'Changes the page color theme. Use when the user wants a light or dark appearance.',
    inputSchema: {
      type: 'object',
      properties: {
        theme: {
          type: 'string',
          enum: [...themes],
          description: 'The appearance to apply.',
        },
      },
      required: ['theme'],
    },
    execute: (args) => {
      if (!isTheme(args.theme)) {
        return { error: 'Pass a supported theme.', themes }
      }
      dispatch(setTheme(args.theme))
      return { theme: args.theme }
    },
  })

  useWebMCP<
    { page: unknown; postId?: unknown },
    { page: string; postId?: string } | { error: string; pages?: readonly string[] }
  >({
    name: 'navigate',
    description:
      'Opens a page in the app. Use when the user wants the home page, the article list, or one article.',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: [...pages],
          description: 'Which page to open.',
        },
        postId: {
          type: 'string',
          description: 'Article id. Needed only when opening one article.',
        },
      },
      required: ['page'],
    },
    execute: async (args) => {
      if (!isPage(args.page)) {
        return { error: 'Pass a supported page.', pages }
      }
      if (args.page === 'home') {
        await navigate({ to: '/' })
        return { page: args.page }
      }
      if (args.page === 'posts') {
        await navigate({ to: '/posts' })
        return { page: args.page }
      }
      if (typeof args.postId !== 'string' || args.postId.length === 0) {
        return { error: 'Pass an article id to open one article.' }
      }
      await navigate({
        to: '/posts/$postId',
        params: { postId: args.postId },
      })
      return { page: args.page, postId: args.postId }
    },
  })

  return null
}
