import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import type { ReactNode } from 'react'

interface SwipeableItemProps {
  children: ReactNode
  onEdit?: () => void
  onDelete?: () => void
}

export default function SwipeableItem({ children, onEdit, onDelete }: SwipeableItemProps) {
  const x = useMotionValue(0)
  const actionOpacity = useTransform(x, [-120, -60], [1, 0])

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x < -100) {
      x.set(-140)
    } else {
      x.set(0)
    }
  }

  return (
    <div className="relative overflow-hidden rounded-xl mb-2">
      <motion.div style={{ opacity: actionOpacity }} className="absolute right-0 top-0 bottom-0 flex items-center gap-1 pr-2">
        {onEdit && (
          <button onClick={onEdit} className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm">
            编辑
          </button>
        )}
        {onDelete && (
          <button onClick={onDelete} className="bg-rose-500 text-white px-4 py-2 rounded-lg text-sm">
            删除
          </button>
        )}
      </motion.div>
      <motion.div
        style={{ x }}
        drag="x"
        dragConstraints={{ left: -140, right: 0 }}
        onDragEnd={handleDragEnd}
        className="relative bg-white/60 backdrop-blur-xl rounded-xl"
      >
        {children}
      </motion.div>
    </div>
  )
}
