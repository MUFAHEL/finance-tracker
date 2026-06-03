import { useMemo, useState } from 'react'
import TransactionList from '../components/TransactionList'
import TransactionForm from '../components/TransactionForm'
import { useTransactions } from '../hooks/useData'
import { getCurrentMonthKey, filterTransactionsByMonth } from '../lib/utils'
import type { TransactionType, TransactionFormData } from '../types'

export default function TransactionsPage() {
  const { transactions, loading, addTransaction, deleteTransaction } = useTransactions()
  const [showForm, setShowForm] = useState(false)
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all')
  const [monthFilter, setMonthFilter] = useState(getCurrentMonthKey())

  const filtered = useMemo(() => {
    let result = filterTransactionsByMonth(transactions, monthFilter)
    if (typeFilter !== 'all') {
      result = result.filter((t) => t.type === typeFilter)
    }
    return result
  }, [transactions, monthFilter, typeFilter])

  const handleAdd = async (data: TransactionFormData) => {
    return addTransaction({
      type: data.type,
      amount: data.amount,
      category: data.category,
      date: data.date,
      description: data.description || null,
    })
  }

  const monthOptions = useMemo(() => {
    const months = new Set<string>()
    transactions.forEach((t) => months.add(t.date.slice(0, 7)))
    months.add(getCurrentMonthKey())
    return Array.from(months).sort().reverse()
  }, [transactions])

  if (loading) {
    return <div className="text-center py-12 text-gray-400 text-sm">Загрузка...</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Операции</h2>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 rounded-xl bg-income text-white text-sm font-medium hover:bg-income/90 transition-colors"
        >
          + Добавить
        </button>
      </div>

      <div className="flex gap-2">
        {(['all', 'income', 'expense'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setTypeFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              typeFilter === f
                ? f === 'income'
                  ? 'bg-income text-white'
                  : f === 'expense'
                    ? 'bg-expense text-white'
                    : 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {f === 'all' ? 'Все' : f === 'income' ? 'Доход' : 'Расход'}
          </button>
        ))}
      </div>

      <select
        value={monthFilter}
        onChange={(e) => setMonthFilter(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-income/30"
      >
        {monthOptions.map((m) => (
          <option key={m} value={m}>
            {new Date(m + '-01').toLocaleDateString('ru-RU', {
              month: 'long',
              year: 'numeric',
            })}
          </option>
        ))}
      </select>

      <TransactionList
        transactions={filtered}
        onDelete={(id) => deleteTransaction(id)}
      />

      {showForm && (
        <TransactionForm onSubmit={handleAdd} onClose={() => setShowForm(false)} />
      )}
    </div>
  )
}
