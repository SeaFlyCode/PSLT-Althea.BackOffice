'use client'

import { useState, useMemo } from 'react'
import { Mail, Key, UserX, Trash2 } from 'lucide-react'
import DataTable, { Column } from '@/components/ui/DataTable'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import { mockUsers } from '@/lib/mockData'
import { User } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function UsersPage() {
  const [users] = useState<User[]>(mockUsers)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesStatus = filterStatus === 'all' || user.status === filterStatus
      
      return matchesSearch && matchesStatus
    })
  }, [users, searchQuery, filterStatus])

  const columns: Column<User>[] = [
    {
      key: 'fullName',
      label: 'Nom complet',
      sortable: true,
      render: (user) => (
        <div>
          <div className="font-medium text-gray-900">{user.fullName}</div>
          <div className="text-sm text-gray-500">{user.email}</div>
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date d\'inscription',
      sortable: true,
      render: (user) => formatDate(user.createdAt),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (user) => (
        <Badge
          variant={
            user.status === 'active'
              ? 'success'
              : user.status === 'pending'
              ? 'warning'
              : 'error'
          }
        >
          {user.status === 'active' && 'Actif'}
          {user.status === 'pending' && 'En attente'}
          {user.status === 'inactive' && 'Inactif'}
        </Badge>
      ),
    },
    {
      key: 'ordersCount',
      label: 'Commandes',
      sortable: true,
    },
    {
      key: 'totalRevenue',
      label: 'CA généré',
      sortable: true,
      render: (user) => (
        <span className="font-medium text-gray-900">
          {formatCurrency(user.totalRevenue)}
        </span>
      ),
    },
    {
      key: 'lastLogin',
      label: 'Dernière connexion',
      sortable: true,
      render: (user) => (
        <span className="text-gray-600">{formatDate(user.lastLogin)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (user) => (
        <div className="flex items-center gap-2">
          <button
            title="Envoyer un email"
            className="p-1 text-gray-600 hover:text-primary transition-colors"
          >
            <Mail className="h-4 w-4" />
          </button>
          <button
            title="Réinitialiser mot de passe"
            className="p-1 text-gray-600 hover:text-primary transition-colors"
          >
            <Key className="h-4 w-4" />
          </button>
          <button
            title="Désactiver compte"
            className="p-1 text-gray-600 hover:text-status-warning transition-colors"
          >
            <UserX className="h-4 w-4" />
          </button>
          <button
            title="Supprimer compte"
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
          Gestion des Utilisateurs
        </h1>
        <p className="text-gray-600 mt-1">
          {filteredUsers.length} utilisateur{filteredUsers.length > 1 ? 's' : ''}
        </p>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un utilisateur..."
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="pending">En attente</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>
      </div>

      <div className="card p-0">
        <DataTable columns={columns} data={filteredUsers} />
      </div>
    </div>
  )
}
