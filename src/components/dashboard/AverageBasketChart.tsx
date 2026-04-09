'use client'

import { useEffect, useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { analyticsApi } from '@/lib/api'

type BasketPoint = {
  label: string
  averageBasket: number
  revenue: number
  orders: number
}

const formatPeriodLabel = (period: string) => {
  const parsedDate = new Date(period)

  if (Number.isNaN(parsedDate.getTime())) {
    return period
  }

  return parsedDate.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
  })
}

export default function AverageBasketChart() {
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('day')
  const [sales, setSales] = useState<BasketPoint[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const loadAverageBasket = async () => {
      setIsLoading(true)

      try {
        const response = await analyticsApi.getSales({ groupBy })
        const safeTimeline = Array.isArray(response?.sales?.timeline)
          ? response.sales.timeline
          : []

        if (!isMounted) {
          return
        }

        const mapped = safeTimeline.map((point) => {
          const averageBasket = point.orders > 0 ? point.revenue / point.orders : 0

          return {
            label: formatPeriodLabel(point.period),
            averageBasket: Number(averageBasket.toFixed(2)),
            revenue: point.revenue,
            orders: point.orders,
          }
        })

        setSales(mapped)
      } catch {
        if (!isMounted) {
          return
        }

        setSales([])
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadAverageBasket()

    return () => {
      isMounted = false
    }
  }, [groupBy])

  const hasData = useMemo(() => sales.length > 0, [sales])

  return (
    <div className="app-panel p-5 md:p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-heading font-semibold text-dark">
            Panier moyen (API)
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Calculé à partir du CA et du nombre de commandes
          </p>
        </div>
        <select
          className="input-base w-auto px-3 py-1"
          value={groupBy}
          onChange={(event) => setGroupBy(event.target.value as 'day' | 'week' | 'month')}
          aria-label="Periode du graphique paniers moyens"
        >
          <option value="day">Par jour</option>
          <option value="week">Par semaine</option>
          <option value="month">Par mois</option>
        </select>
      </div>

      {isLoading && <p className="text-sm text-gray-500">Chargement du panier moyen...</p>}

      {!isLoading && !hasData && (
        <p className="text-sm text-gray-500">Aucune donnée disponible pour calculer le panier moyen.</p>
      )}

      {!isLoading && hasData && (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={sales}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              formatter={(value, name) => {
                if (name === 'Panier moyen') {
                  return [`€${value}`, name]
                }

                if (name === 'CA') {
                  return [`€${value}`, name]
                }

                return [value, name]
              }}
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.98)',
                border: '1px solid rgba(0, 168, 181, 0.16)',
                borderRadius: '12px',
                boxShadow: '0 16px 40px rgba(0, 61, 92, 0.12)',
              }}
            />
            <Legend wrapperStyle={{ paddingTop: 12 }} />
            <Bar dataKey="averageBasket" fill="#00a8b5" name="Panier moyen" radius={[6, 6, 0, 0]} />
            <Bar dataKey="orders" fill="#003d5c" name="Commandes" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
