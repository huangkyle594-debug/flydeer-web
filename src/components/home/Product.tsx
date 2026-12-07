import {Link} from '@tanstack/react-router'
import {ArrowRightIcon} from 'lucide-react'
import {cn} from 'cn'
import {Card, CardAction, CardDescription, CardHeader, CardTitle,} from '@/components/ui/card.tsx'
import type {Project} from '@/lib/type.ts'

const cardClass =
    'w-full rounded-2xl bg-[#1a2026] text-[#e0e8f0] shadow-none ring-[#323f49] [--card-spacing:--spacing(6)]'

export function Product(product: Project) {

    const body = (
        <CardHeader className="gap-3">
            <CardTitle
                className="text-lg leading-snug font-semibold transition-colors duration-300 group-hover:text-cyan-400">
                {product.name}
            </CardTitle>
            <CardDescription
                className="line-clamp-2 h-[2lh] leading-relaxed text-[#8d98a4]"
            >
                {product.desc}
            </CardDescription>
            {product.usable ? (
                <CardAction>
                    <ArrowRightIcon
                        aria-hidden
                        className="size-5 text-[#8d98a4] transition-[color,translate] duration-300 ease-out group-hover:translate-x-1.5 group-hover:text-cyan-400"
                    />
                </CardAction>
            ) : null}
        </CardHeader>
    )

    if (!product.usable) {
        return (
            <Card aria-disabled="true" className={cardClass}>
                {body}
            </Card>
        )
    }

    return (
        <Link
            to={product.route}
            className="group block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-[#8d98a4]/60"
        >
            <Card className={cn(cardClass, 'transition-colors group-hover:bg-[#222b33]')}>
                {body}
            </Card>
        </Link>
    )
}
