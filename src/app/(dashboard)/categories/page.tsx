'use client'

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Edit, Trash2, ChevronDown, ChevronUp, RefreshCcw } from 'lucide-react'
import DataTable, { Column } from '@/components/ui/DataTable'
import Pagination from '@/components/ui/Pagination'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import { useToast } from '@/components/ui/ToastProvider'
import { ApiError, categoriesApi } from '@/lib/api'
import { Category } from '@/types'
import PageHeader from '@/components/layout/PageHeader'

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortKey, setSortKey] = useState<string>('order')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[]>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryDescription, setNewCategoryDescription] = useState('')
  const [newCategorySlug, setNewCategorySlug] = useState('')
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editCategoryName, setEditCategoryName] = useState('')
  const [editCategoryDescription, setEditCategoryDescription] = useState('')
  const [editCategorySlug, setEditCategorySlug] = useState('')
  const { pushToast } = useToast()

  const refreshCategories = useCallback(async () => {
    const items = await categoriesApi.list()
    setCategories(items)
    return items
  }, [])

  const loadCategories = useCallback(async () => {
    setLoadError('')
    setIsLoading(true)

    try {
      await refreshCategories()
    } catch (error) {
      setLoadError('Le service categories est indisponible.')
      pushToast({
        type: 'error',
        title: 'Chargement categories impossible',
        message: error instanceof ApiError ? error.message : 'Le service categories est indisponible.',
      })
    } finally {
      setIsLoading(false)
    }
  }, [pushToast, refreshCategories])

  useEffect(() => {
    void loadCategories()
  }, [loadCategories])

  const selectedCategoriesSet = useMemo(() => new Set(selectedCategories), [selectedCategories])

  const resetNewCategoryForm = () => {
    setNewCategoryName('')
    setNewCategoryDescription('')
    setNewCategorySlug('')
  }

  const resetEditCategoryForm = () => {
    setEditingCategory(null)
    setEditCategoryName('')
    setEditCategoryDescription('')
    setEditCategorySlug('')
  }

  const filteredCategories = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()

    const filtered = categories.filter((category) => {
      const matchesQuery =
        !query ||
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query)

      const matchesStatus = filterStatus === 'all' || category.status === filterStatus

      return matchesQuery && matchesStatus
    })

    filtered.sort((a, b) => {
      const aValue = (a as any)[sortKey] ?? ''
      const bValue = (b as any)[sortKey] ?? ''

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }

      return sortDirection === 'asc'
        ? Number(aValue) - Number(bValue)
        : Number(bValue) - Number(aValue)
    })

    return filtered
  }, [categories, searchQuery, filterStatus, sortKey, sortDirection])

  const orderedCategories = useMemo(
    () => [...categories].sort((left, right) => left.order - right.order),
    [categories],
  )

  const paginatedCategories = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredCategories.slice(start, start + pageSize)
  }, [filteredCategories, currentPage, pageSize])

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / pageSize))

  const allVisibleSelected =
    paginatedCategories.length > 0 && paginatedCategories.every((category) => selectedCategoriesSet.has(category.id))

  const someVisibleSelected =
    paginatedCategories.some((category) => selectedCategoriesSet.has(category.id)) && !allVisibleSelected

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
      return
    }

    setSortKey(key)
    setSortDirection('asc')
  }

  const toggleCategorySelection = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  const toggleVisibleSelection = () => {
    const visibleIds = paginatedCategories.map((category) => category.id)

    if (allVisibleSelected) {
      setSelectedCategories((prev) => prev.filter((id) => !visibleIds.includes(id)))
      return
    }

    setSelectedCategories((prev) => Array.from(new Set([...prev, ...visibleIds])))
  }

  const handleBulkStatusUpdate = async (nextStatus: Category['status']) => {
    if (selectedCategories.length === 0) return

    try {
      await categoriesApi.updateStatus(selectedCategories, nextStatus)
      await refreshCategories()
    } catch {
      pushToast({
        type: 'error',
        title: 'Mise a jour impossible',
        message: 'Le changement de statut a echoue.',
      })
      return
    }

    pushToast({
      type: 'success',
      title: 'Categories mises a jour',
      message: `${selectedCategories.length} categorie${selectedCategories.length > 1 ? 's' : ''} modifiee${selectedCategories.length > 1 ? 's' : ''}.`,
    })
  }

  const handleConfirmedDelete = async () => {
    if (deleteTargetIds.length === 0) return

    try {
      await categoriesApi.remove(deleteTargetIds)
      await refreshCategories()
    } catch {
      pushToast({
        type: 'error',
        title: 'Suppression impossible',
        message: 'La suppression des categories a echoue.',
      })
      return
    }

    setSelectedCategories([])
    setDeleteTargetIds([])
    setIsDeleteConfirmOpen(false)

    pushToast({
      type: 'success',
      title: 'Categories supprimees',
      message: 'La selection a ete supprimee avec succes.',
    })
  }

  const handleAddCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      const created = await categoriesApi.create({
        name: newCategoryName,
        description: newCategoryDescription,
        slug: newCategorySlug,
      })

      await refreshCategories()
      setIsAddModalOpen(false)
      resetNewCategoryForm()

      pushToast({
        type: 'success',
        title: 'Categorie ajoutee',
        message: `${created.name} est maintenant disponible.`,
      })
    } catch (error) {
      if (error instanceof ApiError) {
        pushToast({ type: 'error', title: error.code, message: error.message })
        return
      }

      pushToast({
        type: 'error',
        title: 'Creation impossible',
        message: 'La categorie n a pas pu etre creee.',
      })
    }
  }

  const openEditModal = (category: Category) => {
    setEditingCategory(category)
    setEditCategoryName(category.name)
    setEditCategoryDescription(category.description)
    setEditCategorySlug(category.slug)
    setIsEditModalOpen(true)
  }

  const handleUpdateCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!editingCategory) return

    try {
      const updated = await categoriesApi.update(editingCategory.id, {
        name: editCategoryName,
        description: editCategoryDescription,
        slug: editCategorySlug,
      })

      await refreshCategories()
      setIsEditModalOpen(false)
      resetEditCategoryForm()

      pushToast({
        type: 'success',
        title: 'Categorie mise a jour',
        message: `${updated.name} a ete enregistree.`,
      })
    } catch (error) {
      if (error instanceof ApiError) {
        pushToast({ type: 'error', title: error.code, message: error.message })
        return
      }

      pushToast({
        type: 'error',
        title: 'Mise a jour impossible',
        message: 'La categorie n a pas pu etre modifiee.',
      })
    }
  }

  const handleMoveCategory = async (categoryId: string, direction: 'up' | 'down') => {
    try {
      await categoriesApi.move(categoryId, direction)
      await refreshCategories()
      pushToast({
        type: 'success',
        title: 'Ordre mis a jour',
        message: 'La categorie a ete repositionnee.',
      })
    } catch {
      pushToast({
        type: 'error',
        title: 'Reordonnancement impossible',
        message: 'Le changement d ordre a echoue.',
      })
    }
  }

  const openDeleteConfirm = (ids: string[]) => {
    if (ids.length === 0) return
    setDeleteTargetIds(ids)
    setIsDeleteConfirmOpen(true)
  }

  const columns: Column<Category>[] = [
    {
      key: 'selection',
      label: (
        <input
          type="checkbox"
          checked={allVisibleSelected}
          ref={(input) => {
            if (input) {
              input.indeterminate = someVisibleSelected
            }
          }}
          onChange={toggleVisibleSelection}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
          aria-label="Selectionner toutes les categories visibles"
        />
      ),
      render: (category) => (
        <input
          type="checkbox"
          checked={selectedCategoriesSet.has(category.id)}
          onChange={() => toggleCategorySelection(category.id)}
          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
          aria-label={`Selectionner ${category.name}`}
        />
      ),
    },
    {
      key: 'order',
      label: 'Ordre',
      sortable: true,
      render: (category) => (
        <div className="flex items-center gap-2">
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              disabled={orderedCategories[0]?.id === category.id}
              onClick={() => void handleMoveCategory(category.id, 'up')}
              className="rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label={`Monter ${category.name}`}
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={orderedCategories[orderedCategories.length - 1]?.id === category.id}
              onClick={() => void handleMoveCategory(category.id, 'down')}
              className="rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label={`Descendre ${category.name}`}
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="font-medium text-gray-700">#{category.order}</span>
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Nom',
      sortable: true,
      render: (category) => (
        <div>
          <div className="font-medium text-gray-900">{category.name}</div>
          <div className="text-sm text-gray-500">{category.slug}</div>
        </div>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (category) => (
        <span className="max-w-xs truncate text-sm text-gray-600">
          {category.description}
        </span>
      ),
    },
    {
      key: 'productCount',
      label: 'Produits',
      sortable: true,
      render: (category) => (
        <span className="font-medium text-gray-900">{category.productCount}</span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (category) => (
        <Badge variant={category.status === 'active' ? 'success' : 'default'}>
          {category.status === 'active' ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (category) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEditModal(category)}
            className="rounded p-1 text-gray-600 transition-colors hover:text-primary"
            aria-label={`Modifier ${category.name}`}
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openDeleteConfirm([category.id])}
            className="rounded p-1 text-gray-600 transition-colors hover:text-status-error"
            aria-label={`Supprimer ${category.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Gestion des catégories"
        description={`${filteredCategories.length} catégorie${filteredCategories.length > 1 ? 's' : ''} dans la structure.`}
        actions={(
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Ajouter une catégorie
          </button>
        )}
      />

      <div className="app-panel space-y-4 p-5 md:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SearchBar
            value={searchQuery}
            onChange={(value) => {
              setSearchQuery(value)
              setCurrentPage(1)
            }}
            placeholder="Rechercher nom, slug, description..."
            ariaLabel="Rechercher une categorie"
          />
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value)
              setCurrentPage(1)
            }}
            className="input-base bg-shell-surface"
            aria-label="Filtrer par statut"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actives</option>
            <option value="inactive">Inactives</option>
          </select>
        </div>
      </div>

      {selectedCategories.length > 0 && (
        <div className="app-panel flex flex-wrap items-center justify-between gap-3 border-primary/10 bg-primary-light/50 p-4">
          <span className="text-sm font-medium text-dark">
            {selectedCategories.length} categorie{selectedCategories.length > 1 ? 's' : ''} selectionnee{selectedCategories.length > 1 ? 's' : ''}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkStatusUpdate('active')}
              className="rounded-lg bg-status-success px-4 py-2 text-sm text-white transition-colors hover:bg-status-success/90"
            >
              Activer
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatusUpdate('inactive')}
              className="rounded-lg bg-gray-700 px-4 py-2 text-sm text-white transition-colors hover:bg-gray-800"
            >
              Desactiver
            </button>
            <button
              type="button"
              onClick={() => openDeleteConfirm(selectedCategories)}
              className="rounded-lg bg-status-error px-4 py-2 text-sm text-white transition-colors hover:bg-status-error/90"
            >
              Supprimer
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="card space-y-4">
          <div className="h-5 w-48 animate-pulse rounded bg-gray-200" />
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="grid grid-cols-[120px_1.2fr_1.4fr_100px_100px_120px] gap-4 rounded-lg border border-gray-100 px-4 py-4">
                <div className="h-4 animate-pulse rounded bg-gray-200" />
                <div className="h-4 animate-pulse rounded bg-gray-200" />
                <div className="h-4 animate-pulse rounded bg-gray-200" />
                <div className="h-4 animate-pulse rounded bg-gray-200" />
                <div className="h-4 animate-pulse rounded bg-gray-200" />
                <div className="h-4 animate-pulse rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      ) : loadError ? (
        <div className="card flex flex-col items-start gap-4 border border-dashed border-gray-300 bg-gray-50" role="alert" aria-live="assertive" aria-atomic="true">
          <div>
            <h3 className="text-lg font-heading font-semibold text-dark">Chargement impossible</h3>
            <p className="mt-1 text-sm text-gray-600">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadCategories()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm text-white transition-colors hover:bg-primary-hover"
          >
            <RefreshCcw className="h-4 w-4" />
            Reessayer
          </button>
        </div>
      ) : (
        <div className="card p-0">
          <DataTable
            columns={columns}
            data={paginatedCategories}
            onSort={handleSort}
            sortKey={sortKey}
            sortDirection={sortDirection}
            emptyMessage="Aucune categorie trouvee"
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={filteredCategories.length}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setCurrentPage(1)
            }}
          />
        </div>
      )}

      <Modal
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false)
          setDeleteTargetIds([])
        }}
        title="Confirmer la suppression"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-700">
            Vous allez supprimer {deleteTargetIds.length} categorie{deleteTargetIds.length > 1 ? 's' : ''}. Cette action est irreversible.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsDeleteConfirmOpen(false)
                setDeleteTargetIds([])
              }}
              className="rounded-lg px-4 py-2 text-gray-700 transition-colors hover:bg-gray-100"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirmedDelete}
              className="rounded-lg bg-status-error px-4 py-2 text-sm text-white transition-colors hover:bg-status-error/90"
            >
              Confirmer la suppression
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Ajouter une categorie"
        size="md"
      >
        <form className="space-y-4" onSubmit={handleAddCategory}>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nom de la categorie</label>
            <input
              type="text"
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Ex: Equipement diagnostic"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
            <textarea
              rows={3}
              value={newCategoryDescription}
              onChange={(event) => setNewCategoryDescription(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Description de la categorie..."
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">URL slug</label>
            <input
              type="text"
              value={newCategorySlug}
              onChange={(event) => setNewCategorySlug(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="equipement-diagnostic"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="rounded-lg px-4 py-2 text-gray-700 transition-colors hover:bg-gray-100"
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              Ajouter la categorie
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          resetEditCategoryForm()
        }}
        title="Modifier la categorie"
        size="md"
      >
        <form className="space-y-4" onSubmit={handleUpdateCategory}>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nom de la categorie</label>
            <input
              type="text"
              value={editCategoryName}
              onChange={(event) => setEditCategoryName(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
            <textarea
              rows={3}
              value={editCategoryDescription}
              onChange={(event) => setEditCategoryDescription(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">URL slug</label>
            <input
              type="text"
              value={editCategorySlug}
              onChange={(event) => setEditCategorySlug(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setIsEditModalOpen(false)
                resetEditCategoryForm()
              }}
              className="rounded-lg px-4 py-2 text-gray-700 transition-colors hover:bg-gray-100"
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
