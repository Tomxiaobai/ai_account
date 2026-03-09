# 自动记账小助手 — 产品设计文档

## 一、产品概述

一款界面简洁、科技感强的个人记账Web应用。采用Apple毛玻璃+柔和渐变视觉风格，支持手动记账、分类管理、数据统计、预算管理，以及PDF/PPT消费报告导出。当前阶段为纯前端应用，数据存储在浏览器本地（IndexedDB），预留后端API接口供后续扩展。

## 二、功能模块

### 2.1 快速记账
- 金额输入（计算器风格键盘）
- 收入/支出类型切换
- 分类选择（图标网格）
- 备注输入
- 日期选择（默认当天）

### 2.2 分类管理
- 预设常用分类：餐饮、交通、购物、娱乐、住房、医疗、教育、工资、理财等
- 支持自定义增删分类
- 分类包含图标和颜色

### 2.3 账单列表
- 按日/周/月分组展示
- 支持按分类、日期范围、金额筛选
- 支持关键词搜索
- 左滑删除/编辑

### 2.4 数据统计
- 月度收支概览卡片
- 分类支出占比饼图
- 日/月消费趋势折线图
- Top 5 消费分类排名

### 2.5 预算管理
- 设置月度总预算
- 可选按分类设预算
- 实时预算使用进度条
- 超预算提醒

### 2.6 数据导出
- **CSV导出**：原始账单数据备份
- **PDF报告**：生成消费总结报告，包含收支概览、分类占比图、趋势图、Top消费项、预算执行情况
- **PPT报告**：演示文稿风格，每页一个维度的数据可视化，适合分享或汇报

### 2.7 页面结构
| 页面 | 说明 |
|------|------|
| 首页/Dashboard | 今日收支摘要 + 本月概览 + 快速记账入口 |
| 记账页 | 计算器风格金额输入 + 分类网格 + 备注 |
| 账单页 | 时间线列表，支持筛选 |
| 统计页 | 图表可视化 |
| 设置页 | 分类管理、预算设置、数据导出 |

## 三、技术架构

### 3.1 技术选型
| 层级 | 技术 | 用途 |
|------|------|------|
| 构建工具 | Vite | 开发构建 |
| 框架 | React 18 + TypeScript | UI框架 |
| 路由 | React Router v6 | 页面路由 |
| 样式 | TailwindCSS | 毛玻璃/渐变/响应式 |
| 动画 | Framer Motion | 页面切换、交互动画 |
| 图表 | Recharts | 饼图、折线图、柱状图 |
| 本地存储 | Dexie.js (IndexedDB) | 结构化数据持久化 |
| PDF导出 | jsPDF + html2canvas | 生成PDF报告 |
| PPT导出 | PptxGenJS | 生成PPT报告 |
| CSV导出 | 原生实现 | 数据备份 |
| 状态管理 | Zustand | 轻量全局状态 |

### 3.2 数据模型

```typescript
interface Transaction {
  id: string           // UUID
  type: 'income' | 'expense'
  amount: number
  categoryId: string
  note: string
  date: number         // timestamp
  createdAt: number    // timestamp
}

interface Category {
  id: string
  name: string
  icon: string
  type: 'income' | 'expense'
  isDefault: boolean
}

interface Budget {
  id: string
  month: string        // YYYY-MM
  amount: number
  categoryId?: string  // 可选，按分类设预算
}
```

### 3.3 项目目录结构

```
src/
├── components/       # 通用组件（Button, Card, Modal...）
├── pages/            # 页面组件
│   ├── Dashboard/
│   ├── AddRecord/
│   ├── Bills/
│   ├── Statistics/
│   └── Settings/
├── stores/           # Zustand状态管理
├── db/               # Dexie数据库定义与操作
├── hooks/            # 自定义Hooks
├── utils/            # 工具函数（导出、格式化）
├── types/            # TypeScript类型定义
└── assets/           # 图标、图片资源
```

### 3.4 API层预留

```typescript
interface IRecordService {
  add(record: Transaction): Promise<void>
  list(filter: Filter): Promise<Transaction[]>
  update(id: string, data: Partial<Transaction>): Promise<void>
  delete(id: string): Promise<void>
  getStats(range: DateRange): Promise<Stats>
}
```

## 四、UI设计规范

### 4.1 视觉风格 — Apple毛玻璃 + 柔和渐变
| 元素 | 规范 |
|------|------|
| 背景 | 浅灰渐变底色 `#f0f2f5` → `#e8ecf1` |
| 卡片 | `backdrop-blur-xl` 毛玻璃，`bg-white/60` 半透明，`rounded-2xl`，轻阴影 |
| 主色 | 渐变蓝紫 `#6366f1` → `#8b5cf6` |
| 收入色 | 翠绿 `#10b981` |
| 支出色 | 珊瑚红 `#f43f5e` |
| 字体 | 系统字体栈，数字等宽 `tabular-nums` |
| 动画 | 页面淡入滑动、卡片悬浮上浮、数字滚动动效 |
| 间距 | 8px基础网格系统 |

### 4.2 交互特点
- 记账页底部弹出式计算器键盘，分类用图标网格展示
- Dashboard卡片支持轻触展开详情
- 图表支持手势缩放和拖动查看
- 列表左滑删除/编辑
- 页面切换带流畅的Framer Motion过渡动画

## 五、团队分工

| 角色 | 职责范围 |
|------|----------|
| Leader | 项目管理、架构搭建、代码审查、技术决策 |
| 后端开发工程师 | 数据层(Dexie)、Store、工具函数、导出功能 |
| UI设计师 | 组件开发、页面实现、样式系统、动画效果 |
| QA测试工程师 | 测试用例、功能测试、边界测试、兼容性测试 |
