# Audit de conformite du backoffice Althea Systems

Source de reference: `backoffice-althea-systems.md`

## Synthese

Le backoffice est deja bien avance sur les pages metier principales, mais plusieurs exigences du cahier des charges restent partielles ou absentes. Les points les plus solides sont le dashboard, les listes Produits / Categories / Utilisateurs / Commandes / Factures / Messages, ainsi que les composants UI communs et la charte graphique appliquee globalement.

Les ecarts les plus importants concernent la securite imposee, la langue du backoffice, le carrousel d'accueil, et certains workflows metier avances comme le vrai drag and drop, l'historique commande avec auteur, et les exports Excel.

## Etat par domaine

### 1. Acces et securite

| Exigence | Etat | Commentaire |
|---|---|---|
| Authentification forte | Partiel | Le besoin est documente, mais pas enforce au niveau de l'interface. |
| 2FA requise | Partiel | Un toggle de 2FA existe dans les parametres, mais reste local et simule. |
| Backoffice uniquement en anglais | Manquant | L'interface reste largement en francais. |

### 2. Dashboard

| Exigence | Etat | Commentaire |
|---|---|---|
| 4 cards KPI | Presente | CA, commandes, ruptures, messages. |
| Pie chart ventes par categorie | Presente | Le dashboard affiche bien le graphique. |
| Actions rapides | Presente | Nouvelle commande, produit, messages. |

### 3. Produits

| Exigence | Etat | Commentaire |
|---|---|---|
| Tableau avec tri / recherche / pagination | Presente | Base solide deja en place. |
| Actions groupées | Presente | Selection multiple et actions sur la selection. |
| Export CSV / Excel | Partiel | Export CSV present, Excel absent. |
| Images en drag and drop | Manquant | Le flux est simule via URL locale. |
| Reorganisation images | Manquant | Pas de gestion reelle du drag and drop. |
| Image principale / suppression image | Manquant | Non implemente. |
| Detail produit dedie | Partiel | Detail accessible en modale, pas en vraie page. |

### 4. Categories

| Exigence | Etat | Commentaire |
|---|---|---|
| Tableau / tri / recherche | Presente | Fonctionnel. |
| Slug SEO | Presente | Champ slug disponible. |
| Drag and drop pour reorganisation | Manquant | Non present. |
| Detail categorie avec produits associes | Manquant | Pas de vraie page detail dediee. |

### 5. Utilisateurs

| Exigence | Etat | Commentaire |
|---|---|---|
| Tableau avec tri / recherche | Presente | OK. |
| Statuts actifs / inactifs / attente | Presente | OK, avec archivage local en plus. |
| Liste des adresses de facturation | Manquant | Non visible dans la liste actuelle. |
| Envoyer un mail | Presente | Action disponible. |
| Reinitialiser le mot de passe | Presente | Simule localement. |
| Desactiver / supprimer | Presente | Present avec confirmation. |

### 6. Commandes

| Exigence | Etat | Commentaire |
|---|---|---|
| Tableau avec tri / recherche / filtres | Presente | OK. |
| Statut de commande et paiement | Presente | OK. |
| Detail commande | Presente | Modale detail disponible. |
| Historique avec date et utilisateur responsable | Partiel | Timeline presente, mais pas d'auteur clairement journalise. |

### 7. Factures et avoirs

| Exigence | Etat | Commentaire |
|---|---|---|
| Liste factures avec tri / recherche | Presente | OK. |
| Telechargement PDF | Presente | Corrige et professionnalise. |
| Renvoi email | Presente | Present via action UI. |
| Modification facture | Presente | Formulaire local disponible. |
| Suppression -> avoir automatique | Presente | Avoir genere localement. |
| Liste des avoirs | Presente | Vue dediee dans la page. |
| Export PDF avoir | Presente | Gabarit PDF dedie. |

### 8. Messages et chatbot

| Exigence | Etat | Commentaire |
|---|---|---|
| Messages contact visibles | Presente | Liste support presente. |
| Reponse / fermeture / reouverture | Presente | Flux support complet cote front. |
| Chatbot consigne | Partiel | Pas de vrai workflow chatbot distinct. |
| Escalade vers humain avec notification | Manquant | Non visible dans l'implementation actuelle. |

### 9. Carrousel d'accueil

| Exigence | Etat | Commentaire |
|---|---|---|
| Gestion carrousel 3 slides max | Manquant | Aucune route ou vue dediee. |
| Upload, ordre, image principale, suppression | Manquant | Non implemente. |
| Editeur de texte sous le carrousel | Manquant | Non implemente. |

## Points forts actuels

- Le backoffice est deja bien structure avec Next.js, composants reutilisables et pages metier coherentes.
- La charte graphique est appliquee globalement au shell et aux composants communs.
- Le rendu PDF des factures et avoirs est propre et exploitable.
- Les pages Produits, Categories, Utilisateurs, Commandes et Messages ont deja une vraie logique fonctionnelle, pas seulement des maquettes.

## Ecarts prioritaires

1. Rendre la securite conforme: 2FA obligatoire et vraie contrainte d'acces.
2. Basculer l'interface admin en anglais uniquement.
3. Ajouter la gestion du carrousel d'accueil.
4. Completer les workflows produits et categories: upload images, drag and drop, image principale, reorder.
5. Ajouter l'historique commande avec auteur et un vrai detail metier dedie si besoin.
6. Prevoir un export Excel en plus du CSV.
7. Formaliser l'escalade chatbot / humain si cette exigence est maintenue.

## Conclusion

Le projet est sur une bonne base de backoffice frontend, mais il n'est pas encore totalement aligne avec le cahier des charges. Les manques sont surtout sur les exigences avancees et sur la conformite stricte de l'admin, pas sur la structure generale.

Si tu veux, l'etape suivante peut etre de transformer ce rapport en plan d'actions priorise, avec une liste courte des correctifs a implementer en premier.