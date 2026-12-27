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
3. Live cart with persistent Store API cart token and quantity controls\n4. Checkout and payment integration
4. Customer account and order history
5. Push notifications, deep links and Android release

See `docs/ARCHITECTURE.md` for the integration plan.
\n## Live cart implementation\n- Uses WooCommerce Store API cart endpoints (`/cart`, `/cart/add-item`, `/cart/update-item`, `/cart/remove-item`).\n- Persists the Store API Cart-Token and Nonce using AsyncStorage; no WooCommerce admin credentials are stored in the app.\n- Cart line items, quantities and item subtotal are returned by WooCommerce. Shipping, taxes, coupons and payment are not finalized in this cart-only stage.\n