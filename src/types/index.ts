export type TransactionType = 'income' | 'expense'

export type GoalType = 'debt' | 'savings'

export const INCOME_CATEGORIES = [
  'Маркетплейсы',
  'Консультации',
  'Наставничество',
  'Онлайн-продукты',
  'Другое',
] as const

export const EXPENSE_CATEGORIES = [
  'Реклама',
  'Аренда',
  'Еда',
  'Транспорт',
  'Долг',
  'Накопления',
  'Другое',
] as const

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number]
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]
export type Category = IncomeCategory | ExpenseCategory

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  amount: number
  category: string
  date: string
  description: string | null
  created_at: string
}

export interface Budget {
  id: string
  user_id: string
  category: ExpenseCategory
  limit_amount: number
  month: string
  created_at: string
}

export interface Goal {
  id: string
  user_id: string
  type: GoalType
  target_amount: number
  current_amount: number
  created_at: string
  updated_at: string
}

export interface MonthlyStats {
  month: string
  income: number
  expense: number
  balance: number
}

export interface TransactionFormData {
  type: TransactionType
  amount: number
  category: string
  date: string
  description: string
}
