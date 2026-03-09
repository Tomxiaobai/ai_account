import { useState, useEffect } from 'react'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import Button from '@/components/Button'
import Modal from '@/components/Modal'
import { useCategoryStore } from '@/stores/useCategoryStore'
import { useBudgetStore } from '@/stores/useBudgetStore'
import { useTransactionStore } from '@/stores/useTransactionStore'
import { exportCSV, exportPDF, exportPPT } from '@/utils/export'

export default function Settings() {
  const { categories, fetchCategories, addCategory, deleteCategory } = useCategoryStore()
  const { currentBudget, fetchBudget, setBudget } = useBudgetStore()
  const { transactions, stats, fetchStats } = useTransactionStore()

  const [showAddCategory, setShowAddCategory] = useState(false)
  const [showBudgetModal, setShowBudgetModal] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [newCatIcon, setNewCatIcon] = useState('')
  const [newCatType, setNewCatType] = useState<'expense' | 'income'>('expense')
  const [budgetAmount, setBudgetAmount] = useState('')

  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`

  useEffect(() => {
    fetchCategories()
    fetchBudget(currentMonth)
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).getTime()
    fetchStats({ start, end })
  }, [])

  const handleAddCategory = async () => {
    if (!newCatName || !newCatIcon) return
    await addCategory({
      name: newCatName,
      icon: newCatIcon,
      type: newCatType,
      isDefault: false,
      color: '#6366f1',
    })
    setNewCatName('')
    setNewCatIcon('')
    setShowAddCategory(false)
  }

  const handleSetBudget = async () => {
    const amount = parseFloat(budgetAmount)
    if (isNaN(amount) || amount <= 0) return
    await setBudget({ month: currentMonth, amount })
    setShowBudgetModal(false)
  }

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">设置</h1>

        <GlassCard>
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium text-gray-800">月度预算</p>
              <p className="text-sm text-gray-400">
                {currentBudget ? `¥${currentBudget.amount.toFixed(2)}` : '未设置'}
              </p>
            </div>
            <Button size="sm" onClick={() => {
              setBudgetAmount(currentBudget?.amount?.toString() || '')
              setShowBudgetModal(true)
            }}>
              设置
            </Button>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex justify-between items-center mb-3">
            <p className="font-medium text-gray-800">分类管理</p>
            <Button size="sm" onClick={() => setShowAddCategory(true)}>
              添加
            </Button>
          </div>
          <div className="space-y-1">
            {(['expense', 'income'] as const).map((type) => (
              <div key={type}>
                <p className="text-xs text-gray-400 mt-2 mb-1">{type === 'expense' ? '支出分类' : '收入分类'}</p>
                <div className="flex flex-wrap gap-2">
                  {categories
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <span key={c.id} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/50 text-sm">
                        {c.icon} {c.name}
                        {!c.isDefault && (
                          <button onClick={() => deleteCategory(String(c.id))} className="ml-1 text-gray-400 hover:text-rose-500">
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <p className="font-medium text-gray-800 mb-3">数据导出</p>
          <div className="space-y-2">
            <Button fullWidth variant="secondary" onClick={() => exportCSV(transactions, categories)}>
              导出 CSV 数据
            </Button>
            <Button fullWidth variant="secondary" onClick={() => exportPDF(transactions, categories, stats)}>
              导出 PDF 报告
            </Button>
            <Button fullWidth variant="secondary" onClick={() => exportPPT(transactions, categories, stats)}>
              导出 PPT 报告
            </Button>
          </div>
        </GlassCard>

        <Modal isOpen={showAddCategory} onClose={() => setShowAddCategory(false)} title="添加分类">
          <div className="space-y-3">
            <div className="flex gap-2">
              {(['expense', 'income'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setNewCatType(t)}
                  className={`flex-1 py-2 rounded-lg text-sm ${
                    newCatType === t ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {t === 'expense' ? '支出' : '收入'}
                </button>
              ))}
            </div>
            <input type="text" value={newCatIcon} onChange={(e) => setNewCatIcon(e.target.value)} placeholder="图标 (emoji)" className="w-full p-2 rounded-lg bg-gray-50 outline-none" />
            <input type="text" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="分类名称" className="w-full p-2 rounded-lg bg-gray-50 outline-none" />
            <Button fullWidth onClick={handleAddCategory}>确认添加</Button>
          </div>
        </Modal>

        <Modal isOpen={showBudgetModal} onClose={() => setShowBudgetModal(false)} title="设置月度预算">
          <div className="space-y-3">
            <input type="number" value={budgetAmount} onChange={(e) => setBudgetAmount(e.target.value)} placeholder="输入预算金额" className="w-full p-3 rounded-lg bg-gray-50 outline-none text-lg" />
            <Button fullWidth onClick={handleSetBudget}>确认设置</Button>
          </div>
        </Modal>
      </div>
    </PageTransition>
  )
}
