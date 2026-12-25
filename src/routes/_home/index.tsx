import {createFileRoute} from '@tanstack/react-router'
import {Product} from "@/components/home/Product.tsx";
import type {Project} from "@/lib/type.ts";

export const Route = createFileRoute('/_home/')({
    component: Home,
})

const PROJECTS: Project[] = [
    {
        name: "流程图",
        desc: "摆放矩形、椭圆和菱形，把它们连起来，再改填充、描边和文字。",
        usable: true,
        route: "/flow"
    },
    {
        name: "示例图",
        desc: "摆放矩形、椭圆和菱形，把它们连起来，再改填充、描边和文字。摆放矩形、椭圆和菱形，把它们连起来，再改填充、描边和文字。摆放矩形、椭圆和菱形，把它们连起来，再改填充、描边和文字。",
        usable: true,
        route: "/flow"
    },
    {
        name: "敬请期待",
        desc: "更多功能搭建中",
        usable: false,
        route: ""
    },
] as const

export function Home() {
    return <section className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 py-8">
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
}