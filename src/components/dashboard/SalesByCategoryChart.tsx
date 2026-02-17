'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const data = [
  { name: 'Équipement diagnostic', value: 35, color: '#00a8b5' },
  { name: 'Mobilier médical', value: 25, color: '#003d5c' },
  { name: 'Instruments chirurgicaux', value: 20, color: '#10b981' },
  { name: 'Consommables', value: 15, color: '#F59E0B' },
  { name: 'Autres', value: 5, color: '#ef4444' },
]

export default function SalesByCategoryChart() {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-heading font-semibold text-dark">
          Ventes par catégorie
        </h2>
        <select className="px-3 py-1 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
          <option>7 derniers jours</option>
          <option>5 dernières semaines</option>
        </select>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => `${value}%`}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
