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
