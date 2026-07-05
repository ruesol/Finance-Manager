# React Native Mobile App

App mobile nativa per Finance Manager costruita con React Native + Expo.

## 🚀 Quick Start

### Prerequisiti
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app sul tuo smartphone ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Installazione

```bash
# Dalla root del progetto
npm install

# Avvia l'app mobile
cd packages/mobile
npm start
```

### Testare su Smartphone

1. **Avvia il server Expo:**
   ```bash
   npm start
   ```

2. **Scansiona il QR code:**
   - **iOS**: Apri Camera e scansiona il QR
   - **Android**: Apri Expo Go e scansiona il QR

3. **L'app si aprirà in Expo Go!**

## 📱 Funzionalità

- ✅ **Storage Offline**: SQLite per salvare transazioni localmente
- ✅ **Autenticazione**: Clerk per sincronizzare con l'app web
- ✅ **Navigation**: Stack navigator per navigare tra schermate
- ✅ **Domain Logic Condiviso**: Riutilizza `Account`, `Money`, `Transaction` dall'app web
- ✅ **UI Nativa**: Componenti React Native ottimizzati per mobile

## 🏗️ Architettura

```
packages/mobile/
├── App.tsx                      # Entry point con Clerk e Navigation
├── src/
│   ├── adapters/
│   │   └── SQLiteTransactionRepository.ts  # Implementazione SQLite
│   ├── context/
│   │   └── ServiceContext.tsx             # Dependency injection
│   ├── navigation/
│   │   └── AppNavigator.tsx               # Stack navigation
│   └── screens/
│       ├── HomeScreen.tsx                 # Dashboard con transazioni
│       └── AddTransactionScreen.tsx       # Form nuova transazione
```

## 🔧 Configurazione Clerk

Per abilitare l'autenticazione:

1. Vai su [Clerk Dashboard](https://dashboard.clerk.com)
2. Crea un'applicazione mobile o usa quella esistente
3. Copia la **Publishable Key**
4. Crea `.env` in `packages/mobile`:
   ```env
   EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
   ```

5. Riavvia Expo: `npm start`

## 📦 Dipendenze Principali

- **Expo SDK 54**: Framework per React Native
- **@finance-manager/shared**: Logica di business condivisa
- **expo-sqlite**: Database locale
- **@clerk/clerk-expo**: Autenticazione
- **@react-navigation/native**: Navigazione
- **React Native 0.81**: Framework UI nativo

## 🧪 Testing

```bash
# Test dell'app in Expo Go
npm start

# Build per produzione (richiede account Expo)
npx eas build --platform android
npx eas build --platform ios
```

## 📱 Build per Store

### Android (APK/AAB)

```bash
# Installa EAS CLI
npm install -g eas-cli

# Login
eas login

# Configura il progetto
eas build:configure

# Build APK per test
eas build --platform android --profile preview

# Build AAB per Google Play
eas build --platform android --profile production
```

### iOS (IPA)

```bash
# Build per TestFlight
eas build --platform ios --profile production

# Richiede account Apple Developer ($99/anno)
```

## 🔄 Sincronizzazione con Backend

L'app usa SQLite per storage locale. Per sincronizzare con il backend:

1. **Opzione A**: Usa l'API esistente (`http://TUO_IP:3001/api`)
2. **Opzione B**: Implementa un adapter ibrido che usa SQLite offline e sincronizza quando online

## 📝 TODO

- [ ] Implementare sincronizzazione offline/online
- [ ] Aggiungere gestione account
- [ ] Aggiungere gestione categorie
- [ ] Implementare grafici e statistiche
- [ ] Aggiungere supporto foto ricevute
- [ ] Notifiche push per promemoria budget

## 🐛 Debug

### Expo Go non si connette

```bash
# Verifica che PC e smartphone siano sulla stessa rete WiFi
# Usa tunnel se hai problemi:
npx expo start --tunnel
```

### Errori TypeScript

```bash
# Pulisci la cache
npx expo start --clear
```

## 📄 Licenza

Stessa licenza del progetto principale.
