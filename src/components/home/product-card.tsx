import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card.tsx'
import { cn } from 'cn'
import arrow from '@/assets/figma/arrow-right.svg'
import arrowHover from '@/assets/figma/arrow-right-hover.svg'

interface ProductCardProps {
  title: string
  description: string
  disabled?: boolean
}

export function ProductCard({
  title,
  description,
  disabled = false,
}: ProductCardProps) {
  return (
    <Card
      className={cn(
        'h-[116px] w-full max-w-none rounded-2xl py-5 ring-0 [--card-spacing:--spacing(5)] md:max-w-[373px]',
        disabled
          ? 'border border-dashed border-[#2a4552] bg-[#0d171c]'
          : 'border border-[#22d3ee52] bg-card transition-colors duration-120 hover:border-[#22d3ee9e] hover:bg-accent',
      )}
    >
      <CardHeader className="flex flex-row items-start gap-4 px-5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <CardTitle
            className={cn(
              'text-base leading-6',
              disabled
                ? 'font-bold text-[#5f7c88]'
                : 'font-medium text-foreground transition-colors duration-120 group-hover/card:text-primary',
            )}
          >
            {title}
          </CardTitle>
          <CardDescription
            className={cn(
              'text-sm leading-[22px]',
              disabled ? 'text-[#7f9aa6]' : 'text-muted-foreground',
            )}
          >
            {description}
          </CardDescription>
        </div>
        {disabled ? null : (
          <CardAction className="relative size-5">
            <img
              alt=""
              src={arrow}
              width={20}
              height={20}
              className="size-5 group-hover/card:hidden"
            />
            <img
              alt=""
              src={arrowHover}
              width={20}
              height={20}
              className="absolute inset-0 hidden size-5 group-hover/card:block"
            />
          </CardAction>
        )}
      </CardHeader>
    </Card>
  )
}
