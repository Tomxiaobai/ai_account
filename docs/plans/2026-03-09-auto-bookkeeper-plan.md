# 自动记账小助手 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个Apple毛玻璃风格的个人记账Web应用，支持收支记录、分类管理、数据统计、预算管理和PDF/PPT报告导出。

**Architecture:** Vite + React 18 + TypeScript SPA，Dexie.js做IndexedDB本地存储，Zustand管理全局状态，抽象数据服务层预留后端API扩展。TailwindCSS实现毛玻璃视觉，Framer Motion做动画，Recharts做图表。

**Tech Stack:** Vite, React 18, TypeScript, TailwindCSS, Framer Motion, Recharts, Dexie.js, Zustand, jsPDF, html2canvas, PptxGenJS

---

## 团队角色任务分配总览

| 角色 | 负责任务 |
|------|----------|
| **Leader** | Task 1 (项目初始化与架构搭建) |
| **后端开发工程师** | Task 2 (数据层), Task 3 (Store), Task 7 (导出功能) |
| **UI设计师** | Task 4 (通用组件), Task 5 (页面实现), Task 6 (统计页面) |
| **QA测试工程师** | Task 8 (全功能测试) |

---

## Task 1: 项目初始化与架构搭建 [Leader]

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`
- Create: `index.html`, `src/main.tsx`, `src/App.tsx`
- Create: `src/types/index.ts`
- Create: `src/assets/` directory

**Step 1: 初始化Vite + React + TypeScript项目**

```bash
cd /Users/bytedance/Desktop/code/hi_travel
npm create vite@latest . -- --template react-ts
```

如果目录非空，选择忽略已有文件。

**Step 2: 安装核心依赖**

```bash
npm install
npm install react-router-dom zustand dexie framer-motion recharts
npm install jspdf html2canvas pptxgenjs
npm install -D tailwindcss @tailwindcss/vite
```

**Step 3: 配置TailwindCSS**

修改 `vite.config.ts`:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
})
```

修改 `src/index.css`:
```css
@import "tailwindcss";
```

**Step 4: 创建TypeScript类型定义**

Create `src/types/index.ts`:
```typescript
export interface Transaction {
  id?: string
  type: 'income' | 'expense'
  amount: number
  categoryId: string
  note: string
  date: number
  createdAt: number
}

export interface Category {
  id?: string
  name: string
  icon: string
  type: 'income' | 'expense'
  isDefault: boolean
  color: string
}

export interface Budget {
  id?: string
  month: string
  amount: number
  categoryId?: string
}

export interface DateRange {
  start: number
  end: number
}

export interface Filter {
  type?: 'income' | 'expense'
  categoryId?: string
  dateRange?: DateRange
  keyword?: string
}

export interface Stats {
  totalIncome: number
  totalExpense: number
  balance: number
  categoryStats: CategoryStat[]
  dailyStats: DailyStat[]
}

export interface CategoryStat {
  categoryId: string
  categoryName: string
  categoryIcon: string
  categoryColor: string
  amount: number
  percentage: number
  count: number
}

export interface DailyStat {
  date: string
  income: number
  expense: number
}
```

**Step 5: 创建路由和App骨架**

Create `src/App.tsx`:
```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Dashboard from './pages/Dashboard'
import AddRecord from './pages/AddRecord'
import Bills from './pages/Bills'
import Statistics from './pages/Statistics'
import Settings from './pages/Settings'
import Layout from './components/Layout'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddRecord />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </AnimatePresence>
      </Layout>
    </BrowserRouter>
  )
}
```

**Step 6: 创建页面占位组件**

Create each page file as a placeholder:

`src/pages/Dashboard/index.tsx`:
```tsx
import { motion } from 'framer-motion'

export default function Dashboard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="p-4"
    >
      <h1 className="text-2xl font-bold">Dashboard</h1>
    </motion.div>
  )
}
```

同样创建: `src/pages/AddRecord/index.tsx`, `src/pages/Bills/index.tsx`, `src/pages/Statistics/index.tsx`, `src/pages/Settings/index.tsx`（结构相同，标题不同）。

**Step 7: 创建Layout组件（底部导航栏）**

Create `src/components/Layout.tsx`:
```tsx
import { ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/', label: '首页', icon: '📊' },
  { path: '/bills', label: '账单', icon: '📋' },
  { path: '/add', label: '记账', icon: '➕' },
  { path: '/statistics', label: '统计', icon: '📈' },
  { path: '/settings', label: '设置', icon: '⚙️' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f2f5] to-[#e8ecf1]">
      <main className="pb-20 max-w-md mx-auto">{children}</main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white/70 backdrop-blur-xl border-t border-white/20">
        <div className="max-w-md mx-auto flex justify-around py-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center p-2 text-xs transition-colors ${
                location.pathname === item.path
                  ? 'text-indigo-500 font-semibold'
                  : 'text-gray-500'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
```

**Step 8: 验证项目启动**

```bash
npm run dev
```

Expected: 浏览器打开后能看到Dashboard页面，底部有导航栏，背景渐变色正常。

**Step 9: Commit**

```bash
git init
git add .
git commit -m "feat: project initialization with Vite + React + TypeScript + TailwindCSS"
```

---

## Task 2: 数据层 — Dexie数据库与数据服务 [后端开发工程师]

**Files:**
- Create: `src/db/index.ts`
- Create: `src/db/seed.ts`
- Create: `src/services/record.service.ts`
- Create: `src/services/category.service.ts`
- Create: `src/services/budget.service.ts`

**Step 1: 创建Dexie数据库定义**

Create `src/db/index.ts`:
```typescript
import Dexie, { type EntityTable } from 'dexie'
import type { Transaction, Category, Budget } from '@/types'

const db = new Dexie('BookkeeperDB') as Dexie & {
  transactions: EntityTable<Transaction, 'id'>
  categories: EntityTable<Category, 'id'>
  budgets: EntityTable<Budget, 'id'>
}

db.version(1).stores({
  transactions: '++id, type, categoryId, date, createdAt',
  categories: '++id, type, isDefault',
  budgets: '++id, month, categoryId',
})

export { db }
```

**Step 2: 创建预设分类种子数据**

Create `src/db/seed.ts`:
```typescript
import { db } from './index'
import type { Category } from '@/types'

const defaultCategories: Omit<Category, 'id'>[] = [
  // 支出分类
  { name: '餐饮', icon: '🍜', type: 'expense', isDefault: true, color: '#f43f5e' },
  { name: '交通', icon: '🚗', type: 'expense', isDefault: true, color: '#f97316' },
  { name: '购物', icon: '🛍️', type: 'expense', isDefault: true, color: '#a855f7' },
  { name: '娱乐', icon: '🎮', type: 'expense', isDefault: true, color: '#6366f1' },
  { name: '住房', icon: '🏠', type: 'expense', isDefault: true, color: '#0ea5e9' },
  { name: '医疗', icon: '💊', type: 'expense', isDefault: true, color: '#14b8a6' },
  { name: '教育', icon: '📚', type: 'expense', isDefault: true, color: '#8b5cf6' },
  { name: '通讯', icon: '📱', type: 'expense', isDefault: true, color: '#64748b' },
  { name: '其他', icon: '📦', type: 'expense', isDefault: true, color: '#78716c' },
  // 收入分类
  { name: '工资', icon: '💰', type: 'income', isDefault: true, color: '#10b981' },
  { name: '奖金', icon: '🎁', type: 'income', isDefault: true, color: '#22c55e' },
  { name: '理财', icon: '📈', type: 'income', isDefault: true, color: '#06b6d4' },
  { name: '兼职', icon: '💼', type: 'income', isDefault: true, color: '#84cc16' },
  { name: '其他', icon: '💵', type: 'income', isDefault: true, color: '#a3e635' },
]

export async function seedDatabase() {
  const count = await db.categories.count()
  if (count === 0) {
    await db.categories.bulkAdd(defaultCategories)
  }
}
```

