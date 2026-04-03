import { mockMessages } from '@/lib/mockData'
import { Message } from '@/types'
import { deserializeMessage, MessageDto, serializeMessage } from '@/lib/adapters'
import { readStore, withLatency, writeStore } from './core'

const STORAGE_KEY = 'althea.api.messages'

function readAll(): Message[] {
  const envelope = readStore<MessageDto>(STORAGE_KEY, mockMessages.map(serializeMessage))
  return envelope.items.map(deserializeMessage)
}

function saveAll(items: Message[]): void {
  writeStore(STORAGE_KEY, items.map(serializeMessage))
}

export const messagesApi = {
  async list(): Promise<Message[]> {
    return withLatency(() => readAll())
  },

  async save(items: Message[]): Promise<void> {
    return withLatency(() => saveAll(items))
  },
}
