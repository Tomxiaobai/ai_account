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
