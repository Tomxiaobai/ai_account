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
