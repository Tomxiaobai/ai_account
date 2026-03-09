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
