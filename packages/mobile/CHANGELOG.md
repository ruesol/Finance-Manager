# Mobile App — Changelog

## [1.1.0] — 2026-06-16

### Sommario

Refactoring e ampliamento della mobile app Expo. Partendo dalla base abbozzata (2 schermate, userId e accountId hardcoded), sono stati aggiunti navigazione a tab, gestione completa dei conti, schermata statistiche, dettaglio transazione e un sistema di tema coerente con la web app.

---

### Nuovi file

#### `src/theme/index.ts`
Sistema di design token centralizzato (colori, spaziature, raggi, tipografia, ombre).
**Motivazione**: la web app usa Tailwind v4 con token CSS in `index.css`; sul lato mobile non esiste Tailwind, quindi i token sono stati estratti come costanti TypeScript. Usati da tutti i componenti — nessun colore o dimensione è più hardcoded nei file schermata.

#### `src/ports/AccountRepository.ts`
Porta (interfaccia) per la gestione dei conti seguendo il pattern Hexagonal Architecture già usato da `TransactionRepository`.
**Motivazione**: il dominio `Account` esisteva già (`src/domain/Account.ts`) ma mancava la porta corrispondente. L'aggiunta completa il layer domain→port→adapter per le entità principali.

#### `src/adapters/SQLiteAccountRepository.ts`
Implementazione SQLite della porta `AccountRepository`. Crea la tabella `accounts` nello stesso database `financeManager.db` già usato da `SQLiteTransactionRepository`.
**Nota tecnica**: usa lo stesso pattern `ensureInitialized()` del repository transazioni per inizializzazione lazy. I metodi `update` e `delete` usano `SQLiteBindValue[]` per compatibilità con l'API expo-sqlite.

#### `src/screens/AccountsScreen.tsx`
Lista conti con saldo aggregato in header, possibilità di navigare a `EditAccount` (tap) e conferma di eliminazione (long press).

#### `src/screens/AddAccountScreen.tsx`
Form di creazione conto con selezione tipo (Checking / Savings / Wallet / Investment / CreditCard), saldo iniziale e valuta.

#### `src/screens/EditAccountScreen.tsx`
Form di modifica conto. Carica i dati esistenti tramite `accountRepository.getById` e li pre-popola nei campi.

#### `src/screens/TransactionDetailScreen.tsx`
Vista dettaglio di una transazione: importo in evidenza, metadati (conto, data, categoria), info tecniche (ID, timestamp), azione di eliminazione.

#### `src/screens/StatsScreen.tsx`
Statistiche finanziarie con:
- selettore periodo (mese / trimestre / anno)
- card riassuntive entrate/uscite/saldo
- mini bar chart degli ultimi 6 mesi (barre proporzionali calcolate in JS puro, senza librerie esterne)
- breakdown spese per categoria con barra di percentuale

#### `src/screens/SettingsScreen.tsx`
Impostazioni app: valuta predefinita, lingua (IT/EN), dark mode (switch), notifiche (switch), informazioni sulla versione e stack.

---

### File modificati

#### `src/domain/Money.ts`
Aggiunti i metodi `add()`, `subtract()`, `getAmount()`, `getCurrency()`, `format()` per allinearsi alla versione `packages/shared/src/domain/Money.ts`.
**Motivazione**: `Account.ts` del dominio mobile chiamava `balance.add(...)`, `balance.subtract(...)`, `balance.getAmount()` — metodi assenti nella versione mobile semplificata. Questo causava un errore runtime al momento dell'uso. La versione mobile rimane non-strict sull'intero (a differenza di `shared` che impone integer-only per i cents): il mobile usa valori in unità maggiori (€10.50) invece di cents (1050) per semplicità di I/O con l'utente.

#### `src/context/ServiceContext.tsx`
Aggiunto `accountRepository: AccountRepository` al contesto. Le istanze dei repository sono spostate fuori dal componente `ServiceProvider` (a livello di modulo) per evitare ri-istanziazioni ad ogni render.
**Motivazione**: istanziare `SQLiteTransactionRepository` ad ogni render del provider significava aprire una nuova connessione al database SQLite ad ogni aggiornamento del contesto — comportamento corretto solo se si usa `useMemo`, ma pericoloso senza. Spostare le istanze a livello modulo garantisce un'unica connessione per lifetime dell'app.

#### `src/navigation/AppNavigator.tsx`
Riscritta completamente. Aggiunta navigazione a tab (`createBottomTabNavigator`) con 4 tab: Dashboard, Conti, Statistiche, Impostazioni. Il navigator a stack (`createNativeStackNavigator`) diventa il wrapper esterno che gestisce le schermate modali (AddTransaction, TransactionDetail, AddAccount, EditAccount).
**Stack aggiunto**: `@react-navigation/bottom-tabs@^7.3.0` in `package.json`.

#### `src/screens/HomeScreen.tsx`
- Rimosso il `userId` hardcoded duplicato (centralizzato come costante `TEST_USER_ID`)
- Saldo calcolato dagli account reali invece che dalle sole transazioni
- Aggiunto breakdown mensile entrate/uscite nell'header
- `useFocusEffect` al posto di `useEffect` per ricaricare i dati ogni volta che la schermata torna in primo piano
- Navigazione al dettaglio transazione e alla creazione di nuova transazione
- `RefreshControl` per pull-to-refresh

#### `src/screens/AddTransactionScreen.tsx`
- Aggiunta selezione del conto reale (caricato da `accountRepository.getAll()`) tramite chip orizzontali
- Rimosso l'`accountId: 'default-account'` hardcoded
- Avviso visibile se non ci sono conti creati
- Importo con font grande centrato per input più ergonomico su mobile

#### `packages/mobile/package.json`
Aggiunta dipendenza `@react-navigation/bottom-tabs@^7.3.0`.

---

### Scelte architetturali rispettate

| Principio | Come rispettato |
|-----------|----------------|
| DDD / Hexagonal | Aggiunto `AccountRepository` (port) + `SQLiteAccountRepository` (adapter) speculare a quanto già fatto per `Transaction` |
| Nessun state manager esterno | Solo `useState`, `useEffect`, `useFocusEffect` — zero Redux/Zustand/MobX |
| TypeScript strict | Nessun `any` nei file nuovi; tipizzazione esplicita per tutti i parametri e i return type |
| Shared domain | Il dominio `Account`, `Money`, `Transaction` rimane in `src/domain/` — identico a quanto già strutturato |
| Separazione concerns | Le schermate non contengono logica di business: delegano tutto ai repository tramite `useServices()` |

---

### Note per sviluppi futuri

- **userId hardcoded**: `TEST_USER_ID = 'test-user-123'` è ancora hardcoded in HomeScreen, AddTransactionScreen e TransactionDetailScreen. Quando verrà integrato Clerk per il mobile, basterà sostituire questa costante con il valore proveniente dall'hook di autenticazione.
- **Sync backend**: `HybridTransactionRepository` è già scritto ma non usato. `ServiceContext` usa ancora `SQLiteTransactionRepository` direttamente. Quando il backend sarà stabile, basterà sostituire l'istanza in `ServiceContext.tsx`.
- **Categorie**: la schermata `AddTransactionScreen` non offre ancora la selezione categoria perché la tabella `categories` non è presente nel DB SQLite mobile. Va aggiunto un `SQLiteCategoryRepository` prima di esporre il selettore.
- **Dark mode**: il token `darkMode` in `SettingsScreen` è uno state locale — non propaga ancora il tema al resto dell'app. Per attivarlo occorre un `ThemeContext` analogo al `SettingsContext` della web app.
