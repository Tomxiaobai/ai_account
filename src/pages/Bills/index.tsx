import { useEffect, useMemo, useState } from 'react'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import SwipeableItem from '@/components/SwipeableItem'
import EmptyState from '@/components/EmptyState'
import { useTransactionStore } from '@/stores/useTransactionStore'
import { useCategoryStore } from '@/stores/useCategoryStore'

export default function Bills() {
  const { transactions, fetchTransactions, deleteTransaction } = useTransactionStore()
  const { categories, fetchCategories } = useCategoryStore()
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')

  useEffect(() => {
    fetchTransactions()
    fetchCategories()
  }, [])

  const categoryMap = useMemo(() => new Map(categories.map((c) => [String(c.id), c])), [categories])

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filterType !== 'all' && t.type !== filterType) return false
      if (search && !t.note.includes(search)) {
        const cat = categoryMap.get(t.categoryId)
        if (!cat?.name.includes(search)) return false
      }
      return true
    })
  }, [transactions, filterType, search, categoryMap])

  const grouped = useMemo(() => {
    const groups = new Map<string, typeof filtered>()
    for (const t of filtered) {
      const dateKey = new Date(t.date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
      const existing = groups.get(dateKey) || []
      existing.push(t)
      groups.set(dateKey, existing)
    }
    return Array.from(groups.entries())
  }, [filtered])

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">账单</h1>

        <GlassCard className="p-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索账单..."
            className="w-full bg-transparent outline-none text-gray-700 placeholder-gray-400 mb-3"
          />
          <div className="flex gap-2">
            {(['all', 'expense', 'income'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1 rounded-lg text-sm transition-all ${
                  filterType === t ? 'bg-indigo-500 text-white' : 'bg-white/50 text-gray-500'
                }`}
              >
                {t === 'all' ? '全部' : t === 'expense' ? '支出' : '收入'}
              </button>
            ))}
          </div>
        </GlassCard>

        {grouped.length === 0 ? (
          <EmptyState icon="📋" title="暂无账单" description="点击底部记账按钮开始记录" />
        ) : (
          grouped.map(([date, items]) => (
            <div key={date}>
              <p className="text-sm text-gray-400 mb-2 px-1">{date}</p>
              {items.map((t) => {
                const cat = categoryMap.get(t.categoryId)
                return (
                  <SwipeableItem key={t.id} onDelete={() => deleteTransaction(String(t.id))}>
                    <div className="flex items-center justify-between p-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{cat?.icon || '❓'}</span>
                        <div>
                          <p className="font-medium text-gray-800">{cat?.name || '未知'}</p>
                          {t.note && <p className="text-xs text-gray-400">{t.note}</p>}
                        </div>
                      </div>
                      <p className={`font-semibold tabular-nums ${t.type === 'expense' ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {t.type === 'expense' ? '-' : '+'}¥{t.amount.toFixed(2)}
                      </p>
                    </div>
                  </SwipeableItem>
                )
              })}
            </div>
          ))
        )}
      </div>
    </PageTransition>
  )
}