**Step 3: 创建记录数据服务**

Create `src/services/record.service.ts`:
```typescript
import { db } from '@/db'
import type { Transaction, Filter, Stats, DateRange, CategoryStat, DailyStat } from '@/types'
import { v4 as uuidv4 } from 'crypto'

function generateId(): string {
  return crypto.randomUUID()
}

export const recordService = {
  async add(record: Omit<Transaction, 'id' | 'createdAt'>): Promise<string> {
    const id = generateId()
    await db.transactions.add({
      ...record,
      id,
      createdAt: Date.now(),
    })
    return id
  },

  async list(filter?: Filter): Promise<Transaction[]> {
    let collection = db.transactions.orderBy('date').reverse()

    const results = await collection.toArray()

    return results.filter((t) => {
      if (filter?.type && t.type !== filter.type) return false
      if (filter?.categoryId && t.categoryId !== filter.categoryId) return false
      if (filter?.dateRange) {
        if (t.date < filter.dateRange.start || t.date > filter.dateRange.end) return false
      }
      if (filter?.keyword) {
        if (!t.note.includes(filter.keyword)) return false
      }
      return true
    })
  },

  async getById(id: string): Promise<Transaction | undefined> {
    return db.transactions.get(id)
  },

  async update(id: string, data: Partial<Transaction>): Promise<void> {
    await db.transactions.update(id, data)
  },

  async delete(id: string): Promise<void> {
    await db.transactions.delete(id)
  },

  async getStats(range: DateRange): Promise<Stats> {
    const transactions = await db.transactions
      .where('date')
      .between(range.start, range.end, true, true)
      .toArray()

    const categories = await db.categories.toArray()
    const categoryMap = new Map(categories.map((c) => [String(c.id), c]))

    let totalIncome = 0
    let totalExpense = 0
    const categoryAmounts = new Map<string, { amount: number; count: number }>()
    const dailyMap = new Map<string, { income: number; expense: number }>()

    for (const t of transactions) {
      if (t.type === 'income') totalIncome += t.amount
      else totalExpense += t.amount

      const catKey = t.categoryId
      const existing = categoryAmounts.get(catKey) || { amount: 0, count: 0 }
      existing.amount += t.amount
      existing.count += 1
      categoryAmounts.set(catKey, existing)

      const dateKey = new Date(t.date).toISOString().split('T')[0]
      const day = dailyMap.get(dateKey) || { income: 0, expense: 0 }
      if (t.type === 'income') day.income += t.amount
      else day.expense += t.amount
      dailyMap.set(dateKey, day)
    }

    const categoryStats: CategoryStat[] = Array.from(categoryAmounts.entries())
      .map(([catId, data]) => {
        const cat = categoryMap.get(catId)
        return {
          categoryId: catId,
          categoryName: cat?.name || '未知',
          categoryIcon: cat?.icon || '❓',
          categoryColor: cat?.color || '#999',
          amount: data.amount,
          percentage: totalExpense > 0 ? (data.amount / totalExpense) * 100 : 0,
          count: data.count,
        }
      })
      .sort((a, b) => b.amount - a.amount)

    const dailyStats: DailyStat[] = Array.from(dailyMap.entries())
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date))

    return { totalIncome, totalExpense, balance: totalIncome - totalExpense, categoryStats, dailyStats }
  },
}
```

**Step 4: 创建分类数据服务**

Create `src/services/category.service.ts`:
```typescript
import { db } from '@/db'
import type { Category } from '@/types'

export const categoryService = {
  async list(type?: 'income' | 'expense'): Promise<Category[]> {
    if (type) {
      return db.categories.where('type').equals(type).toArray()
    }
    return db.categories.toArray()
  },

  async add(category: Omit<Category, 'id'>): Promise<string> {
    const id = await db.categories.add(category)
    return String(id)
  },

  async update(id: string, data: Partial<Category>): Promise<void> {
    await db.categories.update(id, data)
  },

  async delete(id: string): Promise<void> {
    await db.categories.delete(id)
  },
}
```

**Step 5: 创建预算数据服务**

Create `src/services/budget.service.ts`:
```typescript
import { db } from '@/db'
import type { Budget } from '@/types'

export const budgetService = {
  async get(month: string): Promise<Budget | undefined> {
    return db.budgets.where('month').equals(month).first()
  },

  async set(budget: Omit<Budget, 'id'>): Promise<void> {
    const existing = await this.get(budget.month)
    if (existing) {
      await db.budgets.update(existing.id!, budget)
    } else {
      await db.budgets.add(budget)
    }
  },

  async delete(id: string): Promise<void> {
    await db.budgets.delete(id)
  },

  async listByMonth(month: string): Promise<Budget[]> {
    return db.budgets.where('month').equals(month).toArray()
  },
}
```

**Step 6: 在main.tsx中初始化种子数据**

修改 `src/main.tsx`:
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { seedDatabase } from './db/seed'

seedDatabase().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
})
```

**Step 7: Commit**

```bash
git add src/db src/services src/types src/main.tsx
git commit -m "feat: add Dexie database, data services, and seed categories"
```

---

## Task 3: Zustand状态管理 [后端开发工程师]

**Files:**
- Create: `src/stores/useTransactionStore.ts`
- Create: `src/stores/useCategoryStore.ts`
- Create: `src/stores/useBudgetStore.ts`

**Step 1: 创建交易记录Store**

Create `src/stores/useTransactionStore.ts`:
```typescript
import { create } from 'zustand'
import type { Transaction, Filter, Stats, DateRange } from '@/types'
import { recordService } from '@/services/record.service'

