import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'

interface AmountDisplayProps {
  amount: number
  prefix?: string
  className?: string
  type?: 'income' | 'expense' | 'neutral'
}

const typeColors = {
  income: 'text-emerald-500',
  expense: 'text-rose-500',
  neutral: 'text-gray-800',
}

export default function AmountDisplay({ amount, prefix = '¥', className = '', type = 'neutral' }: AmountDisplayProps) {
  const spring = useSpring(0, { stiffness: 100, damping: 20 })
  const display = useTransform(spring, (v) => v.toFixed(2))

  useEffect(() => {
    spring.set(amount)
  }, [amount, spring])

  return (
    <span className={`font-semibold tabular-nums ${typeColors[type]} ${className}`}>
      {prefix}
      <motion.span>{display}</motion.span>
    </span>
  )
}
