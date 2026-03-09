import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import GlassCard from '@/components/GlassCard'
import Button from '@/components/Button'
import { useTransactionStore } from '@/stores/useTransactionStore'
import { useCategoryStore } from '@/stores/useCategoryStore'
import type { Category } from '@/types'

export default function AddRecord() {
  const navigate = useNavigate()
  const { addTransaction } = useTransactionStore()
  const { categories, fetchCategories } = useCategoryStore()

  const [type, setType] = useState<'expense' | 'income'>('expense')
  const [amount, setAmount] = useState('0')
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [note, setNote] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    fetchCategories()
  }, [])

  const filteredCategories = categories.filter((c) => c.type === type)

  useEffect(() => {
    setSelectedCategory(null)
  }, [type])

  const handleKeypad = (key: string) => {
    if (key === 'backspace') {
      setAmount((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)))
    } else if (key === '.') {
      if (!amount.includes('.')) setAmount((prev) => prev + '.')
    } else {
      setAmount((prev) => (prev === '0' ? key : prev + key))
    }
  }

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount)
    if (numAmount <= 0 || !selectedCategory) return

    await addTransaction({
      type,
      amount: numAmount,
      categoryId: String(selectedCategory.id),
      note,
      date: new Date(date).getTime(),
    })
    navigate('/')
  }

  const keypadKeys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', 'backspace']

  return (
    <PageTransition>
      <div className="p-4 space-y-4">
        <div className="flex gap-2 bg-white/40 backdrop-blur-xl rounded-xl p-1">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                type === t
                  ? t === 'expense'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'bg-emerald-500 text-white shadow-md'
                  : 'text-gray-500'
              }`}
            >
              {t === 'expense' ? '支出' : '收入'}
            </button>
          ))}
        </div>

        <GlassCard className="text-center">
          <p className="text-sm text-gray-400">金额</p>
          <p className={`text-4xl font-bold tabular-nums mt-1 ${type === 'expense' ? 'text-rose-500' : 'text-emerald-500'}`}>
            ¥{amount}
          </p>
        </GlassCard>

        <GlassCard>
          <p className="text-sm text-gray-500 mb-3">选择分类</p>
          <div className="grid grid-cols-5 gap-3">
            <AnimatePresence mode="popLayout">
              {filteredCategories.map((cat) => (
                <motion.button
                  key={cat.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                    selectedCategory?.id === cat.id ? 'bg-indigo-100 ring-2 ring-indigo-500' : 'hover:bg-white/50'
                  }`}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-xs text-gray-600 truncate w-full text-center">{cat.name}</span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </GlassCard>

        <GlassCard>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="添加备注..."
            className="w-full bg-transparent outline-none text-gray-700 placeholder-gray-400 mb-3"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-transparent outline-none text-gray-500 text-sm"
          />
        </GlassCard>

        <GlassCard className="p-2">
          <div className="grid grid-cols-3 gap-2">
            {keypadKeys.map((key) => (
              <button
                key={key}
                onClick={() => handleKeypad(key)}
                className="py-3 rounded-xl text-lg font-medium bg-white/50 hover:bg-white/80 active:scale-95 transition-all"
              >
                {key === 'backspace' ? '\u232B' : key}
              </button>
            ))}
          </div>
          <Button fullWidth onClick={handleSubmit} className="mt-2" disabled={parseFloat(amount) <= 0 || !selectedCategory}>
            确认记账
          </Button>
        </GlassCard>
      </div>
    </PageTransition>
  )
}
