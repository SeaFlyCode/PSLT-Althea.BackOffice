import { mockUsers } from '@/lib/mockData'
import { User } from '@/types'
import { deserializeUser, serializeUser, UserDto } from '@/lib/adapters'
import { readStore, withLatency, writeStore } from './core'

const STORAGE_KEY = 'althea.api.users'

function readAll(): User[] {
  const envelope = readStore<UserDto>(STORAGE_KEY, mockUsers.map(serializeUser))
  return envelope.items.map(deserializeUser)
}

function saveAll(items: User[]): void {
  writeStore(STORAGE_KEY, items.map(serializeUser))
}

export const usersApi = {
  async list(): Promise<User[]> {
    return withLatency(() => readAll())
  },

  async save(items: User[]): Promise<void> {
    return withLatency(() => saveAll(items))
  },
}
