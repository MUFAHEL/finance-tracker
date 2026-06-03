import type { Transaction } from '../types'
import { formatCurrency } from '../lib/utils'

interface TransactionListProps {
  transactions: Transaction[]
  onDelete: (id: string) => void
}

export default function TransactionList({ transactions, onDelete }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        Нет операций за выбранный период
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx) => (
        <div
          key={tx.id}
          className="bg-white rounded-xl p-3 border border-gray-100 flex items-center gap-3"
        >
          <div
            className={`w-1 h-10 rounded-full shrink-0 ${
              tx.type === 'income' ? 'bg-income' : 'bg-expense'
            }`}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900 truncate">{tx.category}</p>
              <p
                className={`text-sm font-semibold shrink-0 ml-2 ${
                  tx.type === 'income' ? 'text-income' : 'text-expense'
                }`}
              >
                {tx.type === 'income' ? '+' : '−'}
                {formatCurrency(Number(tx.amount))}
              </p>
            </div>
            <div className="flex items-center justify-between mt-0.5">
              <p className="text-xs text-gray-400 truncate">
                {tx.description || '—'}
              </p>
              <p className="text-xs text-gray-400 shrink-0 ml-2">
                {new Date(tx.date).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'short',
                })}
              </p>
            </div>
          </div>
          <button
            onClick={() => onDelete(tx.id)}
            className="text-gray-300 hover:text-expense transition-colors shrink-0 p-1"
            aria-label="Удалить"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  )
}
