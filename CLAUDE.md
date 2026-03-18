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

# iOS dependencies (after cloning or adding native deps)
bundle exec pod install
```

> After adding new native packages, run `bundle exec pod install` in the `ios/` directory.

## Architecture Overview

**Hisobda** is a personal expense tracking app (offline-only, no backend). All data is stored locally via SQLite (`@op-engineering/op-sqlite`, database file: `hisobda_v2.db`).

### Navigation

Three-tier stack rooted in `App.tsx`, which conditionally renders based on `AuthContext.isLoggedIn`:

- **AuthNavigator** (native stack): Login → Register
- **MainNavigator** (native stack): wraps TabNavigator + modal screens (Profile, Language)
- **TabNavigator** (bottom tabs): Home | AddExpense (floating FAB) | Statistics

### State Management

Context API only — no Redux/Zustand. A single `AuthContext` (`src/context/AuthContext.tsx`) manages global auth state (`isLoggedIn`, `user`, `isLoadingAuth`) and exposes `register()`, `login()`, `logout()`.

Screen-level state lives in custom hooks (`use*Screen.ts` files colocated with each screen). Hooks use `useFocusEffect` to refresh data on screen focus.

### Database Layer

All DB logic lives in `src/database/`:
- `db.ts` — initialization and migrations
- `userService.ts` — `createUser()`, `getFirstUser()`, `deleteAllUsers()`
- `transactionService.ts` — `addTransaction()`, `getTransactions()`, `getTransactionsByPeriod()`

Schema: `users(id, firstName, familyName, createdAt)` and `transactions(id, userId, type, categoryId, categoryName, amount, note, date, createdAt)`.

### Authentication

Local-only: registration writes a user row to SQLite; login reads the first user. There is no password or session token. Firebase packages are installed but not yet integrated into the auth flow.

### Internationalization

`i18next` + `react-i18next` with locale files at `src/i18n/locales/{en,ru,uz}.json`. The locale files are currently empty — the UI displays Uzbek strings inline. When adding new user-visible strings, add them to all three locale files.

### Key Libraries

| Purpose | Library |
|---|---|
| Navigation | `@react-navigation/native`, `native-stack`, `bottom-tabs` |
| SQLite | `@op-engineering/op-sqlite` |
| Icons | `phosphor-react-native` |
| Charts | `react-native-gifted-charts` |
| i18n | `i18next`, `react-i18next`, `react-native-localize` |
| Gradients | `react-native-linear-gradient` |

### Expense Categories

Six hardcoded categories defined in `src/utils/categoryHelpers.ts`: Produktlar, Transport, Avqat, Kommunal, Ijara, Boshqa.
