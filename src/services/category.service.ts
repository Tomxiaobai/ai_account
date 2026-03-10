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
    const id = await db.categories.add(category as Category)
    return String(id)
  },

  async update(id: string, data: Partial<Category>): Promise<void> {
    await db.categories.update(Number(id) as any, data)
  },

  async delete(id: string): Promise<void> {
    await db.categories.delete(Number(id) as any)
  },
}
