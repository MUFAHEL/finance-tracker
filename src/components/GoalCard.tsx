import type { GoalType } from '../types'
import { formatCurrency } from '../lib/utils'

interface GoalCardProps {
  type: GoalType
  targetAmount: number
  currentAmount: number
  onSave: (target: number, current: number) => void
}

const GOAL_CONFIG: Record<
  GoalType,
  { title: string; description: string; color: string }
> = {
  debt: {
    title: 'Закрытие долга',
    description: 'Погашение задолженности',
    color: 'bg-expense',
  },
  savings: {
    title: 'Накопления',
    description: 'Финансовая подушка',
    color: 'bg-income',
  },
}

export default function GoalCard({
  type,
  targetAmount,
  currentAmount,
  onSave,
}: GoalCardProps) {
  const config = GOAL_CONFIG[type]
  const percentage =
    targetAmount > 0 ? Math.min((currentAmount / targetAmount) * 100, 100) : 0

  const handleSave = () => {
    const targetInput = document.getElementById(`target-${type}`) as HTMLInputElement
    const currentInput = document.getElementById(`current-${type}`) as HTMLInputElement
    const target = parseFloat(targetInput.value)
    const current = parseFloat(currentInput.value)
    if (!isNaN(target) && target > 0 && !isNaN(current) && current >= 0) {
      onSave(target, current)
    }
  }

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl ${config.color}/10 flex items-center justify-center`}>
          <div className={`w-3 h-3 rounded-full ${config.color}`} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{config.title}</h3>
          <p className="text-xs text-gray-500">{config.description}</p>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>{formatCurrency(currentAmount)}</span>
          <span>{formatCurrency(targetAmount)}</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${config.color}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1 text-center">{percentage.toFixed(0)}%</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label htmlFor={`target-${type}`} className="text-xs text-gray-500">
            Цель
          </label>
          <input
            id={`target-${type}`}
            type="number"
            min="1"
            step="100"
            defaultValue={targetAmount || ''}
            placeholder="100 000"
            className="w-full mt-0.5 px-2 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-income/30"
          />
        </div>
        <div>
          <label htmlFor={`current-${type}`} className="text-xs text-gray-500">
            Текущее
          </label>
          <input
            id={`current-${type}`}
            type="number"
            min="0"
            step="100"
            defaultValue={currentAmount || ''}
            placeholder="0"
            className="w-full mt-0.5 px-2 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-income/30"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full py-2 rounded-xl bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors"
      >
        Сохранить
      </button>
    </div>
  )
}
