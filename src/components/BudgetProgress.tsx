import type { ExpenseCategory } from '../types'
import { formatCurrency } from '../lib/utils'

interface BudgetProgressProps {
  category: ExpenseCategory
  spent: number
  limit: number
  onSetLimit: (limit: number) => void
}

export default function BudgetProgress({
  category,
  spent,
  limit,
  onSetLimit,
}: BudgetProgressProps) {
  const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const isOver = limit > 0 && spent > limit

  const barColor = isOver
    ? 'bg-expense'
    : percentage > 80
      ? 'bg-yellow-500'
      : 'bg-income'

  return (
    <div className="bg-white rounded-xl p-4 border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-900">{category}</span>
        <span className="text-xs text-gray-500">
          {formatCurrency(spent)}
          {limit > 0 && ` / ${formatCurrency(limit)}`}
        </span>
      </div>

      <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs text-gray-500 shrink-0">Лимит:</label>
        <input
          type="number"
          min="0"
          step="100"
          defaultValue={limit || ''}
          placeholder="0"
          onBlur={(e) => {
            const val = parseFloat(e.target.value)
            if (!isNaN(val) && val >= 0) onSetLimit(val)
          }}
          className="flex-1 px-2 py-1 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-income/30 focus:border-income"
        />
      </div>
    </div>
  )
}
