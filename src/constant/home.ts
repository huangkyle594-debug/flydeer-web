import type {Product} from "@/domain/home.ts";

export const PRODUCTS: Product[] = [
    {
        name: "结构化思维导图",
        desc: "以图组织思维，图中嵌图、层层深入，构建属于你的结构化知识网络。",
        priority: 1,
        usable: true,
        route: "/struct-mind"
    },
    {
        name: "结构化思维导图2",
        desc: "以图组织思维，图中嵌图、层层深入，构建属于你的结构化知识网络。",
        priority: 3,
        usable: true,
        route: "/struct-mind"
    },
    {
        name: "敬请期待",
        desc: "更多功能搭建中",
        priority: 3,
        usable: false,
        route: ""
    },
]