# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start Metro bundler
yarn start

# Run on device/simulator
yarn ios
yarn android

# Lint
yarn lint

# Tests
yarn test

# iOS dependencies (after cloning or adding native native deps)
bundle exec pod install
```

> After adding new native packages, run `bundle exec pod install` in the `ios/` directory.

## Architecture Overview

**Hisobda** is a personal expense tracking app. Data is stored locally via SQLite (`@op-engineering/op-sqlite`, database file: `hisobda_v2.db`). A sync queue infrastructure exists for future backend integration but is not yet wired to a live server.

### Navigation

Three-tier stack rooted in `App.tsx`, which conditionally renders based on `AuthContext.isLoggedIn`:

- **AuthNavigator** (native stack): Login → OTP → Register
- **MainNavigator** (native stack): wraps TabNavigator + modal screens (Profile, Language, Savings)
- **TabNavigator** (bottom tabs): Home | Add (floating FAB — renders AddScreen) | Statistics

The Add tab hosts `AddScreen`, which owns an `activeTab` state and renders either `AddExpenseScreen` or `AddIncomeScreen` based on a tab switcher.

### State Management

Context API only — no Redux/Zustand. Three providers wrap the app:

- **`AuthContext`** (`src/context/AuthContext.tsx`) — `isLoggedIn`, `user`, `isLoadingAuth`; exposes `register()`, `login()`, `logout()`
- **`NetworkContext`** (`src/context/NetworkContext.tsx`) — `isConnected` via `@react-native-community/netinfo`
- **`SyncContext`** (`src/context/SyncContext.tsx`) — `pendingCount`, `isSyncing`, `lastSyncAt`, `triggerSync()`; auto-fires sync when connectivity is restored

Screen-level state lives in custom hooks (`use*Screen.ts` files colocated with each screen). Hooks use `useFocusEffect` to refresh data on screen focus.

### Database Layer

All DB logic lives in `src/database/`. `getDb()` in `db.ts` is a singleton that initializes tables and runs migrations on first call.

**Schema (4 tables):**
- `users(id, uuid, firstName, familyName, createdAt)`
- `transactions(id, uuid, userId, type, categoryId, categoryName, amount, note, date, createdAt)` — `type` is `'expense'` or `'income'`
- `savings(id, uuid, userId, amount, fromMonth, note, createdAt)` — monthly savings transfers
- `sync_queue(id, tableName, recordId, recordUuid, action, payload, status, retryCount, createdAt, syncedAt)`

**Service files:**
- `userService.ts` — `createUser()`, `getFirstUser()`, `deleteAllUsers()`
- `transactionService.ts` — `addTransaction()`, `addIncome()`, `getTransactions()`, `getTransactionsByPeriod()`, `getExpensesByPeriod()`, `getIncomeByPeriod()`
- `savingsService.ts` — `addToSavings()`, `getTotalSavings()`, `getSavingsHistory()`, `getSavingsTransferStatus()`, `autoTransferToSavings()`, `confirmTransferToSavings()`, `manualTransferToSavings()`
- `syncQueueService.ts` — `enqueueSync()`, `getPendingItems()`, `markSynced()`, `markFailed()`, `getPendingCount()`, `clearSyncedItems()`
- `syncManager.ts` — `configureSyncManager()`, `processQueue()` (no-ops until a backend URL is configured)

Every write (transaction, income, savings) calls `enqueueSync()` immediately after the SQLite insert so the record is queued for eventual backend sync.

### Savings Feature

`savingsService.ts` handles a "piggy bank" (`sandiq`) that accumulates monthly balance carry-overs. The transfer logic has three states (`TransferStatus`):
- `'none'` — not applicable (already transferred or balance ≤ 0)
- `'ask'` — days 8–9 of the month: prompt the user
- `'auto'` — day 10+: transfer automatically on next app open

### Authentication

Local-only: registration writes a user row to SQLite; login reads the first user. No password or session token. Firebase packages are installed but not yet integrated into the auth flow.

### Internationalization

`i18next` + `react-i18next` with locale files at `src/i18n/locales/{en,ru,uz}.json`. When adding new user-visible strings, add them to all three locale files. The UI currently uses `t()` calls throughout, but many locale files still have gaps — inline Uzbek strings exist in some components.

### Expense & Income Categories

Hardcoded in `src/utils/categoryHelpers.ts`:
- **Expense** (`CATEGORIES`, ids `1`–`6`): Produktlar, Transport, Avqat, Kommunal, Ijara, Boshqa
- **Income** (`INCOME_CATEGORIES`, ids `i1`–`i4`): Oylik, Bonus, Freelance, Boshqa daromad

### Key Libraries

| Purpose | Library |
|---|---|
| Navigation | `@react-navigation/native`, `native-stack`, `bottom-tabs` |
| SQLite | `@op-engineering/op-sqlite` |
| Icons | `phosphor-react-native` |
| Charts | `react-native-gifted-charts` |
| i18n | `i18next`, `react-i18next`, `react-native-localize` |
| Gradients | `react-native-linear-gradient` |
| Network | `@react-native-community/netinfo` |
