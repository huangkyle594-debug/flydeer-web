import { useEffect } from 'react'
import { toast } from 'sonner'
import { subscribeSessionCleared } from '@/lib/http.ts'
import { markAnonymous, restoreSession } from '@/features/auth/session.ts'

export function AuthBootstrap() {
  useEffect(() => {
    void restoreSession()
    return subscribeSessionCleared((error) => {
      markAnonymous()
      if (error?.code === 21003) {
        toast.error('账号不可用', { description: error.message })
        return
      }
      if (error?.code === 20003) {
        toast.message('登录已过期', { description: '请重新登录。' })
      }
    })
  }, [])

  return null
}
