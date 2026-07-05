# Finance Manager - Monorepo

App di gestione finanziaria con logica condivisa tra web e mobile.

## 📦 Struttura Monorepo

```
Finance Manager/
├── packages/
│   ├── shared/          # 🔄 Logica di business condivisa
│   │   ├── domain/      # Account, Money, Transaction
│   │   ├── ports/       # Interfacce repository
│   │   └── utils/       # Utility functions
│   ├── web/             # 🌐 App web (React + Vite)
│   └── mobile/          # 📱 App mobile (React Native + Expo)
├── server/              # 🖥️ Backend API (Express + PostgreSQL)
└── package.json         # Root workspace configuration
```

## 🚀 Setup Completo

### 1. Installazione Dipendenze

```bash
# Installa tutte le dipendenze del monorepo
npm install
```

### 2. Avvia Backend + Web

```bash
# Avvia sia il server che il frontend
npm run dev:all
```

### 3. Avvia Mobile App

```bash
# In un altro terminale
cd packages/mobile
npm start

# Scansiona il QR code con Expo Go sul tuo smartphone
```

## 📱 Come usare l'app da iPhone

### Metodo 1: Expo Go (Sviluppo)

1. **Installa Expo Go** da App Store
2. **Avvia il server mobile:**
   ```bash
   cd packages/mobile
   npm start
   ```
3. **Scansiona il QR code** con Camera o Expo Go
4. L'app si aprirà in Expo Go

### Metodo 2: Build Nativa (Produzione)

```bash
cd packages/mobile

# Installa EAS CLI
npm install -g eas-cli

# Login
eas login

# Build per iOS
eas build --platform ios --profile production

# Dopo il build, scarica l'IPA e installalo con TestFlight
```

## 🔧 Configurazione

### Backend (.env nella root)

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/finance_manager
VITE_API_URL=http://localhost:3001/api
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key
CLERK_SECRET_KEY=sk_test_your_key
```

### Mobile (packages/mobile/.env)

```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key
```

## 📦 Packages

### @finance-manager/shared

Logica di business condivisa al 100% tra web e mobile:

- **Domain Models**: `Account`, `Money`, `Transaction`
- **Ports**: `TransactionRepository` interface
- **Utils**: Funzioni utility per validazione e formatting

```typescript
// Esempio di uso in web
import { Money, Transaction } from '@finance-manager/shared';

// Esempio di uso in mobile
import { Money, Transaction } from '@finance-manager/shared';
```

### Vantaggi del Monorepo

✅ **Zero Duplicazione**: Una sola implementazione di `Money`, `Transaction`, ecc.
✅ **Type Safety**: TypeScript condiviso tra tutti i progetti
✅ **Testing Centralizzato**: Test della logica di business una sola volta
✅ **Sincronizzazione Automatica**: Modifiche a `shared` si riflettono ovunque

## 🏗️ Architettura

### Hexagonal Architecture (Ports & Adapters)

```
┌─────────────────────────────────────────┐
│         Domain Layer (shared)           │
│  Account, Money, Transaction, Utils     │
└─────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│      Ports (shared interfaces)          │
│     TransactionRepository               │
└─────────────────────────────────────────┘
              │
    ┌─────────┴─────────┐
    ▼                   ▼
┌─────────┐       ┌─────────────┐
│   Web   │       │   Mobile    │
│ Adapter │       │   Adapter   │
│Postgres │       │   SQLite    │
└─────────┘       └─────────────┘
```

### Web App
- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Express + PostgreSQL + Drizzle ORM
- **Auth**: Clerk
- **PWA**: Service Worker + Manifest

### Mobile App
- **Framework**: React Native + Expo SDK 54
- **Storage**: SQLite (offline-first)
- **Auth**: Clerk Expo
- **Navigation**: React Navigation
- **UI**: React Native components

## 🛠️ Comandi Utili

### Root (tutti i progetti)

```bash
npm install              # Installa dipendenze per tutti i packages
npm run dev:all         # Avvia web + server
```

### Web

```bash
npm run dev             # Vite dev server (http://localhost:5173)
npm run build           # Build per produzione
npm run test            # Jest tests
npm run test:coverage   # Coverage report
```

### Mobile

```bash
cd packages/mobile
npm start               # Avvia Expo
npm run android         # Apri su Android emulator
npm run ios            # Apri su iOS simulator (solo macOS)
```

### Backend

```bash
npm run server          # Avvia Express server (http://localhost:3001)
npm run db:migrate      # Esegui migrazioni
npm run db:seed         # Seed database
npm run db:studio       # Drizzle Studio UI
```

## 🧪 Testing

```bash
# Test web app
npm run test

# Test coverage
npm run test:coverage

# Test mobile (TODO)
cd packages/mobile
npm test
```

## 📱 Deploy

### Web App

**Vercel** (Raccomandato):
```bash
npm run build
vercel --prod
```

**Netlify**:
```bash
npm run build
netlify deploy --prod
```

### Mobile App

**EAS Build** (Expo):
```bash
cd packages/mobile
eas build --platform all --profile production
eas submit --platform all
```

### Backend

**Railway**, **Render**, **Fly.io**:
```bash
# Deploy automatico con git push
git push railway main
```

## 📚 Documentazione

- [Web App Docs](./docs/)
- [Mobile App Docs](./packages/mobile/README.md)
- [Shared Package](./packages/shared/)
- [Architecture](./docs/03-architecture.md)
- [Database Schema](./docs/04-database-schema.md)

## 🤝 Contribuire

1. Fork il progetto
2. Crea il tuo branch: `git checkout -b feature/amazing-feature`
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Apri una Pull Request

## 📄 Licenza

Vedi [LICENSE](./LICENSE) e [LICENSE-COMMERCIAL.md](./LICENSE-COMMERCIAL.md)

## 🐛 Bug e Richieste

Apri un issue su GitHub per bug reports o feature requests.

---

**Made with ❤️ using React, React Native, and TypeScript**
