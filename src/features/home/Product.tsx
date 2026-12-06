import {Link} from '@tanstack/react-router'
import {Button} from '@/components/ui/button'
import type {Product} from '@/domain/home.ts'

const cardClass =
    'h-auto w-full flex-col items-start gap-2 whitespace-normal px-5 py-4 text-left'

export function Product(product: Product) {
    const body = (
        <>
            <span className="text-base font-medium">{product.name}</span>
            <span className="text-sm font-normal text-muted-foreground">{product.desc}</span>
        </>
    )

    if (!product.usable) {
        return (
            <Button variant="outline" disabled className={cardClass}>
                {body}
            </Button>
        )
    }

    return (
        <Button
            variant="outline"
            nativeButton={false}
            render={<Link to={product.route}/>}
            className={cardClass}
        >
            {body}
        </Button>
    )
}