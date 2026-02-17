import StatsCards from '@/components/dashboard/StatsCards'
import SalesByCategoryChart from '@/components/dashboard/SalesByCategoryChart'
import SalesHistogram from '@/components/dashboard/SalesHistogram'
import AverageBasketChart from '@/components/dashboard/AverageBasketChart'
import QuickActions from '@/components/dashboard/QuickActions'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-semibold text-dark">
          Tableau de Bord
        </h1>
        <p className="text-gray-600 mt-1">
          Vue d'ensemble de votre activité
        </p>
      </div>

      {/* Indicateurs clés */}
      <StatsCards />

      {/* Actions rapides */}
      <QuickActions />

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesByCategoryChart />
        <SalesHistogram />
      </div>

      {/* Paniers moyens */}
      <AverageBasketChart />
    </div>
  )
}