interface TransactionState {
  transactions: Transaction[]
  stats: Stats | null
  filter: Filter
  loading: boolean
  setFilter: (filter: Filter) => void
  fetchTransactions: (filter?: Filter) => Promise<void>
  fetchStats: (range: DateRange) => Promise<void>
  addTransaction: (record: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  stats: null,
  filter: {},
  loading: false,

  setFilter: (filter) => set({ filter }),

  fetchTransactions: async (filter) => {
    set({ loading: true })
    const transactions = await recordService.list(filter || get().filter)
    set({ transactions, loading: false })
  },

  fetchStats: async (range) => {
    const stats = await recordService.getStats(range)
    set({ stats })
  },

  addTransaction: async (record) => {
    await recordService.add(record)
    await get().fetchTransactions()
  },

  updateTransaction: async (id, data) => {
    await recordService.update(id, data)
    await get().fetchTransactions()
  },

  deleteTransaction: async (id) => {
    await recordService.delete(id)
    await get().fetchTransactions()
  },
}))
```

**Step 2: 创建分类Store**

Create `src/stores/useCategoryStore.ts`:
```typescript
import { create } from 'zustand'
import type { Category } from '@/types'
import { categoryService } from '@/services/category.service'

interface CategoryState {
  categories: Category[]
  loading: boolean
  fetchCategories: (type?: 'income' | 'expense') => Promise<void>
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>
  updateCategory: (id: string, data: Partial<Category>) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
}

export const useCategoryStore = create<CategoryState>((set) => ({
  categories: [],
  loading: false,

  fetchCategories: async (type) => {
    set({ loading: true })
    const categories = await categoryService.list(type)
    set({ categories, loading: false })
  },

  addCategory: async (category) => {
    await categoryService.add(category)
    const categories = await categoryService.list()
    set({ categories })
  },

  updateCategory: async (id, data) => {
    await categoryService.update(id, data)
    const categories = await categoryService.list()
    set({ categories })
  },

  deleteCategory: async (id) => {
    await categoryService.delete(id)
    const categories = await categoryService.list()
    set({ categories })
  },
}))
```

**Step 3: 创建预算Store**

Create `src/stores/useBudgetStore.ts`:
```typescript
import { create } from 'zustand'
import type { Budget } from '@/types'
import { budgetService } from '@/services/budget.service'

interface BudgetState {
  currentBudget: Budget | null
  loading: boolean
  fetchBudget: (month: string) => Promise<void>
  setBudget: (budget: Omit<Budget, 'id'>) => Promise<void>
  deleteBudget: (id: string) => Promise<void>
}

export const useBudgetStore = create<BudgetState>((set) => ({
  currentBudget: null,
  loading: false,

  fetchBudget: async (month) => {
    set({ loading: true })
    const budget = await budgetService.get(month)
    set({ currentBudget: budget || null, loading: false })
  },

  setBudget: async (budget) => {
    await budgetService.set(budget)
    const updated = await budgetService.get(budget.month)
    set({ currentBudget: updated || null })
  },

  deleteBudget: async (id) => {
    await budgetService.delete(id)
    set({ currentBudget: null })
  },
}))
```

**Step 4: Commit**

```bash
git add src/stores
git commit -m "feat: add Zustand stores for transactions, categories, and budgets"
```

---

## Task 4: 通用UI组件库 [UI设计师]

**Files:**
- Create: `src/components/GlassCard.tsx`
- Create: `src/components/Button.tsx`
- Create: `src/components/Modal.tsx`
- Create: `src/components/AmountDisplay.tsx`
- Create: `src/components/PageTransition.tsx`
- Create: `src/components/EmptyState.tsx`
- Create: `src/components/SwipeableItem.tsx`

**Step 1: 毛玻璃卡片组件**

Create `src/components/GlassCard.tsx`:
```tsx
import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
  hoverable?: boolean
}

export default function GlassCard({ children, className = '', onClick, hoverable = false }: GlassCardProps) {
  return (
    <motion.div
      whileHover={hoverable ? { y: -2, scale: 1.01 } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      className={`bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg shadow-black/5 border border-white/20 p-4 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  )
}
```

**Step 2: 渐变按钮组件**

Create `src/components/Button.tsx`:
```tsx
import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
}

const variants = {
  primary: 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25',
  secondary: 'bg-white/60 backdrop-blur-xl text-gray-700 border border-white/20',
  danger: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
}

export default function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  type = 'button',
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      type={type}
      className={`rounded-xl font-medium transition-all ${variants[variant]} ${sizes[size]} ${
        fullWidth ? 'w-full' : ''
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </motion.button>
  )
}
```

**Step 3: Modal组件**

Create `src/components/Modal.tsx`:
```tsx
import { motion, AnimatePresence } from 'framer-motion'
import { ReactNode } from 'react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto"
          >
            <div className="bg-white/80 backdrop-blur-xl rounded-t-3xl p-6 shadow-2xl border-t border-white/20">
              {title && <h2 className="text-lg font-semibold mb-4">{title}</h2>}
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
```

**Step 4: 金额展示组件（带数字滚动动画）**

Create `src/components/AmountDisplay.tsx`:
```tsx
import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'

interface AmountDisplayProps {
  amount: number
  prefix?: string
  className?: string
  type?: 'income' | 'expense' | 'neutral'
}

const typeColors = {
  income: 'text-emerald-500',
  expense: 'text-rose-500',
  neutral: 'text-gray-800',
}

export default function AmountDisplay({ amount, prefix = '¥', className = '', type = 'neutral' }: AmountDisplayProps) {
  const spring = useSpring(0, { stiffness: 100, damping: 20 })
  const display = useTransform(spring, (v) => v.toFixed(2))

  useEffect(() => {
    spring.set(amount)
  }, [amount, spring])

  return (
    <span className={`font-semibold tabular-nums ${typeColors[type]} ${className}`}>
      {prefix}
      <motion.span>{display}</motion.span>
    </span>
  )
}
```

**Step 5: 页面过渡组件**

Create `src/components/PageTransition.tsx`:
```tsx
import { motion } from 'framer-motion'
import { ReactNode } from 'react'

export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  )
}
```

**Step 6: 空状态组件**

Create `src/components/EmptyState.tsx`:
```tsx
interface EmptyStateProps {
  icon: string
  title: string
  description?: string
}

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      <span className="text-5xl mb-4">{icon}</span>
      <p className="text-lg font-medium">{title}</p>
      {description && <p className="text-sm mt-1">{description}</p>}
    </div>
  )
}
```

**Step 7: 左滑操作组件**

Create `src/components/SwipeableItem.tsx`:
```tsx
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { ReactNode } from 'react'

interface SwipeableItemProps {
  children: ReactNode
  onEdit?: () => void
  onDelete?: () => void
}

export default function SwipeableItem({ children, onEdit, onDelete }: SwipeableItemProps) {
  const x = useMotionValue(0)
  const actionOpacity = useTransform(x, [-120, -60], [1, 0])

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x < -100) {
      x.set(-140)
    } else {
      x.set(0)
    }
  }

  return (
    <div className="relative overflow-hidden rounded-xl mb-2">
      <motion.div style={{ opacity: actionOpacity }} className="absolute right-0 top-0 bottom-0 flex items-center gap-1 pr-2">
        {onEdit && (
          <button onClick={onEdit} className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm">
            编辑
          </button>
        )}
        {onDelete && (
          <button onClick={onDelete} className="bg-rose-500 text-white px-4 py-2 rounded-lg text-sm">
            删除
          </button>
        )}
      </motion.div>
      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{ left: -140, right: 0 }}
        onDragEnd={handleDragEnd}
        className="relative bg-white/60 backdrop-blur-xl rounded-xl"
      >
        {children}
      </motion.div>
    </div>
  )
}
```

**Step 8: Commit**

```bash
git add src/components
git commit -m "feat: add glass-morphism UI component library"
```

---

## Task 5: 核心页面实现 [UI设计师]

**Files:**
- Modify: `src/pages/Dashboard/index.tsx`
- Modify: `src/pages/AddRecord/index.tsx`
- Modify: `src/pages/Bills/index.tsx`
- Modify: `src/pages/Settings/index.tsx`

**Step 1: Dashboard首页**

Rewrite `src/pages/Dashboard/index.tsx`:
```tsx
import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import AmountDisplay from '@/components/AmountDisplay'
import { useTransactionStore } from '@/stores/useTransactionStore'
import { useBudgetStore } from '@/stores/useBudgetStore'

