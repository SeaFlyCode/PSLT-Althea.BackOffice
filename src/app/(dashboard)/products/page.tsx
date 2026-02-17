'use client'

import { useState, useMemo } from 'react'
import { Plus, Download, Trash2, Edit, Eye } from 'lucide-react'
import DataTable, { Column } from '@/components/ui/DataTable'
import Pagination from '@/components/ui/Pagination'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import { Product } from '@/types'
import { mockProducts } from '@/lib/mockData'
import { formatCurrency, formatDate } from '@/lib/utils'
import Image from 'next/image'

export default function ProductsPage() {
  const [products] = useState<Product[]>(mockProducts)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [sortKey, setSortKey] = useState<string>('createdAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterStock, setFilterStock] = useState<string>('all')

  // Filtrage et tri
  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesCategory =
        filterCategory === 'all' || product.category.id === filterCategory

      const matchesStatus =
        filterStatus === 'all' || product.status === filterStatus

      const matchesStock =
        filterStock === 'all' ||
        (filterStock === 'in-stock' && product.stock > 0) ||
        (filterStock === 'low-stock' && product.stock > 0 && product.stock < 10) ||
        (filterStock === 'out-of-stock' && product.stock === 0)

      return matchesSearch && matchesCategory && matchesStatus && matchesStock
    })

    // Tri
    filtered.sort((a, b) => {
      let aValue = (a as any)[sortKey]
      let bValue = (b as any)[sortKey]

      if (sortKey === 'category') {
        aValue = a.category.name
        bValue = b.category.name
      }

      if (typeof aValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }

      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
    })

    return filtered
  }, [products, searchQuery, sortKey, sortDirection, filterCategory, filterStatus, filterStock])

  // Pagination
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredProducts.slice(start, start + pageSize)
  }, [filteredProducts, currentPage, pageSize])

  const totalPages = Math.ceil(filteredProducts.length / pageSize)

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDirection('asc')
    }
  }

  const columns: Column<Product>[] = [
    {
      key: 'image',
      label: 'Image',
      render: (product) => (
        <div className="relative w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
            IMG
          </div>
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Nom du produit',
      sortable: true,
      render: (product) => (
        <div>
          <div className="font-medium text-gray-900">{product.name}</div>
          <div className="text-sm text-gray-500 truncate max-w-xs">
            {product.description}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Catégorie',
      sortable: true,
      render: (product) => product.category.name,
    },
    {
      key: 'priceHT',
      label: 'Prix HT',
      sortable: true,
      render: (product) => (
        <span className="text-gray-900">{formatCurrency(product.priceHT)}</span>
      ),
    },
    {
      key: 'tva',
      label: 'TVA',
      render: (product) => <span className="text-gray-600">{product.tva}%</span>,
    },
    {
      key: 'price',
      label: 'Prix TTC',
      sortable: true,
      render: (product) => (
        <span className="font-medium text-gray-900">
          {formatCurrency(product.price)}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      sortable: true,
      render: (product) => (
        <div className="flex items-center gap-2">
          <span className="text-gray-900">{product.stock}</span>
          {product.stock === 0 && <Badge variant="error">Rupture</Badge>}
          {product.stock > 0 && product.stock < 10 && (
            <Badge variant="warning">Faible</Badge>
          )}
          {product.stock >= 10 && <Badge variant="success">Disponible</Badge>}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (product) => (
        <Badge variant={product.status === 'published' ? 'success' : 'default'}>
          {product.status === 'published' ? 'Publié' : 'Brouillon'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date de création',
      sortable: true,
      render: (product) => (
        <span className="text-gray-600">{formatDate(product.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (product) => (
        <div className="flex items-center gap-2">
          <button className="p-1 text-gray-600 hover:text-primary transition-colors">
            <Eye className="h-4 w-4" />
          </button>
          <button className="p-1 text-gray-600 hover:text-primary transition-colors">
            <Edit className="h-4 w-4" />
          </button>
          <button className="p-1 text-gray-600 hover:text-status-error transition-colors">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-semibold text-dark">
            Gestion des Produits
          </h1>
          <p className="text-gray-600 mt-1">
            {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Ajouter un produit
        </button>
      </div>

      {/* Filtres et recherche */}
      <div className="card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un produit..."
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Toutes les catégories</option>
            <option value="1">Équipement diagnostic</option>
            <option value="2">Mobilier médical</option>
            <option value="3">Instruments chirurgicaux</option>
            <option value="4">Consommables</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Tous les statuts</option>
            <option value="published">Publié</option>
            <option value="draft">Brouillon</option>
          </select>
          <select
            value={filterStock}
            onChange={(e) => setFilterStock(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Tout le stock</option>
            <option value="in-stock">En stock</option>
            <option value="low-stock">Stock faible</option>
            <option value="out-of-stock">Rupture</option>
          </select>
        </div>

        {/* Actions groupées */}
        {selectedProducts.length > 0 && (
          <div className="flex items-center gap-4 p-4 bg-primary-light rounded-lg">
            <span className="text-sm font-medium text-dark">
              {selectedProducts.length} produit{selectedProducts.length > 1 ? 's' : ''}{' '}
              sélectionné{selectedProducts.length > 1 ? 's' : ''}
            </span>
            <button className="px-4 py-2 text-sm bg-dark text-white rounded-lg hover:bg-dark/90 transition-colors">
              Modifier le statut
            </button>
            <button className="px-4 py-2 text-sm bg-status-error text-white rounded-lg hover:bg-status-error/90 transition-colors flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              Supprimer
            </button>
            <button className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors flex items-center gap-2">
              <Download className="h-4 w-4" />
              Exporter
            </button>
          </div>
        )}
      </div>

      {/* Tableau */}
      <div className="card p-0">
        <DataTable
          columns={columns}
          data={paginatedProducts}
          onSort={handleSort}
          sortKey={sortKey}
          sortDirection={sortDirection}
        />
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalItems={filteredProducts.length}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Modal d'ajout */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Ajouter un produit"
        size="lg"
      >
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nom du produit
            </label>
            <input
              type="text"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ex: Stéthoscope Littmann"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Description détaillée du produit..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prix HT
              </label>
              <input
                type="number"
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                TVA (%)
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="20">20%</option>
                <option value="10">10%</option>
                <option value="5.5">5.5%</option>
                <option value="0">0%</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Catégorie
              </label>
              <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="">Sélectionner une catégorie</option>
                <option value="1">Équipement diagnostic</option>
                <option value="2">Mobilier médical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock
              </label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="0"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              Ajouter le produit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
