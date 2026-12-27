# Architecture

## Mobile client
Expo + React Native + TypeScript. Expo Router owns navigation and screens. Keep UI components independent from WooCommerce response handling.

## WooCommerce storefront
Use the WooCommerce Store API at `/wp-json/wc/store/v1` for public catalog data and supported customer cart/checkout flows. The initial client service lives in `src/lib/woocommerce.ts`.

## Security boundaries
Never ship WooCommerce REST API consumer secrets, WordPress application passwords, admin credentials, or payment secrets in the app. Do not use `EXPO_PUBLIC_*` for secrets; those values are embedded in the client bundle.

Use a trusted backend for privileged customer/order operations, payment intent creation, webhook verification, and any API requiring private credentials. Keep all communication on HTTPS.

## Planned modules
- Catalog: categories, search, sorting, product detail and galleries
- Cart: Store API cart token/session handling and line-item updates
- Checkout: shipping/billing, coupons, gateway compatibility and order confirmation
- Account: secure authentication, addresses and order history
- Engagement: push notifications, deep links and saved products

## Store configuration
Set `EXPO_PUBLIC_WOOCOMMERCE_STORE_URL` in the local environment. Default is `https://magicbaskets.in`.
