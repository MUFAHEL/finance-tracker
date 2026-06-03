import type { Transaction, MonthlyStats } from '../types'

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-')
  const date = new Date(Number(year), Number(month) - 1, 1)
  return date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })
}

export function formatShortMonth(monthKey: string): string {
  const [year, month] = monthKey.split('-')
  const date = new Date(Number(year), Number(month) - 1, 1)
  return date.toLocaleDateString('ru-RU', { month: 'short' })
}

export function getCurrentMonthKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function getLastNMonths(n: number): string[] {
  const months: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    )
  }
  return months
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthKey: string
): Transaction[] {
  return transactions.filter((t) => t.date.startsWith(monthKey))
}

export function sumByType(
  transactions: Transaction[],
  type: 'income' | 'expense'
): number {
  return transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + Number(t.amount), 0)
}

export function computeMonthlyStats(
  transactions: Transaction[],
  months: string[]
): MonthlyStats[] {
  return months.map((month) => {
    const monthTx = filterTransactionsByMonth(transactions, month)
    const income = sumByType(monthTx, 'income')
    const expense = sumByType(monthTx, 'expense')
    return { month, income, expense, balance: income - expense }
  })
}

export function sumByCategory(
  transactions: Transaction[],
  category: string
): number {
  return transactions
    .filter((t) => t.category === category && t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)
}
