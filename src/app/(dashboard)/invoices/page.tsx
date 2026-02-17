'use client'

import { useState } from 'react'
import { Download, Mail, Edit, Trash2 } from 'lucide-react'
import DataTable, { Column } from '@/components/ui/DataTable'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import { mockInvoices } from '@/lib/mockData'
import { Invoice } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function InvoicesPage() {
  const [invoices] = useState<Invoice[]>(mockInvoices)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'invoices' | 'credits'>('invoices')

  const columns: Column<Invoice>[] = [
    {
      key: 'invoiceNumber',
      label: 'N° de facture',
      sortable: true,
      render: (invoice) => (
        <span className="font-medium text-gray-900">{invoice.invoiceNumber}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date d\'émission',
      sortable: true,
      render: (invoice) => (
        <span className="text-gray-600">{formatDate(invoice.createdAt)}</span>
      ),
    },
    {
      key: 'customer',
      label: 'Client',
      sortable: true,
      render: (invoice) => (
        <div>
          <div className="font-medium text-gray-900">{invoice.customer.fullName}</div>
          <div className="text-sm text-gray-500">{invoice.customer.email}</div>
        </div>
      ),
    },
    {
      key: 'order',
      label: 'N° de commande',
      render: (invoice) => (
        <button className="text-primary hover:text-primary-hover underline">
          {invoice.order.orderNumber}
        </button>
      ),
    },
    {
      key: 'amount',
      label: 'Montant TTC',
      sortable: true,
      render: (invoice) => (
        <span className="font-medium text-gray-900">
          {formatCurrency(invoice.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (invoice) => (
        <Badge variant={invoice.status === 'paid' ? 'success' : invoice.status === 'pending' ? 'warning' : 'error'}>
          {invoice.status === 'paid' && 'Payée'}
          {invoice.status === 'pending' && 'En attente'}
          {invoice.status === 'cancelled' && 'Annulée'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (invoice) => (
        <div className="flex items-center gap-2">
          <button
            title="Télécharger PDF"
            className="p-1 text-gray-600 hover:text-primary transition-colors"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            title="Envoyer par email"
            className="p-1 text-gray-600 hover:text-primary transition-colors"
          >
            <Mail className="h-4 w-4" />
          </button>
          <button
            title="Modifier"
            className="p-1 text-gray-600 hover:text-primary transition-colors"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            title="Supprimer (génère un avoir)"
            className="p-1 text-gray-600 hover:text-status-error transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-semibold text-dark">
          Gestion des Factures
        </h1>
        <p className="text-gray-600 mt-1">Gérez les factures et les avoirs</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab('invoices')}
            className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'invoices'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Factures ({invoices.length})
          </button>
          <button
            onClick={() => setActiveTab('credits')}
            className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'credits'
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Avoirs (0)
          </button>
        </nav>
      </div>

      <div className="card space-y-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Rechercher une facture..."
        />
      </div>

      <div className="card p-0">
        {activeTab === 'invoices' ? (
          <DataTable columns={columns} data={invoices} />
        ) : (
          <div className="p-12 text-center text-gray-500">
            Aucun avoir pour le moment
          </div>
        )}
      </div>
    </div>
  )
}
