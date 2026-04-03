import { mockCategories } from '@/lib/mockData'
import { Category } from '@/types'
import { CategoryDto, deserializeCategory, serializeCategory } from '@/lib/adapters'
import { readStore, throwApiError, withLatency, writeStore } from './core'

const STORAGE_KEY = 'althea.api.categories'

function normalizeCategories(categories: Category[]): Category[] {
  return [...categories]
    .sort((left, right) => left.order - right.order)
    .map((category, index) => ({
      ...category,
      order: index + 1,
    }))
}

function readAll(): Category[] {
  const fallback = mockCategories.map(serializeCategory)
  const envelope = readStore<CategoryDto>(STORAGE_KEY, fallback)
  return normalizeCategories(envelope.items.map(deserializeCategory))
}

function saveAll(categories: Category[]): void {
  writeStore(STORAGE_KEY, normalizeCategories(categories).map(serializeCategory))
}

function normalizeSlug(value: string): string {
  return value.trim().toLowerCase()
}

export const categoriesApi = {
  async list(): Promise<Category[]> {
    return withLatency(() => readAll())
  },

  async create(input: Pick<Category, 'name' | 'description' | 'slug'>): Promise<Category> {
    return withLatency(() => {
      const categories = readAll()

      if (!input.name.trim()) {
        throwApiError({ code: 'VALIDATION_ERROR', message: 'Le nom est obligatoire.', fieldErrors: { name: 'Requis' } })
      }

      const slug = normalizeSlug(input.slug)

      if (!slug) {
        throwApiError({ code: 'VALIDATION_ERROR', message: 'Le slug est obligatoire.', fieldErrors: { slug: 'Requis' } })
      }

      if (categories.some((category) => category.slug === slug)) {
        throwApiError({ code: 'CONFLICT', message: 'Ce slug est deja utilise.', fieldErrors: { slug: 'Deja utilise' } })
      }

      const nextOrder = categories.length > 0 ? Math.max(...categories.map((category) => category.order)) + 1 : 1
      const newCategory: Category = {
        id: `cat-${Date.now()}`,
        name: input.name.trim(),
        description: input.description.trim(),
        image: '',
        slug,
        productCount: 0,
        order: nextOrder,
        status: 'active',
        createdAt: new Date(),
      }

      saveAll([newCategory, ...categories])
      return newCategory
    })
  },

  async update(
    id: string,
    input: Pick<Category, 'name' | 'description' | 'slug'>,
  ): Promise<Category> {
    return withLatency(() => {
      const categories = readAll()
      const current = categories.find((category) => category.id === id)

      if (!current) {
        throwApiError({ code: 'NOT_FOUND', message: 'La categorie est introuvable.' })
      }

      const name = input.name.trim()
      const slug = normalizeSlug(input.slug)

      if (!name) {
        throwApiError({ code: 'VALIDATION_ERROR', message: 'Le nom est obligatoire.', fieldErrors: { name: 'Requis' } })
      }

      if (!slug) {
        throwApiError({ code: 'VALIDATION_ERROR', message: 'Le slug est obligatoire.', fieldErrors: { slug: 'Requis' } })
      }

      if (categories.some((category) => category.id !== id && category.slug === slug)) {
        throwApiError({ code: 'CONFLICT', message: 'Ce slug est deja utilise.', fieldErrors: { slug: 'Deja utilise' } })
      }

      const nextCategory: Category = {
        ...current,
        name,
        description: input.description.trim(),
        slug,
      }

      const nextCategories = categories.map((category) => (category.id === id ? nextCategory : category))
      saveAll(nextCategories)
      return nextCategory
    })
  },

  async updateStatus(ids: string[], status: Category['status']): Promise<void> {
    return withLatency(() => {
      const categories = readAll()
      const idSet = new Set(ids)
      const next = categories.map((category) =>
        idSet.has(category.id)
          ? { ...category, status }
          : category
      )
      saveAll(next)
    })
  },

  async move(id: string, direction: 'up' | 'down'): Promise<void> {
    return withLatency(() => {
      const categories = readAll()
      const index = categories.findIndex((category) => category.id === id)

      if (index === -1) {
        throwApiError({ code: 'NOT_FOUND', message: 'La categorie est introuvable.' })
      }

      const targetIndex = direction === 'up' ? index - 1 : index + 1

      if (targetIndex < 0 || targetIndex >= categories.length) {
        return
      }

      const next = [...categories]
      const [movedCategory] = next.splice(index, 1)
      next.splice(targetIndex, 0, movedCategory)
      saveAll(next)
    })
  },

  async remove(ids: string[]): Promise<void> {
    return withLatency(() => {
      const categories = readAll()
      const idSet = new Set(ids)
      saveAll(categories.filter((category) => !idSet.has(category.id)))
    })
  },
}
