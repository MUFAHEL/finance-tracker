import GoalCard from '../components/GoalCard'
import { useGoals } from '../hooks/useData'
import type { GoalType } from '../types'

export default function GoalsPage() {
  const { goals, loading, upsertGoal } = useGoals()

  const getGoal = (type: GoalType) => goals.find((g) => g.type === type)

  const handleSave = async (type: GoalType, target: number, current: number) => {
    await upsertGoal(type, target, current)
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400 text-sm">Загрузка...</div>
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Цели</h2>
      <p className="text-sm text-gray-500">
        Отслеживайте прогресс погашения долга и накоплений
      </p>

      <GoalCard
        key={`debt-${getGoal('debt')?.updated_at ?? 'new'}`}
        type="debt"
        targetAmount={getGoal('debt')?.target_amount ?? 0}
        currentAmount={getGoal('debt')?.current_amount ?? 0}
        onSave={(target, current) => handleSave('debt', target, current)}
      />

      <GoalCard
        key={`savings-${getGoal('savings')?.updated_at ?? 'new'}`}
        type="savings"
        targetAmount={getGoal('savings')?.target_amount ?? 0}
        currentAmount={getGoal('savings')?.current_amount ?? 0}
        onSave={(target, current) => handleSave('savings', target, current)}
      />
    </div>
  )
}
