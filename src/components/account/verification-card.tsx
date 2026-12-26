import { Button } from '@/components/ui/button.tsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.tsx'

export function VerificationCard({ onBind }: { onBind: () => void }) {
  return (
    <Card className="bg-popover">
      <CardHeader>
        <CardTitle>实名认证</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          第三方登录的账号需要绑定手机号后才会变为已实名。改资料和代理操作前，请先完成绑定。
        </p>
        <Button type="button" className="w-fit" onClick={onBind}>
          绑定手机号
        </Button>
      </CardContent>
    </Card>
  )
}
