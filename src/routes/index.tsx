import {createFileRoute} from '@tanstack/react-router'
import {PROJECTS} from '@/type/constant.ts'
import {Header} from '@/components/home/Header.tsx'
import {Product} from '@/components/home/Product.tsx'

export const Route = createFileRoute('/')({
    component: HomePage,
})

function HomePage() {
    return (
        <>
            <Header/>
            <section className="mx-auto flex w-full max-w-xl flex-col gap-6 px-5 py-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-semibold tracking-tight">AI时代的学思做</h1>
                <h2 className="text-xl font-medium">产品与工具</h2>
            </div>
            <ul className="flex flex-col gap-3">
                {PROJECTS.map((product) => (
                    <li key={product.name}>
                        <Product {...product}/>
                    </li>
                ))}
            </ul>
            </section>
        </>
    )
}
