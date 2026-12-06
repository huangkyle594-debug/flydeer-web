import type {Project,Contact} from "@/type/clazz.ts";

export const PROJECTS: Project[] = [
    {
        name: "结构化思维导图",
        desc: "以图组织思维，图中嵌图、层层深入，构建属于你的结构化知识网络。",
        usable: true,
        route: "/struct-mind"
    },
    {
        name: "结构化思维导图2",
        desc: "以图组织思维，图中嵌图、层层深入，构建属于你的结构化知识网络。以图组织思维，图中嵌图、层层深入，构建属于你的结构化知识网络。以图组织思维，图中嵌图、层层深入，构建属于你的结构化知识网络。",
        usable: true,
        route: "/struct-mind"
    },
    {
        name: "敬请期待",
        desc: "更多功能搭建中",
        usable: false,
        route: ""
    },
] as const

export const CONTACTS: Contact[]=[
    {
        name:"Github",
        ref:"https://github.com/huangkyle594-debug"
    },
    {
        name:"Gitee",
        ref:"https://gitee.com/huangkyle594"
    },
    {
        name:"Email",
        ref:"mailto:sd_hws@sjtu.edu.cn"
    },
]