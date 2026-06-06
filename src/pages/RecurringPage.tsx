import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { formatCurrency } from '../lib/utils'

interface RecurringPayment {
  id: string
  name: string
  amount: number
  day_of_month: number
  category: string
  is_paid: boolean
  paid_month: string | null
}

function getDaysUntil(day: number) {
  const now = new Date()
  const target = new Date(now.getFullYear(), now.getMonth(), day)
  if (target < now) target.setMonth(target.getMonth() + 1)
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

function getDayStatus(payments: RecurringPayment[], day: number) {
  const dayPayments = payments.filter(p => p.day_of_month === day)
  if (!dayPayments.length) return null

  const allPaid = dayPayments.every(p => p.is_paid)
  if (allPaid) return 'paid'

  const daysUntil = getDaysUntil(day)
  if (daysUntil <= 1) return 'urgent'
  if (daysUntil <= 3) return 'soon'
  return 'upcoming'
}

const MONTHS_RU = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
const DAYS_RU = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']

export default function RecurringPage() {
  const { user } = useAuth()
  const [payments, setPayments] = useState<RecurringPayment[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [day, setDay] = useState('')
  const [category, setCategory] = useState('Другое')
  const [saving, setSaving] = useState(false)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [viewDate, setViewDate] = useState(new Date())

  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const fetchPayments = async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase.from('recurring_payments').select('*').order('day_of_month')
    if (data) setPayments(data as RecurringPayment[])
    setLoading(false)
  }

  useEffect(() => { fetchPayments() }, [user])

  const handleAdd = async () => {
    if (!name.trim() || !amount || !day) return
    setSaving(true)
    await supabase.from('recurring_payments').insert({
      user_id: user!.id,
      name: name.trim(),
      amount: parseFloat(amount),
      day_of_month: parseInt(day),
      category,
      is_paid: false,
    })
    setName(''); setAmount(''); setDay(''); setCategory('Другое')
    setShowForm(false); setSaving(false)
    fetchPayments()
  }

  const togglePaid = async (p: RecurringPayment) => {
    const newPaid = !p.is_paid
    await supabase.from('recurring_payments').update({
      is_paid: newPaid,
      paid_month: newPaid ? currentMonth : null
    }).eq('id', p.id)
    fetchPayments()
  }

  const handleDelete = async (id: string) => {
    await supabase.from('recurring_payments').delete().eq('id', id)
    fetchPayments()
  }

  // Calendar grid generation
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay() // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  // shift so week starts on Monday
  const startOffset = (firstDay + 6) % 7
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7
  const cells: (number | null)[] = Array(totalCells).fill(null)
  for (let i = 0; i < daysInMonth; i++) cells[startOffset + i] = i + 1

  const selectedPayments = selectedDay !== null ? payments.filter(p => p.day_of_month === selectedDay) : []

  const urgentUnpaid = payments.filter(p => {
    if (p.is_paid) return false
    const d = getDaysUntil(p.day_of_month)
    return d <= 1
  })

  const totalMonthly = payments.reduce((s, p) => s + p.amount, 0)
  const paidCount = payments.filter(p => p.is_paid).length

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1))
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1))

  if (loading) return <div className="text-center py-12 text-gray-400 text-sm">Загрузка...</div>

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Обязательные платежи</h2>
          <p className="text-sm text-gray-500">{paidCount} из {payments.length} оплачено · {formatCurrency(totalMonthly)}/мес</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 rounded-xl bg-income text-white text-sm font-medium"
        >
          + Добавить
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold">Новый платёж</h3>
          <div>
            <label className="text-xs text-gray-500">Название</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="Аренда, кредит, интернет..."
              className="w-full mt-0.5 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-income/30"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500">Сумма ₽</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                placeholder="0"
                className="w-full mt-0.5 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-income/30"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">День месяца</label>
              <input type="number" min="1" max="31" value={day} onChange={e => setDay(e.target.value)}
                placeholder="1-31"
                className="w-full mt-0.5 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-income/30"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowForm(false)}
              className="flex-1 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium">
              Отмена
            </button>
            <button onClick={handleAdd} disabled={saving}
              className="flex-1 py-2 rounded-xl bg-income text-white text-sm font-medium disabled:opacity-50">
              {saving ? 'Сохранение...' : 'Добавить'}
            </button>
          </div>
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Month nav */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <span className="text-sm font-semibold text-gray-800">
            {MONTHS_RU[month]} {year}
          </span>
          <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7 px-2 pt-2">
          {DAYS_RU.map(d => (
            <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 px-2 pb-3 gap-y-1">
          {cells.map((dayNum, idx) => {
            if (!dayNum) return <div key={idx} />

            const status = getDayStatus(payments, dayNum)
            const isToday = dayNum === now.getDate() && month === now.getMonth() && year === now.getFullYear()
            const isSelected = selectedDay === dayNum

            // Dot color
            let dotColor = ''
            let cellBg = ''
            let textColor = 'text-gray-700'

            if (status === 'paid') { dotColor = '#1D9E75'; cellBg = 'bg-green-50' }
            else if (status === 'urgent') { dotColor = '#E24B4A'; cellBg = 'bg-red-50' }
            else if (status === 'soon') { dotColor = '#BA7517'; cellBg = 'bg-yellow-50' }
            else if (status === 'upcoming') { dotColor = '#185FA5'; cellBg = 'bg-blue-50' }

            if (isToday && !status) cellBg = 'bg-gray-100'

            return (
              <button
                key={idx}
                onClick={() => status ? setSelectedDay(isSelected ? null : dayNum) : null}
                className={`
                  relative flex flex-col items-center justify-center rounded-xl py-1.5 transition-all
                  ${status ? 'cursor-pointer' : 'cursor-default'}
                  ${cellBg}
                  ${isToday ? 'font-bold' : ''}
                `}
                style={isSelected ? { outline: `2px solid ${dotColor}`, outlineOffset: '2px' } : {}}
              >
                <span className={`text-xs ${textColor} ${isToday ? 'font-semibold' : ''}`}>
                  {dayNum}
                </span>
                {status && (
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-0.5"
                    style={{ background: dotColor }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 px-4 pb-3 flex-wrap">
          {[
            { color: '#185FA5', label: 'Запланирован' },
            { color: '#BA7517', label: 'Через 3 дня' },
            { color: '#E24B4A', label: 'Завтра/сегодня' },
            { color: '#1D9E75', label: 'Оплачен' },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
              <span className="text-xs text-gray-400">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Day popup */}
      {selectedDay !== null && selectedPayments.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="text-sm font-semibold text-gray-800">{selectedDay} числа</span>
            <button
              onClick={() => setSelectedDay(null)}
              className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {selectedPayments.map(p => {
              const daysUntil = getDaysUntil(p.day_of_month)
              const status = p.is_paid ? 'paid' : daysUntil <= 1 ? 'urgent' : daysUntil <= 3 ? 'soon' : 'upcoming'
              const dotColors = { paid: '#1D9E75', urgent: '#E24B4A', soon: '#BA7517', upcoming: '#185FA5' }
              const labels = { paid: 'Оплачен', urgent: `${daysUntil} д.`, soon: `${daysUntil} дня`, upcoming: `${daysUntil} дней` }

              return (
                <div key={p.id} className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2.5 h-2.5 rounded-full mt-1 shrink-0" style={{ background: dotColors[status] }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-900 truncate">{p.name}</span>
                        <span className="text-sm font-semibold text-expense shrink-0">{formatCurrency(p.amount)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-xs text-gray-400">{p.category}</span>
                        <span className="text-xs font-medium" style={{ color: dotColors[status] }}>{labels[status]}</span>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => togglePaid(p)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${p.is_paid ? 'bg-gray-100 text-gray-600' : 'bg-income text-white'}`}
                        >
                          {p.is_paid ? 'Отменить оплату' : '✓ Оплачено'}
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-50 text-expense"
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Urgent banner — appears only if payment is due today/tomorrow and unpaid */}
      {urgentUnpaid.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-expense uppercase tracking-wide px-1">⚠️ Срочные платежи</p>
          {urgentUnpaid.map(p => (
            <div key={p.id} className="rounded-xl p-4 border bg-red-50 border-red-200">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full shrink-0 animate-pulse" style={{ background: '#E24B4A' }} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{p.name}</span>
                    <span className="text-sm font-semibold text-expense">{formatCurrency(p.amount)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-xs text-gray-500">{p.day_of_month} числа · {p.category}</span>
                    <span className="text-xs font-medium text-expense">
                      {getDaysUntil(p.day_of_month) === 0 ? 'Сегодня!' : 'Завтра'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => togglePaid(p)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-income text-white"
                >
                  ✓ Оплачено
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-100 text-expense"
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {payments.length === 0 && !showForm && (
        <p className="text-center text-sm text-gray-400 py-8">Нет платежей. Нажмите «+ Добавить»</p>
      )}
    </div>
  )
}
