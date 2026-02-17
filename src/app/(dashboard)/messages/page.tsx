'use client'

import { useState } from 'react'
import { Mail, MailOpen, Reply } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import SearchBar from '@/components/ui/SearchBar'
import { mockMessages } from '@/lib/mockData'
import { Message } from '@/types'
import { formatDateTime } from '@/lib/utils'

export default function MessagesPage() {
  const [messages] = useState<Message[]>(mockMessages)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)

  const filteredMessages = messages.filter((msg) => {
    const matchesSearch =
      msg.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.message.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = filterStatus === 'all' || msg.status === filterStatus

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'unread':
        return { variant: 'error' as const, label: 'Non lu' }
      case 'read':
        return { variant: 'warning' as const, label: 'Lu' }
      case 'replied':
        return { variant: 'success' as const, label: 'Répondu' }
      default:
        return { variant: 'default' as const, label: status }
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-semibold text-dark">
          Messages & Support
        </h1>
        <p className="text-gray-600 mt-1">
          {filteredMessages.length} message{filteredMessages.length > 1 ? 's' : ''}
        </p>
      </div>

      <div className="card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un message..."
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Tous les statuts</option>
            <option value="unread">Non lus</option>
            <option value="read">Lus</option>
            <option value="replied">Répondus</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des messages */}
        <div className="lg:col-span-1 card p-0">
          <div className="divide-y divide-gray-200">
            {filteredMessages.map((message) => (
              <button
                key={message.id}
                onClick={() => setSelectedMessage(message)}
                className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                  selectedMessage?.id === message.id ? 'bg-primary-light' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {message.status === 'unread' ? (
                      <Mail className="h-4 w-4 text-status-error" />
                    ) : (
                      <MailOpen className="h-4 w-4 text-gray-400" />
                    )}
                    <span
                      className={`font-medium text-sm ${
                        message.status === 'unread' ? 'text-gray-900' : 'text-gray-600'
                      }`}
                    >
                      {message.email}
                    </span>
                  </div>
                  {getStatusBadge(message.status).variant && (
                    <Badge variant={getStatusBadge(message.status).variant} size="sm">
                      {getStatusBadge(message.status).label}
                    </Badge>
                  )}
                </div>
                <div
                  className={`text-sm mb-1 ${
                    message.status === 'unread' ? 'font-medium text-gray-900' : 'text-gray-600'
                  }`}
                >
                  {message.subject}
                </div>
                <div className="text-xs text-gray-500">
                  {formatDateTime(message.createdAt)}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Détail du message */}
        <div className="lg:col-span-2 card">
          {selectedMessage ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-heading font-semibold text-dark">
                    {selectedMessage.subject}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    De : {selectedMessage.email}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDateTime(selectedMessage.createdAt)}
                  </p>
                </div>
                <Badge variant={getStatusBadge(selectedMessage.status).variant}>
                  {getStatusBadge(selectedMessage.status).label}
                </Badge>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {selectedMessage.message}
                </p>
              </div>

              {selectedMessage.status !== 'replied' && (
                <div className="border-t border-gray-200 pt-4">
                  <textarea
                    rows={5}
                    placeholder="Écrire une réponse..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <div className="flex justify-end gap-3 mt-3">
                    <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                      Marquer comme lu
                    </button>
                    <button className="btn-primary flex items-center gap-2">
                      <Reply className="h-4 w-4" />
                      Répondre
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              Sélectionnez un message pour le consulter
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
