export interface Transaction {
  id?: string
  type: 'income' | 'expense'
  amount: number
  categoryId: string
  note: string
  date: number
  createdAt: number
}

export interface Category {
  id?: string
  name: string
  icon: string
  type: 'income' | 'expense'
  isDefault: boolean
  color: string
}

export interface Budget {
  id?: string
  month: string
  amount: number
  categoryId?: string
}

export interface DateRange {
  start: number
  end: number
}

export interface Filter {
  type?: 'income' | 'expense'
  categoryId?: string
  dateRange?: DateRange
  keyword?: string
}

export interface Stats {
  totalIncome: number
  totalExpense: number
  balance: number
  categoryStats: CategoryStat[]
  dailyStats: DailyStat[]
}

export interface CategoryStat {
  categoryId: string
  categoryName: string
  categoryIcon: string
  categoryColor: string
  amount: number
  percentage: number
  count: number
}

export interface DailyStat {
  date: string
  income: number
  expense: number
}
