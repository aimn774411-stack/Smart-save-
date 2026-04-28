# SmartSave 🌱

A modern food expiration tracker mobile app that helps you reduce food waste by tracking expiry dates of groceries and surfacing items that need to be eaten soon.

> Built with React Native (Expo) and SQLite for local-first persistence.

---

## ✨ Features

- **Dashboard** — every tracked item at a glance with category, expiry date, and days remaining
- **Search & filter** — find items by name or filter by category
- **Add Food** — name, category picker, purchase date, expiry date with quick-add presets, and optional photo
- **Expiring Soon** — dedicated alerts tab that highlights items needing attention with red/orange status badges
- **Statistics** — total tracked, consumed, wasted, money saved, and a category pie chart
- **Settings** — light/dark/system theme toggle, notification preference, and a “delete all” reset
- **Persistent storage** — all data is stored locally with SQLite, so the app works fully offline

## 🧰 Tech Stack

| Concern        | Choice                                |
| -------------- | -------------------------------------- |
| Framework      | React Native + Expo (SDK 54)           |
| Routing        | expo-router (file-based, typed routes) |
| Storage        | expo-sqlite (local, on-device)         |
| State          | React Context + React Query            |
| Charts         | Custom SVG (`react-native-svg`)        |
| Icons          | `@expo/vector-icons` (Feather + SF)    |
| Fonts          | Inter (`@expo-google-fonts/inter`)     |
| Image picking  | `expo-image-picker`                    |
| Haptics        | `expo-haptics`                         |

**Why React Native + SQLite?**
React Native lets us ship a single codebase that runs on iOS, Android, and the web. SQLite is fast, transactional, and ships with the OS — it’s the perfect store for a privacy-respecting local-first app: no server, no account, no network needed.

---

## 📁 Project Structure

```text
artifacts/smartsave/
├── app/                       # expo-router screens
│   ├── _layout.tsx            # Providers (Theme, Food, Query, SafeArea)
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Tab bar (NativeTabs / Classic Tabs fallback)
│   │   ├── index.tsx          # Home dashboard
│   │   ├── add.tsx            # Add new food item
│   │   ├── alerts.tsx         # Expiring-soon alerts
│   │   ├── stats.tsx          # Statistics + pie chart
│   │   └── settings.tsx       # Theme, notifications, danger zone
│   └── item/[id].tsx          # Item detail with consume/waste/delete actions
│
├── components/
│   ├── FoodCard.tsx           # Reusable card with status badge
│   ├── CustomButton.tsx       # Variant + size button with haptics
│   ├── SearchBar.tsx          # Themed search input
│   ├── CategoryChips.tsx      # Horizontal scrollable filter chips
│   ├── EmptyState.tsx         # Icon + title + description + slot
│   ├── StatCard.tsx           # Statistic tile
│   └── SimplePieChart.tsx     # SVG donut chart with legend
│
├── context/
│   ├── ThemeContext.tsx       # Light / dark / system theme + radius
│   └── FoodContext.tsx        # CRUD wrapper around foodService
│
├── database/
│   ├── db.ts                  # Lazy SQLite open + schema bootstrap
│   └── foodService.ts         # Pure CRUD functions (insert/update/delete/query)
│
├── utils/
│   ├── dateHelper.ts          # Status, days-left, ISO formatting
│   └── categories.ts          # Category metadata + icons
│
├── constants/colors.ts        # Light + dark palettes
├── hooks/useColors.ts         # Scaffold hook (legacy fallback)
├── assets/images/             # App icon + splash
└── app.json                   # Expo configuration
```

## 🗄️ SQLite Schema

```sql
CREATE TABLE IF NOT EXISTS food_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  purchaseDate TEXT NOT NULL,
  expiryDate TEXT NOT NULL,
  imageUri TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Status is one of `active`, `consumed`, or `wasted`. Expiry status (`expired`, `urgent`, `soon`, `fresh`) is derived from the date so it always reflects today.

---

## 🚀 Running locally

```bash
# from the workspace root
pnpm install
pnpm --filter @workspace/smartsave run dev
```

Then open the Expo dev server URL on a device with the Expo Go app, or press `w` to open the web preview.

## 🧭 App Flow

```
[ Home ] ──► tap +  ──► [ Add Food ] ──► save ──► back to Home
   │
   └─ tap card ──► [ Item Detail ] ──► Consumed / Wasted / Delete

[ Alerts ]   ◄── highlights items expiring within 3 days
[ Stats ]    ◄── derived from food_items rows
[ Settings ] ◄── theme, notifications, delete all data
```

## 🌱 Future Improvements

- Push notifications via `expo-notifications` for expiry reminders
- Barcode scanner (`expo-camera`) to auto-fill product details
- Cloud sync with Firebase/Supabase for multi-device households
- Weekly waste-reduction goal with streak tracking
- Recipe suggestions based on expiring ingredients

## 📸 Screenshots

| Home | Add | Alerts | Stats | Settings |
| ---- | --- | ------ | ----- | -------- |
| _add screenshot_ | _add screenshot_ | _add screenshot_ | _add screenshot_ | _add screenshot_ |

## 🐙 GitHub Submission

```bash
git init
git add .
git commit -m "feat: SmartSave food expiration tracker"
git branch -M main
git remote add origin https://github.com/<your-user>/smartsave.git
git push -u origin main
```

---

© SmartSave — built as a final-year project demo.