export default function Dashboard() {
  const navigate = useNavigate()
  const { stats, fetchStats, transactions, fetchTransactions } = useTransactionStore()
  const { currentBudget, fetchBudget } = useBudgetStore()

  const currentMonth = useMemo(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  }, [])

  useEffect(() => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime()
    fetchStats({ start, end })
    fetchTransactions()
    fetchBudget(currentMonth)
  }, [])

  const todayTransactions = useMemo(() => {
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    return transactions.filter((t) => t.date >= todayStart.getTime())
  }, [transactions])

  const todayExpense = todayTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const todayIncome = todayTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)

  const budgetUsed = stats ? stats.totalExpense : 0
  const budgetTotal = currentBudget?.amount || 0
  const budgetPercent = budgetTotal > 0 ? Math.min((budgetUsed / budgetTotal) * 100, 100) : 0

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">记账助手</h1>

        {/* 本月概览 */}
        <GlassCard className="bg-gradient-to-r from-indigo-500/80 to-purple-500/80 text-white">
          <p className="text-sm opacity-80">{currentMonth} 月度概览</p>
          <div className="mt-3 grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs opacity-70">收入</p>
              <p className="text-xl font-bold tabular-nums">¥{stats?.totalIncome.toFixed(2) || '0.00'}</p>
            </div>
            <div>
              <p className="text-xs opacity-70">支出</p>
              <p className="text-xl font-bold tabular-nums">¥{stats?.totalExpense.toFixed(2) || '0.00'}</p>
            </div>
            <div>
              <p className="text-xs opacity-70">结余</p>
              <p className="text-xl font-bold tabular-nums">¥{stats?.balance.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </GlassCard>

        {/* 今日收支 */}
        <GlassCard hoverable>
          <p className="text-sm text-gray-500 mb-2">今日收支</p>
          <div className="flex justify-between">
            <div>
              <span className="text-xs text-gray-400">支出</span>
              <AmountDisplay amount={todayExpense} type="expense" className="ml-2 text-lg" />
            </div>
            <div>
              <span className="text-xs text-gray-400">收入</span>
              <AmountDisplay amount={todayIncome} type="income" className="ml-2 text-lg" />
            </div>
          </div>
        </GlassCard>

        {/* 预算进度 */}
        {budgetTotal > 0 && (
          <GlassCard>
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-gray-500">月度预算</p>
              <p className="text-sm text-gray-400">{budgetPercent.toFixed(0)}%</p>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetPercent > 80 ? 'bg-rose-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs text-gray-400">
              <span>已用 ¥{budgetUsed.toFixed(2)}</span>
              <span>总额 ¥{budgetTotal.toFixed(2)}</span>
            </div>
          </GlassCard>
        )}

        {/* 快速记账按钮 */}
        <button
          onClick={() => navigate('/add')}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-lg font-semibold shadow-lg shadow-indigo-500/25 active:scale-95 transition-transform"
        >
          + 记一笔
        </button>
      </div>
    </PageTransition>
  )
}
```

**Step 2: 记账页面**

Rewrite `src/pages/AddRecord/index.tsx`:
```tsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import Button from '@/components/Button'
import { useTransactionStore } from '@/stores/useTransactionStore'
import { useCategoryStore } from '@/stores/useCategoryStore'
import type { Category } from '@/types'

export default function AddRecord() {
  const navigate = useNavigate()
  const { addTransaction } = useTransactionStore()
  const { categories, fetchCategories } = useCategoryStore()

  const [type, setType] = useState<'expense' | 'income'>('expense')
  const [amount, setAmount] = useState('0')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [note, setNote] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    fetchCategories()
  }, [])

  const filteredCategories = categories.filter((c) => c.type === type)

  useEffect(() => {
    setSelectedCategory(null)
  }, [type])

  const handleKeypad = (key: string) => {
    if (key === 'backspace') {
      setAmount((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)))
    } else if (key === '.') {
      if (!amount.includes('.')) setAmount((prev) => prev + '.')
    } else if (key === 'confirm') {
      handleSubmit()
    } else {
      setAmount((prev) => (prev === '0' ? key : prev + key))
    }
  }

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount)
    if (numAmount <= 0 || !selectedCategory) return

    await addTransaction({
      type,
      amount: numAmount,
      categoryId: String(selectedCategory.id),
      note,
      date: new Date(date).getTime(),
    })
    navigate('/')
  }

  const keypadKeys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', 'backspace']

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        {/* 类型切换 */}
        <div className="flex gap-2 bg-white/40 backdrop-blur-xl rounded-xl p-1">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                type === t
                  ? t === 'expense'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'bg-emerald-500 text-white shadow-md'
                  : 'text-gray-500'
              }`}
            >
              {t === 'expense' ? '支出' : '收入'}
            </button>
          ))}
        </div>

        {/* 金额显示 */}
        <GlassCard className="text-center">
          <p className="text-sm text-gray-400">金额</p>
          <p className={`text-4xl font-bold tabular-nums mt-1 ${type === 'expense' ? 'text-rose-500' : 'text-emerald-500'}`}>
            ¥{amount}
          </p>
        </GlassCard>

        {/* 分类选择 */}
        <GlassCard>
          <p className="text-sm text-gray-500 mb-3">选择分类</p>
          <div className="grid grid-cols-5 gap-3">
            <AnimatePresence mode="popLayout">
              {filteredCategories.map((cat) => (
                <motion.button
                  key={cat.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                    selectedCategory?.id === cat.id ? 'bg-indigo-100 ring-2 ring-indigo-500' : 'hover:bg-white/50'
                  }`}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-xs text-gray-600 truncate w-full text-center">{cat.name}</span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </GlassCard>

        {/* 备注和日期 */}
        <GlassCard>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="添加备注..."
            className="w-full bg-transparent outline-none text-gray-700 placeholder-gray-400 mb-3"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-transparent outline-none text-gray-500 text-sm"
          />
        </GlassCard>

        {/* 数字键盘 */}
        <GlassCard className="p-2">
          <div className="grid grid-cols-3 gap-2">
            {keypadKeys.map((key) => (
              <button
                key={key}
                onClick={() => handleKeypad(key)}
                className="py-3 rounded-xl text-lg font-medium bg-white/50 hover:bg-white/80 active:scale-95 transition-all"
              >
                {key === 'backspace' ? '⌫' : key}
              </button>
            ))}
          </div>
          <Button fullWidth onClick={handleSubmit} className="mt-2" disabled={parseFloat(amount) <= 0 || !selectedCategory}>
            确认记账
          </Button>
        </GlassCard>
      </div>
    </PageTransition>
  )
}
```

**Step 3: 账单列表页面**

Rewrite `src/pages/Bills/index.tsx`:
```tsx
import { useEffect, useMemo, useState } from 'react'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import SwipeableItem from '@/components/SwipeableItem'
import EmptyState from '@/components/EmptyState'
import { useTransactionStore } from '@/stores/useTransactionStore'
import { useCategoryStore } from '@/stores/useCategoryStore'

