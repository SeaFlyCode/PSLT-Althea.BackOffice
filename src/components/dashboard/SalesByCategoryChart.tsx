'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const data = [
  { name: 'Équipement diagnostic', value: 35, color: '#00a8b5' },
  { name: 'Mobilier médical', value: 25, color: '#003d5c' },
  { name: 'Instruments chirurgicaux', value: 20, color: '#33bfc9' },
  { name: 'Consommables', value: 15, color: '#10b981' },
  { name: 'Autres', value: 5, color: '#F59E0B' },
]

export default function SalesByCategoryChart() {
  return (
    <div className="app-panel p-5 md:p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-lg font-heading font-semibold text-dark">
          Ventes par catégorie
        </h2>
        <select
          className="input-base w-auto px-3 py-1"
          aria-label="Periode du graphique ventes par categorie"
        >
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
              backgroundColor: 'rgba(255, 255, 255, 0.98)',
              border: '1px solid rgba(0, 168, 181, 0.16)',
              borderRadius: '12px',
              boxShadow: '0 16px 40px rgba(0, 61, 92, 0.12)',
            }}
          />
          <Legend wrapperStyle={{ paddingTop: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
