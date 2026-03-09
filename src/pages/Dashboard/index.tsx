import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import AmountDisplay from '@/components/AmountDisplay'
import { useTransactionStore } from '@/stores/useTransactionStore'
import { useBudgetStore } from '@/stores/useBudgetStore'

export default function Dashboard() {
  const navigate = useNavigate()
  const { stats, fetchStats, transactions, fetchTransactions } = useTransactionStore()
  const { currentBudget, fetchBudget } = useBudgetStore()

  const currentMonth = useMemo(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  }, [])

  useEffect(() => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime()
    fetchStats({ start, end })
    fetchTransactions()
    fetchBudget(currentMonth)
  }, [])

  const todayTransactions = useMemo(() => {
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    return transactions.filter((t) => t.date >= todayStart.getTime())
  }, [transactions])

  const todayExpense = todayTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const todayIncome = todayTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)

  const budgetUsed = stats ? stats.totalExpense : 0
  const budgetTotal = currentBudget?.amount || 0
  const budgetPercent = budgetTotal > 0 ? Math.min((budgetUsed / budgetTotal) * 100, 100) : 0

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">记账助手</h1>

        <GlassCard className="bg-gradient-to-r from-indigo-500/80 to-purple-500/80 text-white">
          <p className="text-sm opacity-80">{currentMonth} 月度概览</p>
          <div className="mt-3 grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs opacity-70">收入</p>
              <p className="text-xl font-bold tabular-nums">¥{stats?.totalIncome.toFixed(2) || '0.00'}</p>
            </div>
            <div>
              <p className="text-xs opacity-70">支出</p>
              <p className="text-xl font-bold tabular-nums">¥{stats?.totalExpense.toFixed(2) || '0.00'}</p>
            </div>
            <div>
              <p className="text-xs opacity-70">结余</p>
              <p className="text-xl font-bold tabular-nums">¥{stats?.balance.toFixed(2) || '0.00'}</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard hoverable>
          <p className="text-sm text-gray-500 mb-2">今日收支</p>
          <div className="flex justify-between">
            <div>
              <span className="text-xs text-gray-400">支出</span>
              <AmountDisplay amount={todayExpense} type="expense" className="ml-2 text-lg" />
            </div>
            <div>
              <span className="text-xs text-gray-400">收入</span>
              <AmountDisplay amount={todayIncome} type="income" className="ml-2 text-lg" />
            </div>
          </div>
        </GlassCard>

        {budgetTotal > 0 && (
          <GlassCard>
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-gray-500">月度预算</p>
              <p className="text-sm text-gray-400">{budgetPercent.toFixed(0)}%</p>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetPercent > 80 ? 'bg-rose-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs text-gray-400">
              <span>已用 ¥{budgetUsed.toFixed(2)}</span>
              <span>总额 ¥{budgetTotal.toFixed(2)}</span>
            </div>
          </GlassCard>
        )}

        <button
          onClick={() => navigate('/add')}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-lg font-semibold shadow-lg shadow-indigo-500/25 active:scale-95 transition-transform"
        >
          + 记一笔
        </button>
      </div>
    </PageTransition>
  )
}
