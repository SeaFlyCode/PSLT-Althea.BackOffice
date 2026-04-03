import { mockOrders } from '@/lib/mockData'
import { Order } from '@/types'
import { deserializeOrder, OrderDto, serializeOrder } from '@/lib/adapters'
import { readStore, withLatency, writeStore } from './core'

const STORAGE_KEY = 'althea.api.orders'

function readAll(): Order[] {
  const envelope = readStore<OrderDto>(STORAGE_KEY, mockOrders.map(serializeOrder))
  return envelope.items.map(deserializeOrder)
}

function saveAll(items: Order[]): void {
  writeStore(STORAGE_KEY, items.map(serializeOrder))
}

export const ordersApi = {
  async list(): Promise<Order[]> {
    return withLatency(() => readAll())
  },

  async save(items: Order[]): Promise<void> {
    return withLatency(() => saveAll(items))
  },
}
