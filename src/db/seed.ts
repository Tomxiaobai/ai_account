import { db } from './index'
import type { Category } from '@/types'

const defaultCategories: Omit<Category, 'id'>[] = [
  { name: '餐饮', icon: '🍜', type: 'expense', isDefault: true, color: '#f43f5e' },
  { name: '交通', icon: '🚗', type: 'expense', isDefault: true, color: '#f97316' },
  { name: '购物', icon: '🛍️', type: 'expense', isDefault: true, color: '#a855f7' },
  { name: '娱乐', icon: '🎮', type: 'expense', isDefault: true, color: '#6366f1' },
  { name: '住房', icon: '🏠', type: 'expense', isDefault: true, color: '#0ea5e9' },
  { name: '医疗', icon: '💊', type: 'expense', isDefault: true, color: '#14b8a6' },
  { name: '教育', icon: '📚', type: 'expense', isDefault: true, color: '#8b5cf6' },
  { name: '通讯', icon: '📱', type: 'expense', isDefault: true, color: '#64748b' },
  { name: '其他支出', icon: '📦', type: 'expense', isDefault: true, color: '#78716c' },
  { name: '工资', icon: '💰', type: 'income', isDefault: true, color: '#10b981' },
  { name: '奖金', icon: '🎁', type: 'income', isDefault: true, color: '#22c55e' },
  { name: '理财', icon: '📈', type: 'income', isDefault: true, color: '#06b6d4' },
  { name: '兼职', icon: '💼', type: 'income', isDefault: true, color: '#84cc16' },
  { name: '其他收入', icon: '💵', type: 'income', isDefault: true, color: '#a3e635' },
]

export async function seedDatabase() {
  const count = await db.categories.count()
  if (count === 0) {
    await db.categories.bulkAdd(defaultCategories)
  }
}
