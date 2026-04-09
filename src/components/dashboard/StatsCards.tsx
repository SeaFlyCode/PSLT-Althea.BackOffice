'use client'

import { useEffect, useMemo, useState } from 'react'
import { TrendingUp, ShoppingCart, AlertTriangle, MessageSquare } from 'lucide-react'
import { analyticsApi, messagesApi } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { AnalyticsOverview } from '@/lib/api/types'

type StatItem = {
  name: string
  value: string
  change: string
  changeType: 'positive' | 'negative' | 'neutral'
  icon: typeof TrendingUp
}

const neutralStats: StatItem[] = [
  {
    name: 'Chiffre d\'affaires (aperçu)',
    value: '--',
    change: 'Données indisponibles',
    changeType: 'neutral',
    icon: TrendingUp,
  },
  {
    name: 'Commandes (aperçu)',
    value: '--',
    change: 'Données indisponibles',
    changeType: 'neutral',
    icon: ShoppingCart,
  },
  {
    name: 'Alertes stock',
    value: '--',
    change: 'Données indisponibles',
    changeType: 'neutral',
    icon: AlertTriangle,
  },
  {
    name: 'Messages non traités',
    value: '--',
    change: 'Données indisponibles',
    changeType: 'neutral',
    icon: MessageSquare,
  },
]

const formatSignedPercent = (value: number) => {
  if (Number.isNaN(value)) {
    return '0%'
  }

  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export default function StatsCards() {
  const [overview, setOverview] = useState<AnalyticsOverview['overview'] | null>(null)
  const [unreadMessages, setUnreadMessages] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadStats = async () => {
      setIsLoading(true)

      try {
        const [overviewResponse, messages] = await Promise.all([
          analyticsApi.getOverview(),
          messagesApi.list(),
        ])

        if (!isMounted) {
          return
        }

        setOverview(overviewResponse.overview)
        setUnreadMessages(messages.filter((message) => message.status === 'unread').length)
      } catch {
        if (!isMounted) {
          return
        }

        setOverview(null)
        setUnreadMessages(null)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadStats()

    return () => {
      isMounted = false
    }
  }, [])

  const stats = useMemo<StatItem[]>(() => {
    if (!overview) {
      return neutralStats
    }

    const stockAlerts = overview.products.lowStock + overview.products.outOfStock

    return [
      {
        name: 'Chiffre d\'affaires (aperçu)',
        value: formatCurrency(overview.revenue.total),
        change: formatSignedPercent(overview.revenue.change),
        changeType: overview.revenue.change >= 0 ? 'positive' : 'negative',
        icon: TrendingUp,
      },
      {
        name: 'Commandes (aperçu)',
        value: String(overview.orders.total),
        change: formatSignedPercent(overview.orders.change),
        changeType: overview.orders.change >= 0 ? 'positive' : 'negative',
        icon: ShoppingCart,
      },
      {
        name: 'Alertes stock',
        value: String(stockAlerts),
        change:
          overview.products.outOfStock > 0
            ? `${overview.products.outOfStock} rupture${overview.products.outOfStock > 1 ? 's' : ''}`
            : 'Stock stable',
        changeType: overview.products.outOfStock > 0 ? 'negative' : 'neutral',
        icon: AlertTriangle,
      },
      {
        name: 'Messages non traités',
        value: unreadMessages === null ? '--' : String(unreadMessages),
        change: unreadMessages === null ? 'Données indisponibles' : 'Messages en attente',
        changeType: 'neutral',
        icon: MessageSquare,
      },
    ]
  }, [overview, unreadMessages])

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.name} className="app-panel p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">{stat.name}</p>
              <p className="mt-2 text-3xl font-heading font-semibold text-dark">
                {isLoading ? '...' : stat.value}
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
