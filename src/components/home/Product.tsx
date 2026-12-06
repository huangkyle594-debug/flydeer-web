import {useLayoutEffect, useRef, useState} from 'react'
import {Link} from '@tanstack/react-router'
import {ArrowRightIcon} from 'lucide-react'
import {cn} from 'cn'
import {Card, CardAction, CardDescription, CardHeader, CardTitle,} from '@/components/ui/card.tsx'
import {Tooltip, TooltipContent, TooltipTrigger} from '@/components/ui/tooltip.tsx'
import type {Project} from '@/type/clazz.ts'

const cardClass =
    'w-full rounded-2xl bg-[#1a2026] text-[#e0e8f0] shadow-none ring-[#323f49] [--card-spacing:--spacing(6)]'

export function Product(product: Project) {
    const descriptionRef = useRef<HTMLDivElement>(null)
    const [truncated, setTruncated] = useState(false)

    useLayoutEffect(() => {
        const element = descriptionRef.current
        if (!element) return

        const update = () => {
            setTruncated(element.scrollHeight - element.clientHeight > 1)
        }

        update()
        const observer = new ResizeObserver(update)
        observer.observe(element)
        return () => observer.disconnect()
    }, [product.desc])

    const body = (
        <CardHeader className="gap-3">
            <CardTitle className="text-lg leading-snug font-semibold transition-colors duration-300 group-hover:text-cyan-400">
                {product.name}
            </CardTitle>
            <CardDescription
                ref={descriptionRef}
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

    const detail = (
        <TooltipContent
            side="bottom"
            align="start"
            sideOffset={12}
            className="block w-80 max-w-none rounded-lg bg-[#1a2026] px-3 py-2.5 text-left text-sm leading-relaxed whitespace-normal text-[#e0e8f0] ring-1 ring-[#323f49] [&>:last-child]:hidden"
        >
            {product.desc}
        </TooltipContent>
    )

    if (!product.usable) {
        return (
            <Card aria-disabled="true" className={cardClass}>
                {body}
            </Card>
        )
    }

    return (
        <Tooltip trackCursorAxis="both" disabled={!truncated}>
            <TooltipTrigger
                delay={200}
                render={
                    <Link
                        to={product.route}
                        className="group block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-[#8d98a4]/60"
                    />
                }
            >
                <Card className={cn(cardClass, 'transition-colors group-hover:bg-[#222b33]')}>
                    {body}
                </Card>
            </TooltipTrigger>
            {detail}
        </Tooltip>
    )
}
