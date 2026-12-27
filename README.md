# Magic Baskets Mobile App

Android-first shopping app for https://magicbaskets.in, built with Expo, React Native and TypeScript.

## Stack
- Expo + React Native
- TypeScript
- Expo Router
- WooCommerce Store API for public catalog and cart flows
- Trusted backend for privileged operations and payment orchestration

## Setup
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_WOOCOMMERCE_STORE_URL=https://magicbaskets.in`.
4. Run `npx expo start`.

## Android
Run `npx expo run:android` for a local native build. Configure EAS Build for cloud APK/AAB builds.

## Security
Never put WooCommerce REST API consumer secrets, WordPress application passwords, admin credentials, or payment secrets in the mobile app or any `EXPO_PUBLIC_*` variable. Privileged order, payment, and customer operations must go through a trusted backend over HTTPS.

## Initial roadmap
1. App shell, navigation and theme
2. Product categories, search and product details
3. Cart and checkout
4. Customer account and order history
5. Push notifications, deep links and Android release

See `docs/ARCHITECTURE.md` for the integration plan.
