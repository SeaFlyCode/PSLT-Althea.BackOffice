import { mockInvoices } from '@/lib/mockData'
import { Invoice } from '@/types'
import { deserializeInvoice, InvoiceDto, serializeInvoice } from '@/lib/adapters'
import { readStore, withLatency, writeStore } from './core'

const STORAGE_KEY = 'althea.api.invoices'

function readAll(): Invoice[] {
  const envelope = readStore<InvoiceDto>(STORAGE_KEY, mockInvoices.map(serializeInvoice))
  return envelope.items.map(deserializeInvoice)
}

function saveAll(items: Invoice[]): void {
  writeStore(STORAGE_KEY, items.map(serializeInvoice))
}

export const invoicesApi = {
  async list(): Promise<Invoice[]> {
    return withLatency(() => readAll())
  },

  async save(items: Invoice[]): Promise<void> {
    return withLatency(() => saveAll(items))
  },
}
