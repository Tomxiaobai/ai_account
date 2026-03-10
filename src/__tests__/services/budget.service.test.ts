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
