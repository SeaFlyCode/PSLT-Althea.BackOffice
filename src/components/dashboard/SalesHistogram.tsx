'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const data = [
  { day: 'Lun', ventes: 4200, equipement: 2400, mobilier: 1000, instruments: 800 },
  { day: 'Mar', ventes: 5100, equipement: 2800, mobilier: 1200, instruments: 1100 },
  { day: 'Mer', ventes: 3800, equipement: 2200, mobilier: 900, instruments: 700 },
  { day: 'Jeu', ventes: 6300, equipement: 3500, mobilier: 1500, instruments: 1300 },
  { day: 'Ven', ventes: 7200, equipement: 4000, mobilier: 1800, instruments: 1400 },
  { day: 'Sam', ventes: 5500, equipement: 3000, mobilier: 1400, instruments: 1100 },
  { day: 'Dim', ventes: 3200, equipement: 1800, mobilier: 800, instruments: 600 },
]

export default function SalesHistogram() {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-heading font-semibold text-dark">
          Ventes de la semaine
        </h2>
        <select className="px-3 py-1 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
          <option>7 derniers jours</option>
          <option>5 dernières semaines</option>
        </select>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="day" stroke="#6b7280" />
          <YAxis stroke="#6b7280" />
          <Tooltip
            formatter={(value) => `€${value}`}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar dataKey="equipement" stackId="a" fill="#00a8b5" name="Équipement" />
          <Bar dataKey="mobilier" stackId="a" fill="#003d5c" name="Mobilier" />
          <Bar dataKey="instruments" stackId="a" fill="#10b981" name="Instruments" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
