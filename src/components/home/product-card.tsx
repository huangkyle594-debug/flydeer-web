import { Link } from '@tanstack/react-router'
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card.tsx'
import { cn } from '@/lib/utils.ts'
import arrow from '@/assets/figma/arrow-right.svg'
import arrowHover from '@/assets/figma/arrow-right-hover.svg'

interface ProductCardProps {
  title: string
  description: string
  disabled?: boolean
  to?: '/struct-mind'
}

export function ProductCard({
  title,
  description,
  disabled = false,
  to,
}: ProductCardProps) {
  const card = (
    <Card
      className={cn(
        'h-[116px] w-full max-w-none rounded-2xl py-5 ring-0 [--card-spacing:--spacing(5)] md:max-w-[373px]',
        disabled
          ? 'border border-dashed border-product-disabled bg-product-disabled-bg'
          : 'border border-primary/32 bg-card transition-colors duration-150 hover:border-primary/62 hover:bg-accent',
      )}
    >
      <CardHeader className="flex flex-row items-start gap-4 px-5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <CardTitle
            className={cn(
              'text-base leading-6',
              disabled
                ? 'font-bold text-filing'
                : 'font-medium text-foreground transition-colors duration-150 group-hover/card:text-primary',
            )}
          >
            {title}
          </CardTitle>
          <CardDescription
            className={cn(
              'text-sm leading-[22px]',
              disabled ? 'text-product-disabled-text' : 'text-muted-foreground',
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

  if (!to || disabled) return card

  return (
    <Link to={to} className="w-full md:max-w-[373px]">
      {card}
    </Link>
  )
}
