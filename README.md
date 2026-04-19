# 项目管理工具

一个可视化项目管理工具，提供双维度甘特图视图：按项目总览和按团队成员总览。两个视图共享同一数据源，任意一方的修改实时同步到另一方。

## 功能特性

- **项目总览** — 按项目分组展示任务，支持添加/重命名/删除项目
- **团队总览** — 按成员分组展示任务排期，一目了然
- **可视化拖拽** — 拖拽任务块移动日期，拖拽边缘调整时间范围
- **并行任务** — 重叠任务自动分配到多行显示，不重叠
- **任务详情** — 标题、描述、负责人、优先级、前置任务、完成状态
- **Excel 导出** — 一键导出完整项目进度报表（项目总览 + 团队排期）
- **成员管理** — 团队成员增删改
- **实时同步** — 任意视图的修改立即同步到另一视图

## 技术栈

### 前端
- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- Zustand（状态管理）
- date-fns（日期处理）
- lucide-react（图标）

### 后端
- Node.js + Express（ESM）
- better-sqlite3
- exceljs（Excel 导出）

## 环境配置

### 端口说明

| 服务 | 端口 | 说明 |
|------|------|------|
| 前端（Vite） | 5173 | 开发服务器，自动代理 API 请求到后端 |
| 后端（Express） | 3001 | REST API + SQLite |

### 代理配置

前端的 API 请求通过 Vite 代理转发到后端，配置在 `client/vite.config.ts`：

```ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3001',
      changeOrigin: true,
    },
  },
}
```

开发时前端请求 `/api/*` 会被自动代理到 `http://localhost:3001/api/*`，无需额外配置 CORS。

### 环境变量

本项目无需配置环境变量，开箱即用。如需修改端口：

- **后端端口**：修改 `server/src/index.js` 中的 `PORT = 3001`，同时更新 `client/vite.config.ts` 中的 proxy target
- **前端端口**：启动时指定 `npx vite --port 3000`

## 快速开始

### 前置要求

- Node.js >= 18

### 安装

```bash
# 安装后端依赖
cd server && npm install

# 安装前端依赖
cd ../client && npm install
```

### 启动

```bash
# 终端1：启动后端（端口 3001）
cd server && npm run dev

# 终端2：启动前端（端口 5173）
cd client && npm run dev
```

浏览器打开 `http://localhost:5173`

## 使用指南

### 创建项目和任务
1. 在底部点击「添加项目」创建项目
2. 点击项目行右侧的 `+` 按钮创建任务
3. 双击任务块可编辑任务详情

### 拖拽操作
- **移动任务**：拖拽任务块，自动吸附到日期格
- **调整时间**：拖拽任务块左右边缘调整开始/结束日期

### 任务编辑
双击任务弹出编辑表单，支持设置：
- 任务名称和详细描述
- 所属项目和负责人
- 开始/结束日期
- 优先级（高/中/低）
- 状态（进行中/已完成）
- 前置任务（可跨项目选择）

### 导出 Excel
点击右上角「导出 Excel」按钮，下载包含两个工作表的报表：
- **项目总览**：按项目分组的任务清单
- **团队排期**：按成员分组的任务排期

## 项目结构

```
ProjectManager/
├── client/                      # 前端
│   ├── src/
│   │   ├── api/                 # API 客户端
│   │   ├── components/
│   │   │   ├── Layout/          # 页面布局
│   │   │   ├── ProjectView/     # 项目总览视图
│   │   │   ├── TeamView/        # 团队总览视图
│   │   │   ├── Task/            # 任务块和编辑表单
│   │   │   ├── Timeline/        # 时间轴表头
│   │   │   ├── MemberManager/   # 成员管理
│   │   │   └── shared/          # 通用 UI 组件
│   │   ├── lib/                 # 日期工具、任务分栏算法
│   │   └── store/               # Zustand 状态管理
│   └── vite.config.ts
└── server/                      # 后端
    ├── src/
    │   ├── routes/              # API 路由
    │   │   ├── projects.js      # 项目 CRUD
    │   │   ├── members.js       # 成员 CRUD
    │   │   ├── tasks.js         # 任务 CRUD
    │   │   └── export.js        # Excel 导出
    │   ├── db.js                # 数据库初始化
    │   └── index.js             # Express 入口
    └── package.json
```

## API

| Method | Path | 描述 |
|--------|------|------|
| GET | /api/projects | 获取所有项目 |
| POST | /api/projects | 创建项目 |
| PUT | /api/projects/:id | 更新项目 |
| DELETE | /api/projects/:id | 删除项目 |
| GET | /api/members | 获取所有成员 |
| POST | /api/members | 创建成员 |
| PUT | /api/members/:id | 更新成员 |
| DELETE | /api/members/:id | 删除成员 |
| GET | /api/tasks | 获取所有任务 |
| POST | /api/tasks | 创建任务 |
| PUT | /api/tasks/:id | 更新任务 |
| DELETE | /api/tasks/:id | 删除任务 |
| GET | /api/export/excel | 导出 Excel 报表 |

## 数据库

SQLite 单文件数据库 `server/data.db`，包含三张表：

- **projects** — 项目（id, name, color）
- **team_members** — 团队成员（id, name, avatar_color）
- **tasks** — 任务（id, project_id, assignee_id, title, description, start_date, end_date, priority, status, depends_on, sort_order）

开发模式下每次启动会重建数据库和示例数据。

## 构建与部署

### 生产构建

```bash
# 构建前端静态文件
cd client && npm run build
# 输出在 client/dist/

# 后端无需额外构建，直接运行
cd server && npm start
```

### 生产环境部署

1. 将 `client/dist/` 部署到静态文件服务器（Nginx、CDN 等）
2. 将 `server/` 部署到 Node.js 服务器，使用 PM2 等进程管理器保持运行
3. 配置反向代理，将 `/api/*` 路由转发到后端端口 3001

示例 Nginx 配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 代理
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
    }
}
```
