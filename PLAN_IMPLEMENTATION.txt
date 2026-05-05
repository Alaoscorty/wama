Plan d'implémentation - Migration Firebase + Features Clients/Commerçants/Livreur (Confirmé - Paiement sécurisé)

## Phases Structure Travail

**PHASE 1 : Firebase Migration (Auth + Core Services)**

- Migrer AuthContext → Firebase Auth (email/phone/reset/roles)
- services/firestore.ts central (users/shops/products/orders/payments)
- Remplacer api.ts mocks → Firestore queries
- Structure : users (role/badges/avertissements), shops (isOpen), products (shopId/isAvailable), orders (status/paid/driverId)
- Firestore rules sécurisées rôles
- Intégration paiement sécurisé (Stripe/Mobile Money)

**PHASE 2 : Clients**

- explore : query produits available + shops.isOpen, search/filter dynamique
- product/[id] : Détails, paiement obligatoire → create order paid (payment service)
- order/[id] : Tracking, confirmation réception → notify merchant/driver
- Share produit (expo-sharing)
- orders list dynamique

**PHASE 3 : Commerçants**

- dashboard : Stats dynamique (ventes/clients/commandes/revenus)
- add-product : CRUD + upload Storage
- products : Liste/modif/suppr/active
- orders : Confirm/refuse → refund auto + notification
- analytics : Graphs + recommandations (best sellers/horaires)
- edit-store : Modifier/fermer boutique → notify clients/drivers
- badges/boost : Paiement badges/promos

**PHASE 4 : Livreur**

- profile : Stats dynamique (score/avertissements)
- orders : Accept (atomic delete others)/refuse/timer 20min/annulation auto/avertissements
- earnings : Solde live/historique/retrait payment
- map : Orders acceptées/contact
- Badges auto (100/250/400/1000 commandes)

**PHASE 5 : Global**

- Payment sécurisé toutes transactions (badges/boost/orders/remboursements)
- Notifications listeners
- Leaderboard/parrainage/missions/bonus
- Admin extensions

**STATUT ACTUEL (rappel)**

- Icônes tabs fixées
- Admin layout/services/dashboard OK
- AuthContext mock
- api.ts mocks → ready migration

**Fichiers Dépendants :**

- services/firestore.ts, services/payment.ts (Stripe/Mobile Money)
- Update hooks useStore/useOrders
- AuthContext migrate

**Followup :**

1. `npx expo install firebase @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore @stripe/stripe-react-native expo-sharing`

2. Test auth/orders/payment
3. Firestore rules deploy

**Début Phase 1** après confirmation.

utilise les clés qui sont dans mon fichier .env pour me faire l'authentifaction utilisateurs en cre&nt de vrai utilisateurs . Ensuite tu onnectera les tableaux de bord à la base de données firestore. le tableau de bord affichera des informations spécifiques à l'utilisateur connecté en fonction de son role. les données sur les utilisateurs, les transactions, les commandes, les achats, la track, etc seront désormais réels et non plus statiques.