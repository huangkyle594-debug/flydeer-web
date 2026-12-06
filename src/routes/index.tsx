import {createFileRoute} from '@tanstack/react-router'
import {PRODUCTS} from "@/constant/home.ts";
import {Product} from "@/features/home/Product.tsx";
import { Button } from "@/components/ui/button"

export const Route = createFileRoute('/')({
    component: HomePage,
})

function HomePage() {
    const products = [...PRODUCTS].sort((a, b) => a.priority - b.priority)

    return (
        <section>
            <h1>AI时代的学思做</h1>
            <h2>产品与工具</h2>
            <Button variant="outline">Button</Button>
            {
                products.map(product => (
                    <Product key={product.name} {...product}/>
                ))
            }
        </section>
    )


    // return (
    //     <section className="px-5 py-6">
    //         <h1 className="text-3xl font-semibold tracking-tight">AI时代的学思做</h1>
    //         <h3 className="mt-8 text-xl font-semibold">产品与工具</h3>
    //         <ul className="mt-4 space-y-4">
    //             {products.map((product) => (
    //                 <li key={product.route}>
    //                     {product.usable ? (
    //                         <a
    //                             className="text-lg font-medium underline decoration-zinc-300 underline-offset-4 hover:decoration-current"
    //                             href={product.route}
    //                         >
    //                             {product.name}
    //                         </a>
    //                     ) : (
    //                         <span className="text-lg font-medium text-zinc-400">{product.name}</span>
    //                     )}
    //                     <p className="mt-1 max-w-xl text-zinc-600 dark:text-zinc-400">{product.desc}</p>
    //                 </li>
    //             ))}
    //         </ul>
    //     </section>
    // )
}
