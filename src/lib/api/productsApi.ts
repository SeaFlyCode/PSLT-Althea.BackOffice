import { mockProducts } from '@/lib/mockData'
import { Product } from '@/types'
import { deserializeProduct, ProductDto, serializeProduct } from '@/lib/adapters'
import { readStore, withLatency, writeStore } from './core'

const STORAGE_KEY = 'althea.api.products'

function readAll(): Product[] {
  const envelope = readStore<ProductDto>(STORAGE_KEY, mockProducts.map(serializeProduct))
  return envelope.items.map(deserializeProduct)
}

function saveAll(items: Product[]): void {
  writeStore(STORAGE_KEY, items.map(serializeProduct))
}

export const productsApi = {
  async list(): Promise<Product[]> {
    return withLatency(() => readAll())
  },

  async save(items: Product[]): Promise<void> {
    return withLatency(() => saveAll(items))
  },
}
