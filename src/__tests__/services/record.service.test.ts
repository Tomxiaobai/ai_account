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