export default function Bills() {
  const { transactions, fetchTransactions, deleteTransaction } = useTransactionStore()
  const { categories, fetchCategories } = useCategoryStore()
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')

  useEffect(() => {
    fetchTransactions()
    fetchCategories()
  }, [])

  const categoryMap = useMemo(() => new Map(categories.map((c) => [String(c.id), c])), [categories])

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filterType !== 'all' && t.type !== filterType) return false
      if (search && !t.note.includes(search)) {
        const cat = categoryMap.get(t.categoryId)
        if (!cat?.name.includes(search)) return false
      }
      return true
    })
  }, [transactions, filterType, search, categoryMap])

  const grouped = useMemo(() => {
    const groups = new Map<string, typeof filtered>()
    for (const t of filtered) {
      const dateKey = new Date(t.date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
      const existing = groups.get(dateKey) || []
      existing.push(t)
      groups.set(dateKey, existing)
    }
    return Array.from(groups.entries())
  }, [filtered])

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">账单</h1>

        {/* 搜索和筛选 */}
        <GlassCard className="p-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索账单..."
            className="w-full bg-transparent outline-none text-gray-700 placeholder-gray-400 mb-3"
          />
          <div className="flex gap-2">
            {(['all', 'expense', 'income'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1 rounded-lg text-sm transition-all ${
                  filterType === t ? 'bg-indigo-500 text-white' : 'bg-white/50 text-gray-500'
                }`}
              >
                {t === 'all' ? '全部' : t === 'expense' ? '支出' : '收入'}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* 账单列表 */}
        {grouped.length === 0 ? (
          <EmptyState icon="📋" title="暂无账单" description="点击底部记账按钮开始记录" />
        ) : (
          grouped.map(([date, items]) => (
            <div key={date}>
              <p className="text-sm text-gray-400 mb-2 px-1">{date}</p>
              {items.map((t) => {
                const cat = categoryMap.get(t.categoryId)
                return (
                  <SwipeableItem key={t.id} onDelete={() => deleteTransaction(t.id!)}>
                    <div className="flex items-center justify-between p-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{cat?.icon || '❓'}</span>
                        <div>
                          <p className="font-medium text-gray-800">{cat?.name || '未知'}</p>
                          {t.note && <p className="text-xs text-gray-400">{t.note}</p>}
                        </div>
                      </div>
                      <p className={`font-semibold tabular-nums ${t.type === 'expense' ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {t.type === 'expense' ? '-' : '+'}¥{t.amount.toFixed(2)}
                      </p>
                    </div>
                  </SwipeableItem>
                )
              })}
            </div>
          ))
        )}
      </div>
    </PageTransition>
  )
}
```

**Step 4: 设置页面**

Rewrite `src/pages/Settings/index.tsx`:
```tsx
import { useState, useEffect } from 'react'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import Button from '@/components/Button'
import Modal from '@/components/Modal'
import { useCategoryStore } from '@/stores/useCategoryStore'
import { useBudgetStore } from '@/stores/useBudgetStore'
import { exportCSV, exportPDF, exportPPT } from '@/utils/export'
import { useTransactionStore } from '@/stores/useTransactionStore'

