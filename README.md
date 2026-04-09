# Althea Systems - Backoffice

Backoffice de gestion pour la plateforme e-commerce Althea Systems spécialisée dans le matériel médical.

## 🚀 Stack Technique

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts

## 🎨 Charte Graphique

### Couleurs
- **Primary (Turquoise)**: `#00a8b5`
- **Primary Hover**: `#33bfc9`
- **Background Light**: `#d4f4f7`
- **Dark Blue**: `#003d5c`
- **Success**: `#10b981`
- **Warning**: `#F59E0B`
- **Error**: `#ef4444`

### Typographie
- **Titres**: Poppins Semibold
- **Corps**: Inter Regular

## 📦 Installation

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Lancer le serveur en nettoyant les caches Next/Turbo
npm run dev:clean

# Build pour la production
npm run build

# Build apres nettoyage complet des artefacts
npm run build:clean

# Nettoyer manuellement les caches de build
npm run clean

# Lancer en production
npm start
```

## 📁 Structure du Projet

```
src/
├── app/                    # Pages Next.js (App Router)
│   ├── (dashboard)/       # Groupe de routes pour le dashboard
│   │   ├── dashboard/     # Page tableau de bord
│   │   ├── products/      # Gestion des produits
│   │   ├── categories/    # Gestion des catégories
│   │   ├── users/         # Gestion des utilisateurs
│   │   ├── orders/        # Gestion des commandes
│   │   ├── invoices/      # Gestion des factures
│   │   ├── messages/      # Gestion des messages
│   │   └── settings/      # Paramètres
│   ├── layout.tsx         # Layout racine
│   └── globals.css        # Styles globaux
├── components/            # Composants React
│   ├── layout/           # Composants de layout (Sidebar, Header)
│   ├── dashboard/        # Composants du dashboard
│   └── ui/               # Composants UI réutilisables
├── lib/                  # Utilitaires et helpers
├── types/                # Types TypeScript
└── hooks/                # Custom React hooks
```

## 🔑 Fonctionnalités Principales

### Tableau de Bord
- ✅ Indicateurs clés (CA, commandes, alertes, messages)
- ✅ Graphique camembert (ventes par catégorie)
- ✅ Histogramme des ventes
- ✅ Actions rapides

### Gestion
- 📦 Produits (CRUD complet)
- 📂 Catégories
- 👥 Utilisateurs
- 🛒 Commandes
- 📄 Factures et avoirs
- 💬 Messages

## 🎯 Prochaines Étapes

1. Créer les pages de gestion des produits
2. Implémenter les formulaires CRUD
3. Connecter à l'API backend
4. Ajouter l'authentification
5. Gérer les uploads d'images
6. Implémenter les filtres et recherche
7. Ajouter la pagination

## 📝 Notes de Développement

- Suivre les principes SOLID
- Respecter la charte graphique
- Code propre et documenté
- Tests unitaires requis
- Performance < 100ms pour les recherches
