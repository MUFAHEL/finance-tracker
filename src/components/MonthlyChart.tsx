import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import type { MonthlyStats } from '../types'
import { formatShortMonth } from '../lib/utils'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface MonthlyChartProps {
  data: MonthlyStats[]
}

export default function MonthlyChart({ data }: MonthlyChartProps) {
  const chartData = {
    labels: data.map((d) => formatShortMonth(d.month)),
    datasets: [
      {
        label: 'Доход',
        data: data.map((d) => d.income),
        backgroundColor: '#1D9E75',
        borderRadius: 6,
      },
      {
        label: 'Расход',
        data: data.map((d) => d.expense),
        backgroundColor: '#A32D2D',
        borderRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { boxWidth: 12, padding: 16, font: { size: 12 } },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        grid: { color: '#f3f4f6' },
        ticks: { font: { size: 11 } },
      },
    },
  }

  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
      <h3 className="text-sm font-medium text-gray-700 mb-3">За 6 месяцев</h3>
      <div className="h-56">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  )
}
