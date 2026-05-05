# Backend Firebase (Auth/Firestore/Storage/Functions)

Ce projet avait déjà le frontend. Ce dossier ajoute un backend Firebase complet:

- **Firestore**: règles (`firestore.rules`) + indexes (`firestore.indexes.json`)
- **Storage**: règles (`storage.rules`)
- **Cloud Functions**: `functions/src/index.ts`
  - `verifySecurityAnswers` (callable)
  - `resetPasswordWithSession` (callable)
  - `hashSecurityAnswersOnUserWrite` (trigger) : transforme `securityAnswers[]` en `securityAnswersHash[]` + `securitySalt`

## Collections utilisées par l'app

- `users/{uid}`
- `shops/{shopId}` (la UI lit `shops` directement)
- `products/{productId}`
- `orders/{orderId}`
- `drivers/{driverId}`
- `messages/{messageId}`
- `notifications/{notificationId}`
- `wallets/{txId}`

## Déploiement

Pré-requis: Firebase CLI installé (`firebase-tools`) et accès au projet `wama-market`.

Depuis la racine du repo:

```bash
firebase login
firebase use wama-market

firebase deploy --only firestore:rules,firestore:indexes,storage
firebase deploy --only functions

Ici une erreur s'est afficher PS C:\Users\creationapplication\Appliconfirmer\Arefait\reussit\wama> firebase deploy --only functions

=== Deploying to 'wama-market'...

i  deploying functions
i  functions: preparing codebase default for deployment
i  functions: ensuring required API cloudfunctions.googleapis.com is enabled...
i  functions: ensuring required API cloudbuild.googleapis.com is enabled...
i  artifactregistry: ensuring required API artifactregistry.googleapis.com is enabled...
!  functions: missing required API cloudfunctions.googleapis.com. Enabling now...
!  functions: missing required API cloudbuild.googleapis.com. Enabling now...
!  artifactregistry: missing required API artifactregistry.googleapis.com. Enabling now...

Error: Your project wama-market must be on the Blaze (pay-as-you-go) plan to complete this command. Required API cloudbuild.googleapis.com can't be enabled until the upgrade is complete. To upgrade, visit the following URL:

https://console.firebase.google.com/project/wama-market/usage/details
donc je dois Solution 1 (officielle)

Tu dois upgrader ton projet vers le plan Blaze

👉 Va ici :
https://console.firebase.google.com/project/wama-market/usage/details

Puis :

clique sur "Upgrade"
ajoute une carte bancaire
```

## Secrets / clés à configurer

### FedaPay (OBLIGATOIRE pour paiement réel)

Les Cloud Functions utilisent `FEDAPAY_SECRET_KEY` pour vérifier les transactions.

```bash
firebase functions:secrets:set FEDAPAY_SECRET_KEY
firebase deploy --only functions
```

### Google Maps (OBLIGATOIRE pour la carte)

- Ajouter la clé dans `.env` / `.env.local`:

```bash
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=VOTRE_CLE_GOOGLE_MAPS
```

- La clé est injectée dans `app.json` (Android + iOS).
- Après modification, rebuild l’app (Expo prebuild/EAS si nécessaire).

## Emulateurs (local)

```bash
cd functions
npm run build
firebase emulators:start --only functions,firestore
```

## Notes sécurité importantes

- **Reset mot de passe**: le frontend passe par des Cloud Functions (session courte) au lieu d'un `updatePassword()` local.
- **Questions de sécurité**: les réponses ne restent pas en clair; elles sont **hachées côté serveur** au premier write de l'utilisateur.
- **Admin**: les règles utilisent `request.auth.token.admin == true` (custom claims). À activer via Admin SDK pour tes comptes admin.

Pour la gestion de l'update d'abord faire l'installation de expo-update ensuite faire

```bash
eas update:configure
```

Ensuite

```bash
eas update --channel production --message "entrer un message"
```
Pour finaliser :

firebase deploy --only firestore:rules
Ctrl+C + npx expo start --clear