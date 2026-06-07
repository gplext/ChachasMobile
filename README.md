# Chacha Chai — Mobile App

A React Native (Expo) coffee-shop app with login/sign-up, a 4-tab interface
(Home, Menu, Cart, Chacha Club loyalty), and local SQLite persistence.

## What's inside

- **Expo Router** with typed routes (`app/` directory)
- **expo-sqlite** for orders, loyalty points, and user accounts on device
- **AsyncStorage** fallback for the web preview
- **expo-crypto** for SHA-256 password hashing with per-user salts
- Playfair Display (headings) + Inter (body) via `@expo-google-fonts/*`
- Brand palette: dark `#1A0A0A`, amber `#D4783A`, burgundy `#8B2232`

## Run it in VS Code

### 1. Install Node.js and pnpm

- Install **Node.js 20 LTS** from <https://nodejs.org>
- Install **pnpm** (package manager used by this project):

```bash
npm install -g pnpm
```

### 2. Install the Expo Go app on your phone (recommended)

- iPhone: App Store → "Expo Go"
- Android: Play Store → "Expo Go"

### 3. Open the project in VS Code

```bash
cd chacha-chai
pnpm install
```

Recommended VS Code extensions:

- **ESLint**
- **Prettier**
- **React Native Tools**

### 4. Start the dev server

```bash
pnpm exec expo start
```

This opens the Expo dev tools. You can then:

- **Phone**: scan the QR code with the Expo Go app (Android) or the Camera
  app (iOS).
- **iOS Simulator**: press `i` in the terminal (requires Xcode on macOS).
- **Android Emulator**: press `a` (requires Android Studio).
- **Web preview**: press `w` (uses AsyncStorage instead of SQLite).

### 5. Build for production (optional)

Native builds use Expo Application Services (EAS):

```bash
npm install -g eas-cli
eas login
eas build -p ios       # or: eas build -p android
```

See <https://docs.expo.dev/build/introduction/> for details.

## Project layout

```
app/
  _layout.tsx           Root providers (Auth, Cart, fonts)
  auth.tsx              Login / sign-up screen
  (tabs)/
    _layout.tsx         Tab bar + auth gate
    index.tsx           Home
    menu.tsx            Menu grid (loaded from SQLite)
    cart.tsx            Cart + checkout
    club.tsx            Loyalty + order history + sign-out
components/             Reusable UI
constants/              Menu seed data, colors, icon types
hooks/                  useColors theme hook
lib/
  database.ts           SQLite schema + queries (native)
  database.web.ts       AsyncStorage fallback (web)
  authContext.tsx       Login / signup / session
  cartContext.tsx       Cart state + checkout
assets/                 Icons and food/drink imagery
```

## How the loyalty program works

- Sign up with name, email, and password (stored hashed locally).
- Every order awards **1 point per Rs 2** spent.
- Tiers: Bronze (0+), Silver (500+), Gold (1000+).
- Points, totals, and order history are scoped to the signed-in user.

## Notes

- All data lives on the device. There is no backend server.
- Resetting Expo Go or wiping app storage clears accounts and orders.
- The web preview uses AsyncStorage, so SQLite-specific behavior should be
  verified on a real device or simulator.
