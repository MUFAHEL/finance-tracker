import { useMemo } from 'react'
import BudgetProgress from '../components/BudgetProgress'
import { useTransactions, useBudgets } from '../hooks/useData'
import { EXPENSE_CATEGORIES, type ExpenseCategory } from '../types'
import {
  getCurrentMonthKey,
  filterTransactionsByMonth,
  sumByCategory,
  formatMonthLabel,
} from '../lib/utils'

export default function BudgetPage() {
  const currentMonth = getCurrentMonthKey()
  const { transactions, loading: txLoading } = useTransactions()
  const { budgets, loading: budgetLoading, upsertBudget } = useBudgets(currentMonth)

  const monthTransactions = useMemo(
    () => filterTransactionsByMonth(transactions, currentMonth),
    [transactions, currentMonth]
  )

  const getLimit = (category: ExpenseCategory) =>
    budgets.find((b) => b.category === category)?.limit_amount ?? 0

  const getSpent = (category: ExpenseCategory) =>
    sumByCategory(monthTransactions, category)

  if (txLoading || budgetLoading) {
    return <div className="text-center py-12 text-gray-400 text-sm">Загрузка...</div>
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Бюджет</h2>
        <p className="text-sm text-gray-500 capitalize">{formatMonthLabel(currentMonth)}</p>
      </div>

      <div className="space-y-3">
        {EXPENSE_CATEGORIES.map((category) => {
          const limit = getLimit(category)
          return (
            <BudgetProgress
              key={`${category}-${limit}`}
              category={category}
              spent={getSpent(category)}
              limit={limit}
              onSetLimit={(value) => upsertBudget(category, value)}
            />
          )
        })}
      </div>
    </div>
  )
}
