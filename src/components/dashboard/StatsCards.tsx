'use client'

import { TrendingUp, ShoppingCart, AlertTriangle, MessageSquare } from 'lucide-react'

const stats = [
  {
    name: 'Chiffre d\'affaires du mois',
    value: '€45,231',
    change: '+12.5%',
    changeType: 'positive',
    icon: TrendingUp,
  },
  {
    name: 'Commandes du jour',
    value: '23',
    change: '+4',
    changeType: 'positive',
    icon: ShoppingCart,
  },
  {
    name: 'Alertes stock',
    value: '5',
    change: 'Produits en rupture',
    changeType: 'negative',
    icon: AlertTriangle,
  },
  {
    name: 'Messages non traités',
    value: '12',
    change: '3 nouveaux',
    changeType: 'neutral',
    icon: MessageSquare,
  },
]

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.name} className="app-panel p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">{stat.name}</p>
              <p className="mt-2 text-3xl font-heading font-semibold text-dark">
                {stat.value}
              </p>
              <p
                className={`mt-2 text-sm ${
                  stat.changeType === 'positive'
                    ? 'text-status-success'
                    : stat.changeType === 'negative'
                    ? 'text-status-error'
                    : 'text-gray-600'
                }`}
              >
                {stat.change}
              </p>
            </div>
            <div className="rounded-2xl bg-primary-light p-3 ring-1 ring-primary/10">
              <stat.icon className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
