import { db } from '@/db'
import type { Transaction, Filter, Stats, DateRange, CategoryStat, DailyStat } from '@/types'

export const recordService = {
  async add(record: Omit<Transaction, 'id' | 'createdAt'>): Promise<string> {
    const id = await db.transactions.add({
      ...record,
      createdAt: Date.now(),
    } as Transaction)
    return String(id)
  },

  async list(filter?: Filter): Promise<Transaction[]> {
    let results = await db.transactions.orderBy('date').reverse().toArray()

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
    return db.transactions.get(Number(id) as any)
  },

  async update(id: string, data: Partial<Transaction>): Promise<void> {
    await db.transactions.update(Number(id) as any, data)
  },

  async delete(id: string): Promise<void> {
    await db.transactions.delete(Number(id) as any)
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
          categoryIcon: cat?.icon || '?',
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
