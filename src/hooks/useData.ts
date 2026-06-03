import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Transaction, Budget, Goal } from '../types'
import { useAuth } from './useAuth'

export function useTransactions() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTransactions = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })

    if (!error && data) setTransactions(data as Transaction[])
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  const addTransaction = async (
    tx: Omit<Transaction, 'id' | 'user_id' | 'created_at'>
  ) => {
    if (!user) return { error: 'Not authenticated' }
    const { error } = await supabase.from('transactions').insert({
      ...tx,
      user_id: user.id,
    })
    if (!error) await fetchTransactions()
    return { error: error?.message ?? null }
  }

  const deleteTransaction = async (id: string) => {
    const { error } = await supabase.from('transactions').delete().eq('id', id)
    if (!error) await fetchTransactions()
    return { error: error?.message ?? null }
  }

  return { transactions, loading, addTransaction, deleteTransaction, refetch: fetchTransactions }
}

export function useBudgets(month: string) {
  const { user } = useAuth()
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)

  const fetchBudgets = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('budgets')
      .select('*')
      .eq('month', month)

    if (!error && data) setBudgets(data as Budget[])
    setLoading(false)
  }, [user, month])

  useEffect(() => {
    fetchBudgets()
  }, [fetchBudgets])

  const upsertBudget = async (category: string, limit_amount: number) => {
    if (!user) return { error: 'Not authenticated' }
    const { error } = await supabase.from('budgets').upsert(
      { user_id: user.id, category, limit_amount, month },
      { onConflict: 'user_id,category,month' }
    )
    if (!error) await fetchBudgets()
    return { error: error?.message ?? null }
  }

  return { budgets, loading, upsertBudget, refetch: fetchBudgets }
}

export function useGoals() {
  const { user } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGoals = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase.from('goals').select('*')

    if (!error && data) setGoals(data as Goal[])
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchGoals()
  }, [fetchGoals])

  const upsertGoal = async (
    type: Goal['type'],
    target_amount: number,
    current_amount: number
  ) => {
    if (!user) return { error: 'Not authenticated' }
    const { error } = await supabase.from('goals').upsert(
      { user_id: user.id, type, target_amount, current_amount },
      { onConflict: 'user_id,type' }
    )
    if (!error) await fetchGoals()
    return { error: error?.message ?? null }
  }

  return { goals, loading, upsertGoal, refetch: fetchGoals }
}
