'use client'

import Link from 'next/link'
import { Plus, Package, MessageSquare } from 'lucide-react'

const actions = [
  {
    name: 'Nouvelle commande',
    href: '/orders/new',
    icon: Plus,
    color: 'bg-primary hover:bg-primary-hover',
  },
  {
    name: 'Ajouter un produit',
    href: '/products/new',
    icon: Package,
    color: 'bg-status-success hover:bg-status-success/90',
  },
  {
    name: 'Voir les messages',
    href: '/messages',
    icon: MessageSquare,
    color: 'bg-dark hover:bg-dark/90',
  },
]

export default function QuickActions() {
  return (
    <div className="card">
      <h2 className="text-lg font-heading font-semibold text-dark mb-4">
        Actions rapides
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actions.map((action) => (
          <Link
            key={action.name}
            href={action.href}
            className={`${action.color} text-white p-4 rounded-lg flex items-center gap-3 transition-colors duration-200`}
          >
            <action.icon className="h-5 w-5" />
            <span className="font-medium">{action.name}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
