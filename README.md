# 飞天小鹭

站点前端。React + TypeScript + Vite，路由用 TanStack Router，接口缓存用 TanStack Query，登录态用 Redux。

## 运行

需要 Node 22。

```bash
npm install
npm run dev
```

开发时 `VITE_API_BASE_URL=/`，Vite 把 `/api` 代理到 `http://localhost:8080`。生产环境按实际网关改 `.env.production`。

## 常用命令

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

## 目录

```text
src/
  app/                 store 和类型化 hooks
  routes/              页面路由，loader 里预取
    __root.tsx         应用壳，不含页头页脚
    _site.tsx          站点布局，带页头页脚
    _site/             站点页面
  features/auth        登录、刷新、登出、token 会话
  features/user        当前用户、资料、绑手机、注销
  features/delegation  代理关系
  features/docs        文档目录和正文
  components/ui        shadcn 基础件
  components/layout    页头、页脚、站点布局、页面容器
  components/auth      登录和账号菜单
  components/account   账户页
  lib/                 请求、环境变量、通用工具
```

接口数据放 Query。Redux 只保留登录状态。`src/routeTree.gen.ts` 由路由插件生成，不要手写。

## 环境变量

复制 `.env.example`。本地开发用 `.env.development`，不要提交 `.env` 文件。
