import { formatCurrency } from '../lib/utils'

interface MetricCardProps {
  label: string
  amount: number
  variant: 'income' | 'expense' | 'balance'
}

export default function MetricCard({ label, amount, variant }: MetricCardProps) {
  const colorClass =
    variant === 'income'
      ? 'text-income'
      : variant === 'expense'
        ? 'text-expense'
        : amount >= 0
          ? 'text-income'
          : 'text-expense'

  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-bold ${colorClass}`}>{formatCurrency(amount)}</p>
    </div>
  )
}
