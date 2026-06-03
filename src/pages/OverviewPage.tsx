import { useMemo } from 'react'
import MetricCard from '../components/MetricCard'
import MonthlyChart from '../components/MonthlyChart'
import { useTransactions } from '../hooks/useData'
import {
  getCurrentMonthKey,
  getLastNMonths,
  computeMonthlyStats,
  filterTransactionsByMonth,
  sumByType,
  formatMonthLabel,
} from '../lib/utils'

export default function OverviewPage() {
  const { transactions, loading } = useTransactions()
  const currentMonth = getCurrentMonthKey()

  const monthTransactions = useMemo(
    () => filterTransactionsByMonth(transactions, currentMonth),
    [transactions, currentMonth]
  )

  const income = sumByType(monthTransactions, 'income')
  const expense = sumByType(monthTransactions, 'expense')
  const balance = income - expense

  const chartData = useMemo(
    () => computeMonthlyStats(transactions, getLastNMonths(6)),
    [transactions]
  )

  if (loading) {
    return <div className="text-center py-12 text-gray-400 text-sm">Загрузка...</div>
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm text-gray-500 capitalize">{formatMonthLabel(currentMonth)}</h2>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <MetricCard label="Доход" amount={income} variant="income" />
        <MetricCard label="Расход" amount={expense} variant="expense" />
        <MetricCard label="Остаток" amount={balance} variant="balance" />
      </div>

      <MonthlyChart data={chartData} />
    </div>
  )
}
