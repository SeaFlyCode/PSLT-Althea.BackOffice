'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const data = [
  { 
    day: 'Lun', 
    total: 4200,
    'Équipement diagnostic': 1800,
    'Mobilier médical': 1200,
    'Instruments chirurgicaux': 800,
    'Consommables': 400
  },
  { 
    day: 'Mar', 
    total: 5100,
    'Équipement diagnostic': 2200,
    'Mobilier médical': 1500,
    'Instruments chirurgicaux': 900,
    'Consommables': 500
  },
  { 
    day: 'Mer', 
    total: 3800,
    'Équipement diagnostic': 1600,
    'Mobilier médical': 1100,
    'Instruments chirurgicaux': 700,
    'Consommables': 400
  },
  { 
    day: 'Jeu', 
    total: 6300,
    'Équipement diagnostic': 2800,
    'Mobilier médical': 1800,
    'Instruments chirurgicaux': 1200,
    'Consommables': 500
  },
  { 
    day: 'Ven', 
    total: 7200,
    'Équipement diagnostic': 3200,
    'Mobilier médical': 2000,
    'Instruments chirurgicaux': 1400,
    'Consommables': 600
  },
  { 
    day: 'Sam', 
    total: 5500,
    'Équipement diagnostic': 2400,
    'Mobilier médical': 1600,
    'Instruments chirurgicaux': 1000,
    'Consommables': 500
  },
  { 
    day: 'Dim', 
    total: 3200,
    'Équipement diagnostic': 1400,
    'Mobilier médical': 900,
    'Instruments chirurgicaux': 600,
    'Consommables': 300
  },
]

export default function AverageBasketChart() {
  return (
    <div className="app-panel p-5 md:p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-heading font-semibold text-dark">
            Paniers Moyens par Catégorie
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Ventes multi-couches par catégorie
          </p>
        </div>
        <select
          className="input-base w-auto px-3 py-1"
          aria-label="Periode du graphique paniers moyens"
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
          <Bar dataKey="Équipement diagnostic" stackId="a" fill="#00a8b5" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Mobilier médical" stackId="a" fill="#003d5c" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Instruments chirurgicaux" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Consommables" stackId="a" fill="#F59E0B" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
