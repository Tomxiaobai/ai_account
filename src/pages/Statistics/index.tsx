import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import EmptyState from '@/components/EmptyState'
import { useTransactionStore } from '@/stores/useTransactionStore'

export default function Statistics() {
  const { stats, fetchStats } = useTransactionStore()
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })

  useEffect(() => {
    const [year, month] = viewMonth.split('-').map(Number)
    const start = new Date(year, month - 1, 1).getTime()
    const end = new Date(year, month, 0, 23, 59, 59).getTime()
    fetchStats({ start, end })
  }, [viewMonth])

  const handlePrevMonth = () => {
    const [year, month] = viewMonth.split('-').map(Number)
    const prev = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`
    setViewMonth(prev)
  }

  const handleNextMonth = () => {
    const [year, month] = viewMonth.split('-').map(Number)
    const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, '0')}`
    setViewMonth(next)
  }

  if (!stats) return null

  const pieData = stats.categoryStats.filter((c) => c.amount > 0)
  const top5 = stats.categoryStats.slice(0, 5)

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">统计</h1>

        <GlassCard>
          <div className="flex items-center justify-between">
            <button onClick={handlePrevMonth} className="p-2 text-gray-500 hover:text-indigo-500 text-lg">
              ←
            </button>
            <span className="font-semibold text-gray-700">{viewMonth}</span>
            <button onClick={handleNextMonth} className="p-2 text-gray-500 hover:text-indigo-500 text-lg">
              →
            </button>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-gray-400">收入</p>
              <p className="text-lg font-bold text-emerald-500">¥{stats.totalIncome.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">支出</p>
              <p className="text-lg font-bold text-rose-500">¥{stats.totalExpense.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">结余</p>
              <p className={`text-lg font-bold ${stats.balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                ¥{stats.balance.toFixed(2)}
              </p>
            </div>
          </div>
        </GlassCard>

        {pieData.length > 0 ? (
          <GlassCard>
            <p className="text-sm text-gray-500 mb-2">支出分类占比</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="amount"
                  nameKey="categoryName"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={3}
                  label={(props: any) => `${props.categoryName} ${props.percentage.toFixed(0)}%`}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.categoryColor} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => `¥${Number(value).toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </GlassCard>
        ) : (
          <GlassCard>
            <EmptyState icon="📊" title="暂无支出数据" />
          </GlassCard>
        )}

        {stats.dailyStats.length > 0 && (
          <GlassCard>
            <p className="text-sm text-gray-500 mb-2">每日消费趋势</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={stats.dailyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.split('-')[2]} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value: any) => `¥${Number(value).toFixed(2)}`} />
                <Line type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={2} dot={false} name="支出" />
                <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} dot={false} name="收入" />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>
        )}

        {top5.length > 0 && (
          <GlassCard>
            <p className="text-sm text-gray-500 mb-3">消费排行 Top 5</p>
            <div className="space-y-3">
              {top5.map((cat, i) => (
                <div key={cat.categoryId} className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-400 w-4">{i + 1}</span>
                  <span className="text-xl">{cat.categoryIcon}</span>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">{cat.categoryName}</span>
                      <span className="text-sm font-semibold text-rose-500">¥{cat.amount.toFixed(2)}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${cat.percentage}%`, backgroundColor: cat.categoryColor }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        )}
      </div>
    </PageTransition>
  )
}
