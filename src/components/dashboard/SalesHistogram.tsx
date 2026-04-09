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
    <div className="app-panel p-5 md:p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-lg font-heading font-semibold text-dark">
          Ventes de la semaine
        </h2>
        <select
          className="input-base w-auto px-3 py-1"
          aria-label="Periode du graphique ventes hebdomadaires"
        >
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
              backgroundColor: 'rgba(255, 255, 255, 0.98)',
              border: '1px solid rgba(0, 168, 181, 0.16)',
              borderRadius: '12px',
              boxShadow: '0 16px 40px rgba(0, 61, 92, 0.12)',
            }}
          />
          <Legend wrapperStyle={{ paddingTop: 12 }} />
          <Bar dataKey="equipement" stackId="a" fill="#00a8b5" name="Équipement" />
          <Bar dataKey="mobilier" stackId="a" fill="#003d5c" name="Mobilier" />
          <Bar dataKey="instruments" stackId="a" fill="#10b981" name="Instruments" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
