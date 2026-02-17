'use client'

import { useState } from 'react'
import { Plus, Eye } from 'lucide-react'
import DataTable, { Column } from '@/components/ui/DataTable'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import { mockOrders } from '@/lib/mockData'
import { Order } from '@/types'
import { formatCurrency, formatDateTime } from '@/lib/utils'

export default function OrdersPage() {
  const [orders] = useState<Order[]>(mockOrders)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return { variant: 'success' as const, label: 'Terminée' }
      case 'processing':
        return { variant: 'info' as const, label: 'En cours' }
      case 'pending':
        return { variant: 'warning' as const, label: 'En attente' }
      case 'cancelled':
        return { variant: 'error' as const, label: 'Annulée' }
      default:
        return { variant: 'default' as const, label: status }
    }
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'validated':
        return { variant: 'success' as const, label: 'Validé' }
      case 'pending':
        return { variant: 'warning' as const, label: 'En attente' }
      case 'failed':
        return { variant: 'error' as const, label: 'Échoué' }
      default:
        return { variant: 'default' as const, label: status }
    }
  }

  const columns: Column<Order>[] = [
    {
      key: 'orderNumber',
      label: 'N° de commande',
      sortable: true,
      render: (order) => (
        <span className="font-medium text-gray-900">{order.orderNumber}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date et heure',
      sortable: true,
      render: (order) => (
        <span className="text-gray-600">{formatDateTime(order.createdAt)}</span>
      ),
    },
    {
      key: 'customer',
      label: 'Client',
      sortable: true,
      render: (order) => (
        <div>
          <div className="font-medium text-gray-900">{order.customer.fullName}</div>
          <div className="text-sm text-gray-500">{order.customer.email}</div>
        </div>
      ),
    },
    {
      key: 'totalAmount',
      label: 'Montant TTC',
      sortable: true,
      render: (order) => (
        <span className="font-medium text-gray-900">
          {formatCurrency(order.totalAmount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (order) => {
        const { variant, label } = getStatusBadge(order.status)
        return <Badge variant={variant}>{label}</Badge>
      },
    },
    {
      key: 'paymentMethod',
      label: 'Mode de paiement',
      render: (order) => <span className="text-gray-600">{order.paymentMethod}</span>,
    },
    {
      key: 'paymentStatus',
      label: 'Statut paiement',
      render: (order) => {
        const { variant, label } = getPaymentStatusBadge(order.paymentStatus)
        return <Badge variant={variant}>{label}</Badge>
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (order) => (
        <button className="p-1 text-gray-600 hover:text-primary transition-colors">
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-semibold text-dark">
            Gestion des Commandes
          </h1>
          <p className="text-gray-600 mt-1">{orders.length} commandes</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Nouvelle commande
        </button>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher une commande..."
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="processing">En cours</option>
            <option value="completed">Terminée</option>
            <option value="cancelled">Annulée</option>
          </select>
        </div>
      </div>

      <div className="card p-0">
        <DataTable columns={columns} data={orders} />
      </div>
    </div>
  )
}
