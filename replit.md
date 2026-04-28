# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### `artifacts/smartsave` — SmartSave (Expo mobile app)

Food-expiration tracker built with Expo Router. Features 5 tabs (Home, Alerts, Add, Stats, Settings) plus an item detail screen.

- **Storage**: `expo-sqlite` on iOS/Android via `database/foodService.ts`. On web, Metro picks up `database/foodService.web.ts` which uses AsyncStorage so the preview works without a wasm bundle. Both files share the same exported API (`getAllItems`, `insertItem`, `updateItem`, `deleteItem`, `deleteAll`, `markStatus`) and the same `FoodItem` / `NewFoodItem` types.
- **State**: `context/FoodContext.tsx` wraps the storage layer; `context/ThemeContext.tsx` handles light/dark/system theme with AsyncStorage persistence.
- **UI**: components in `components/` (FoodCard, SearchBar, CategoryChips, StatCard, SimplePieChart with `react-native-svg`, etc.); palette in `constants/colors.ts`; categories + Feather icons in `utils/categories.ts`.
- **Tab bar**: `app/(tabs)/_layout.tsx` uses NativeTabs (SF symbols) when liquid-glass is available and falls back to a Classic Tabs implementation everywhere else.
- README at `artifacts/smartsave/README.md`.