export default function Settings() {
  const { categories, fetchCategories, addCategory, deleteCategory } = useCategoryStore()
  const { currentBudget, fetchBudget, setBudget } = useBudgetStore()
  const { transactions, stats, fetchStats } = useTransactionStore()

  const [showAddCategory, setShowAddCategory] = useState(false)
  const [showBudgetModal, setShowBudgetModal] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatIcon, setNewCatIcon] = useState('')
  const [newCatType, setNewCatType] = useState<'expense' | 'income'>('expense')
  const [budgetAmount, setBudgetAmount] = useState('')

  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`

  useEffect(() => {
    fetchCategories()
    fetchBudget(currentMonth)
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime()
    fetchStats({ start, end })
  }, [])

  const handleAddCategory = async () => {
    if (!newCatName || !newCatIcon) return
    await addCategory({
      name: newCatName,
      icon: newCatIcon,
      type: newCatType,
      isDefault: false,
      color: '#6366f1',
    })
    setNewCatName('')
    setNewCatIcon('')
    setShowAddCategory(false)
  }

  const handleSetBudget = async () => {
    const amount = parseFloat(budgetAmount)
    if (isNaN(amount) || amount <= 0) return
    await setBudget({ month: currentMonth, amount })
    setShowBudgetModal(false)
  }

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">设置</h1>

        {/* 预算设置 */}
        <GlassCard>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium text-gray-800">月度预算</p>
              <p className="text-sm text-gray-400">
                {currentBudget ? `¥${currentBudget.amount.toFixed(2)}` : '未设置'}
              </p>
            </div>
            <Button size="sm" onClick={() => {
              setBudgetAmount(currentBudget?.amount?.toString() || '')
              setShowBudgetModal(true)
            }}>
              设置
            </Button>
          </div>
        </GlassCard>

        {/* 分类管理 */}
        <GlassCard>
          <div className="flex justify-between items-center mb-3">
            <p className="font-medium text-gray-800">分类管理</p>
            <Button size="sm" onClick={() => setShowAddCategory(true)}>
              添加
            </Button>
          </div>

          <div className="space-y-1">
            {(['expense', 'income'] as const).map((type) => (
              <div key={type}>
                <p className="text-xs text-gray-400 mt-2 mb-1">{type === 'expense' ? '支出分类' : '收入分类'}</p>
                <div className="flex flex-wrap gap-2">
                  {categories
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/50 text-sm"
                      >
                        {c.icon} {c.name}
                        {!c.isDefault && (
                          <button
                            onClick={() => deleteCategory(String(c.id))}
                            className="ml-1 text-gray-400 hover:text-rose-500"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* 数据导出 */}
        <GlassCard>
          <p className="font-medium text-gray-800 mb-3">数据导出</p>
          <div className="space-y-2">
            <Button fullWidth variant="secondary" onClick={() => exportCSV(transactions, categories)}>
              导出 CSV 数据
            </Button>
            <Button fullWidth variant="secondary" onClick={() => exportPDF(transactions, categories, stats)}>
              导出 PDF 报告
            </Button>
            <Button fullWidth variant="secondary" onClick={() => exportPPT(transactions, categories, stats)}>
              导出 PPT 报告
            </Button>
          </div>
        </GlassCard>

        {/* 添加分类Modal */}
        <Modal isOpen={showAddCategory} onClose={() => setShowAddCategory(false)} title="添加分类">
          <div className="space-y-3">
            <div className="flex gap-2">
              {(['expense', 'income'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setNewCatType(t)}
                  className={`flex-1 py-2 rounded-lg text-sm ${
                    newCatType === t ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {t === 'expense' ? '支出' : '收入'}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={newCatIcon}
              onChange={(e) => setNewCatIcon(e.target.value)}
              placeholder="图标 (emoji)"
              className="w-full p-2 rounded-lg bg-gray-50 outline-none"
            />
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="分类名称"
              className="w-full p-2 rounded-lg bg-gray-50 outline-none"
            />
            <Button fullWidth onClick={handleAddCategory}>
              确认添加
            </Button>
          </div>
        </Modal>

        {/* 预算Modal */}
        <Modal isOpen={showBudgetModal} onClose={() => setShowBudgetModal(false)} title="设置月度预算">
          <div className="space-y-3">
            <input
              type="number"
              value={budgetAmount}
              onChange={(e) => setBudgetAmount(e.target.value)}
              placeholder="输入预算金额"
              className="w-full p-3 rounded-lg bg-gray-50 outline-none text-lg"
            />
            <Button fullWidth onClick={handleSetBudget}>
              确认设置
            </Button>
          </div>
        </Modal>
      </div>
    </PageTransition>
  )
}
```

**Step 5: Commit**

```bash
git add src/pages
git commit -m "feat: implement Dashboard, AddRecord, Bills, and Settings pages"
```

---

## Task 6: 统计页面与图表 [UI设计师]

**Files:**
- Modify: `src/pages/Statistics/index.tsx`

**Step 1: 实现统计页面**

Rewrite `src/pages/Statistics/index.tsx`:
```tsx
import { useEffect, useMemo, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import EmptyState from '@/components/EmptyState'
import { useTransactionStore } from '@/stores/useTransactionStore'

export default function Statistics() {
  const { stats, fetchStats } = useTransactionStore()
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })

  useEffect(() => {
    const [year, month] = viewMonth.split('-').map(Number)
    const start = new Date(year, month - 1, 1).getTime()
    const end = new Date(year, month, 0, 23, 59, 59).getTime()
    fetchStats({ start, end })
  }, [viewMonth])

  const handlePrevMonth = () => {
    const [year, month] = viewMonth.split('-').map(Number)
    const prev = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`
    setViewMonth(prev)
  }

  const handleNextMonth = () => {
    const [year, month] = viewMonth.split('-').map(Number)
    const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, '0')}`
    setViewMonth(next)
  }

  if (!stats) return null

  const pieData = stats.categoryStats.filter((c) => c.amount > 0)
  const top5 = stats.categoryStats.slice(0, 5)

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">统计</h1>

        {/* 月份切换 */}
        <GlassCard>
          <div className="flex items-center justify-between">
            <button onClick={handlePrevMonth} className="p-2 text-gray-500 hover:text-indigo-500">
              ←
            </button>
            <span className="font-semibold text-gray-700">{viewMonth}</span>
            <button onClick={handleNextMonth} className="p-2 text-gray-500 hover:text-indigo-500">
              →
            </button>
          </div>
        </GlassCard>

        {/* 收支概览 */}
        <GlassCard>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-gray-400">收入</p>
              <p className="text-lg font-bold text-emerald-500">¥{stats.totalIncome.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">支出</p>
              <p className="text-lg font-bold text-rose-500">¥{stats.totalExpense.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">结余</p>
              <p className={`text-lg font-bold ${stats.balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                ¥{stats.balance.toFixed(2)}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* 分类占比饼图 */}
        {pieData.length > 0 ? (
          <GlassCard>
            <p className="text-sm text-gray-500 mb-2">支出分类占比</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="amount"
                  nameKey="categoryName"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={3}
                  label={({ categoryName, percentage }) => `${categoryName} ${percentage.toFixed(0)}%`}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.categoryColor} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `¥${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </GlassCard>
        ) : (
          <GlassCard>
            <EmptyState icon="📊" title="暂无支出数据" />
          </GlassCard>
        )}

        {/* 趋势折线图 */}
        {stats.dailyStats.length > 0 && (
          <GlassCard>
            <p className="text-sm text-gray-500 mb-2">每日消费趋势</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={stats.dailyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.split('-')[2]} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value: number) => `¥${value.toFixed(2)}`} />
                <Line type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        )}

        {/* Top 5 消费分类 */}
        {top5.length > 0 && (
          <GlassCard>
            <p className="text-sm text-gray-500 mb-3">消费排行 Top 5</p>
            <div className="space-y-3">
              {top5.map((cat, i) => (
                <div key={cat.categoryId} className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-400 w-4">{i + 1}</span>
                  <span className="text-xl">{cat.categoryIcon}</span>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">{cat.categoryName}</span>
                      <span className="text-sm font-semibold text-rose-500">¥{cat.amount.toFixed(2)}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${cat.percentage}%`, backgroundColor: cat.categoryColor }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        )}
      </div>
    </PageTransition>
  )
}
```

**Step 2: Commit**

```bash
git add src/pages/Statistics
git commit -m "feat: implement Statistics page with pie chart and line chart"
```

---

## Task 7: 导出功能 — CSV / PDF / PPT [后端开发工程师]

**Files:**
- Create: `src/utils/export.ts`

**Step 1: 实现导出工具函数**

Create `src/utils/export.ts`:
```typescript
import type { Transaction, Category, Stats } from '@/types'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import PptxGenJS from 'pptxgenjs'

// ============ CSV 导出 ============
export function exportCSV(transactions: Transaction[], categories: Category[]) {
  const categoryMap = new Map(categories.map((c) => [String(c.id), c]))

  const headers = ['日期', '类型', '分类', '金额', '备注']
  const rows = transactions.map((t) => {
    const cat = categoryMap.get(t.categoryId)
    return [
      new Date(t.date).toLocaleDateString('zh-CN'),
      t.type === 'income' ? '收入' : '支出',
      cat?.name || '未知',
      t.amount.toFixed(2),
      t.note,
    ]
  })

  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, `记账数据_${formatDate()}.csv`)
}

// ============ PDF 导出 ============
export async function exportPDF(transactions: Transaction[], categories: Category[], stats: Stats | null) {
  const doc = new jsPDF('p', 'mm', 'a4')
  const categoryMap = new Map(categories.map((c) => [String(c.id), c]))
  const pageWidth = 210
  let y = 20

  // 标题
  doc.setFontSize(20)
  doc.setTextColor(99, 102, 241)
  doc.text('消费总结报告', pageWidth / 2, y, { align: 'center' })
  y += 10
  doc.setFontSize(10)
  doc.setTextColor(150, 150, 150)
  doc.text(`生成日期: ${new Date().toLocaleDateString('zh-CN')}`, pageWidth / 2, y, { align: 'center' })
  y += 15

  if (stats) {
    // 收支概览
    doc.setFontSize(14)
    doc.setTextColor(50, 50, 50)
    doc.text('收支概览', 20, y)
    y += 8

    doc.setFontSize(11)
    doc.setTextColor(16, 185, 129)
    doc.text(`总收入: ¥${stats.totalIncome.toFixed(2)}`, 20, y)
    doc.setTextColor(244, 63, 94)
    doc.text(`总支出: ¥${stats.totalExpense.toFixed(2)}`, 90, y)
    doc.setTextColor(50, 50, 50)
    doc.text(`结余: ¥${stats.balance.toFixed(2)}`, 160, y)
    y += 12

    // 分类统计
    doc.setFontSize(14)
    doc.text('分类支出排行', 20, y)
    y += 8

    doc.setFontSize(10)
    for (const cat of stats.categoryStats.slice(0, 10)) {
      doc.setTextColor(80, 80, 80)
      doc.text(`${cat.categoryName}`, 25, y)
      doc.text(`¥${cat.amount.toFixed(2)}`, 80, y)
      doc.text(`${cat.percentage.toFixed(1)}%`, 120, y)
      doc.text(`${cat.count}笔`, 150, y)

      // 进度条
      doc.setFillColor(230, 230, 230)
      doc.rect(25, y + 2, 100, 2, 'F')
      doc.setFillColor(99, 102, 241)
      doc.rect(25, y + 2, cat.percentage, 2, 'F')
      y += 10

      if (y > 270) {
        doc.addPage()
        y = 20
      }
    }
    y += 5

    // 明细列表
    doc.setFontSize(14)
    doc.setTextColor(50, 50, 50)
    doc.text('交易明细 (最近50笔)', 20, y)
    y += 8

    doc.setFontSize(9)
    doc.setTextColor(100, 100, 100)
    doc.text('日期', 20, y)
    doc.text('分类', 55, y)
    doc.text('金额', 90, y)
    doc.text('类型', 120, y)
    doc.text('备注', 140, y)
    y += 5

    doc.setDrawColor(200, 200, 200)
    doc.line(20, y, 190, y)
    y += 3

    for (const t of transactions.slice(0, 50)) {
      const cat = categoryMap.get(t.categoryId)
      doc.setTextColor(80, 80, 80)
      doc.text(new Date(t.date).toLocaleDateString('zh-CN'), 20, y)
      doc.text(cat?.name || '未知', 55, y)
      if (t.type === 'expense') doc.setTextColor(244, 63, 94)
      else doc.setTextColor(16, 185, 129)
      doc.text(`¥${t.amount.toFixed(2)}`, 90, y)
      doc.setTextColor(80, 80, 80)
      doc.text(t.type === 'income' ? '收入' : '支出', 120, y)
      doc.text(t.note.substring(0, 15), 140, y)
      y += 6

      if (y > 280) {
        doc.addPage()
        y = 20
      }
    }
  }

  doc.save(`消费报告_${formatDate()}.pdf`)
}

// ============ PPT 导出 ============
export async function exportPPT(transactions: Transaction[], categories: Category[], stats: Stats | null) {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_16x9'

  const titleColor = '6366f1'
  const subtitleColor = '8b5cf6'

  // Slide 1: 封面
  const slide1 = pptx.addSlide()
  slide1.background = { fill: 'f0f2f5' }
  slide1.addText('消费总结报告', {
    x: 1, y: 1.5, w: 8, h: 1.5,
    fontSize: 36, fontFace: 'Microsoft YaHei',
    color: titleColor, align: 'center', bold: true,
  })
  slide1.addText(`${new Date().toLocaleDateString('zh-CN')}`, {
    x: 1, y: 3, w: 8, h: 0.5,
    fontSize: 14, color: '999999', align: 'center',
  })

  if (!stats) {
    pptx.writeFile({ fileName: `消费报告_${formatDate()}.pptx` })
    return
  }

  // Slide 2: 收支概览
  const slide2 = pptx.addSlide()
  slide2.background = { fill: 'ffffff' }
  slide2.addText('收支概览', {
    x: 0.5, y: 0.3, w: 9, h: 0.6,
    fontSize: 24, color: titleColor, bold: true,
  })

  const overviewData = [
    { label: '总收入', value: `¥${stats.totalIncome.toFixed(2)}`, color: '10b981' },
    { label: '总支出', value: `¥${stats.totalExpense.toFixed(2)}`, color: 'f43f5e' },
    { label: '结余', value: `¥${stats.balance.toFixed(2)}`, color: stats.balance >= 0 ? '10b981' : 'f43f5e' },
  ]

  overviewData.forEach((item, i) => {
    const xPos = 0.8 + i * 3
    slide2.addShape(pptx.ShapeType.roundRect, {
      x: xPos, y: 1.5, w: 2.5, h: 2,
      fill: { color: 'f8f9fa' }, rectRadius: 0.2,
      shadow: { type: 'outer', blur: 6, offset: 2, color: '00000020' },
    })
    slide2.addText(item.label, {
      x: xPos, y: 1.8, w: 2.5, h: 0.4,
      fontSize: 14, color: '666666', align: 'center',
    })
    slide2.addText(item.value, {
      x: xPos, y: 2.3, w: 2.5, h: 0.6,
      fontSize: 22, color: item.color, align: 'center', bold: true,
    })
  })

  // Slide 3: Top 5 消费分类
  const slide3 = pptx.addSlide()
  slide3.background = { fill: 'ffffff' }
  slide3.addText('消费排行 Top 5', {
    x: 0.5, y: 0.3, w: 9, h: 0.6,
    fontSize: 24, color: titleColor, bold: true,
  })

  const top5 = stats.categoryStats.slice(0, 5)
  const tableRows: PptxGenJS.TableRow[] = [
    [
      { text: '排名', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: '分类', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: '金额', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: '占比', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
      { text: '笔数', options: { bold: true, color: 'ffffff', fill: { color: titleColor } } },
    ],
    ...top5.map((cat, i) => [
      { text: `${i + 1}`, options: { align: 'center' as const } },
      { text: `${cat.categoryIcon} ${cat.categoryName}` },
      { text: `¥${cat.amount.toFixed(2)}`, options: { color: 'f43f5e' } },
      { text: `${cat.percentage.toFixed(1)}%` },
      { text: `${cat.count}` },
    ]),
  ]

  slide3.addTable(tableRows, {
    x: 0.8, y: 1.2, w: 8.4,
    fontSize: 13,
    border: { type: 'solid', pt: 0.5, color: 'e5e7eb' },
    rowH: 0.5,
    colW: [1, 2.5, 2, 1.5, 1.4],
  })

  // Slide 4: 总结
  const slide4 = pptx.addSlide()
  slide4.background = { fill: 'f0f2f5' }
  slide4.addText('总结', {
    x: 1, y: 0.5, w: 8, h: 0.8,
    fontSize: 28, color: titleColor, align: 'center', bold: true,
  })

  const topCategory = stats.categoryStats[0]
  const summaryLines = [
    `本期共记录 ${transactions.length} 笔交易`,
    `总收入 ¥${stats.totalIncome.toFixed(2)}，总支出 ¥${stats.totalExpense.toFixed(2)}`,
    `${stats.balance >= 0 ? '盈余' : '亏损'} ¥${Math.abs(stats.balance).toFixed(2)}`,
    topCategory ? `最大支出分类: ${topCategory.categoryName}（¥${topCategory.amount.toFixed(2)}）` : '',
  ].filter(Boolean)

  summaryLines.forEach((line, i) => {
    slide4.addText(line, {
      x: 1.5, y: 1.8 + i * 0.7, w: 7, h: 0.5,
      fontSize: 16, color: '555555', align: 'center',
    })
  })

  await pptx.writeFile({ fileName: `消费报告_${formatDate()}.pptx` })
}

// ============ Helper ============
function formatDate(): string {
  return new Date().toISOString().split('T')[0]
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
```

**Step 2: Commit**

```bash
git add src/utils
git commit -m "feat: implement CSV, PDF, and PPT export utilities"
```

---

## Task 8: 全功能测试 [QA测试工程师]

**Files:**
- Create: `src/__tests__/services/record.service.test.ts`
- Create: `src/__tests__/services/category.service.test.ts`
- Create: `src/__tests__/services/budget.service.test.ts`
- Create: `vitest.config.ts`

**Step 1: 安装测试依赖**

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom fake-indexeddb
```

**Step 2: 配置Vitest**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['fake-indexeddb/auto'],
    alias: {
      '@': '/src',
    },
  },
})
```

**Step 3: 记录服务测试**

Create `src/__tests__/services/record.service.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '@/db'
import { recordService } from '@/services/record.service'

beforeEach(async () => {
  await db.transactions.clear()
  await db.categories.clear()
})

describe('recordService', () => {
  it('should add a transaction', async () => {
    const id = await recordService.add({
      type: 'expense',
      amount: 25.5,
      categoryId: 'cat1',
      note: '午饭',
      date: Date.now(),
    })
    expect(id).toBeDefined()
    const record = await recordService.getById(id)
    expect(record?.amount).toBe(25.5)
    expect(record?.note).toBe('午饭')
  })

  it('should list transactions', async () => {
    await recordService.add({ type: 'expense', amount: 10, categoryId: 'cat1', note: 'a', date: Date.now() })
    await recordService.add({ type: 'income', amount: 100, categoryId: 'cat2', note: 'b', date: Date.now() })
    const all = await recordService.list()
    expect(all.length).toBe(2)
  })

  it('should filter by type', async () => {
    await recordService.add({ type: 'expense', amount: 10, categoryId: 'cat1', note: '', date: Date.now() })
    await recordService.add({ type: 'income', amount: 100, categoryId: 'cat2', note: '', date: Date.now() })
    const expenses = await recordService.list({ type: 'expense' })
    expect(expenses.length).toBe(1)
    expect(expenses[0].type).toBe('expense')
  })

  it('should delete a transaction', async () => {
    const id = await recordService.add({ type: 'expense', amount: 10, categoryId: 'cat1', note: '', date: Date.now() })
    await recordService.delete(id)
    const record = await recordService.getById(id)
    expect(record).toBeUndefined()
  })

  it('should update a transaction', async () => {
    const id = await recordService.add({ type: 'expense', amount: 10, categoryId: 'cat1', note: '', date: Date.now() })
    await recordService.update(id, { amount: 20, note: 'updated' })
    const record = await recordService.getById(id)
    expect(record?.amount).toBe(20)
    expect(record?.note).toBe('updated')
  })

  it('should compute stats correctly', async () => {
    const now = Date.now()
    await recordService.add({ type: 'expense', amount: 50, categoryId: 'cat1', note: '', date: now })
    await recordService.add({ type: 'expense', amount: 30, categoryId: 'cat1', note: '', date: now })
    await recordService.add({ type: 'income', amount: 200, categoryId: 'cat2', note: '', date: now })

    const stats = await recordService.getStats({ start: now - 86400000, end: now + 86400000 })
    expect(stats.totalIncome).toBe(200)
    expect(stats.totalExpense).toBe(80)
    expect(stats.balance).toBe(120)
    expect(stats.categoryStats.length).toBeGreaterThan(0)
  })
})
```

**Step 4: 分类服务测试**

Create `src/__tests__/services/category.service.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '@/db'
import { categoryService } from '@/services/category.service'

beforeEach(async () => {
  await db.categories.clear()
})

describe('categoryService', () => {
  it('should add and list categories', async () => {
    await categoryService.add({ name: '餐饮', icon: '🍜', type: 'expense', isDefault: false, color: '#f00' })
    await categoryService.add({ name: '工资', icon: '💰', type: 'income', isDefault: false, color: '#0f0' })
    const all = await categoryService.list()
    expect(all.length).toBe(2)
  })

  it('should filter by type', async () => {
    await categoryService.add({ name: '餐饮', icon: '🍜', type: 'expense', isDefault: false, color: '#f00' })
    await categoryService.add({ name: '工资', icon: '💰', type: 'income', isDefault: false, color: '#0f0' })
    const expenses = await categoryService.list('expense')
    expect(expenses.length).toBe(1)
    expect(expenses[0].name).toBe('餐饮')
  })

  it('should delete a category', async () => {
    const id = await categoryService.add({ name: '测试', icon: '🧪', type: 'expense', isDefault: false, color: '#000' })
    await categoryService.delete(id)
    const all = await categoryService.list()
    expect(all.length).toBe(0)
  })
})
```

**Step 5: 预算服务测试**

Create `src/__tests__/services/budget.service.test.ts`:
```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '@/db'
import { budgetService } from '@/services/budget.service'

beforeEach(async () => {
  await db.budgets.clear()
})

describe('budgetService', () => {
  it('should set and get a budget', async () => {
    await budgetService.set({ month: '2026-03', amount: 5000 })
    const budget = await budgetService.get('2026-03')
    expect(budget?.amount).toBe(5000)
  })

  it('should update existing budget', async () => {
    await budgetService.set({ month: '2026-03', amount: 5000 })
    await budgetService.set({ month: '2026-03', amount: 8000 })
    const budget = await budgetService.get('2026-03')
    expect(budget?.amount).toBe(8000)
  })

  it('should return undefined for non-existent month', async () => {
    const budget = await budgetService.get('2099-01')
    expect(budget).toBeUndefined()
  })
})
```

**Step 6: 运行测试**

```bash
npx vitest run
```

Expected: 所有测试通过。

**Step 7: Commit**

```bash
git add vitest.config.ts src/__tests__
git commit -m "test: add unit tests for record, category, and budget services"
```

---

## 执行顺序

```
Task 1 (Leader)
    ↓
Task 2 (后端) ←→ Task 4 (UI) [可并行]
    ↓                ↓
Task 3 (后端)    Task 5 (UI)
    ↓                ↓
    └──── 合并 ──────┘
            ↓
      Task 6 (UI)
            ↓
      Task 7 (后端)
            ↓
      Task 8 (QA)
```
