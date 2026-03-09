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
      await db.budgets.add(budget as Budget)
    }
  },

  async delete(id: string): Promise<void> {
    await db.budgets.delete(id)
  },

  async listByMonth(month: string): Promise<Budget[]> {
    return db.budgets.where('month').equals(month).toArray()
  },
}
