import { create } from 'zustand'
import type { Category } from '@/types'
import { categoryService } from '@/services/category.service'

interface CategoryState {
  categories: Category[]
  loading: boolean
  fetchCategories: (type?: 'income' | 'expense') => Promise<void>
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>
  updateCategory: (id: string, data: Partial<Category>) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
}

export const useCategoryStore = create<CategoryState>((set) => ({
  categories: [],
  loading: false,

  fetchCategories: async (type) => {
    set({ loading: true })
    const categories = await categoryService.list(type)
    set({ categories, loading: false })
  },

  addCategory: async (category) => {
    await categoryService.add(category)
    const categories = await categoryService.list()
    set({ categories })
  },

  updateCategory: async (id, data) => {
    await categoryService.update(id, data)
    const categories = await categoryService.list()
    set({ categories })
  },

  deleteCategory: async (id) => {
    await categoryService.delete(id)
    const categories = await categoryService.list()
    set({ categories })
  },
}))
