# Razorpay payment integration

Razorpay is the primary payment gateway for the Magic Baskets Android app. The store uses the official Razorpay Payment Gateway for WooCommerce plugin.

## Integration decision

Keep the official WooCommerce Razorpay plugin as the payment authority. Do not create a parallel Razorpay integration or independently update WooCommerce orders from the app.

The app will be native for browsing, product details, cart, and customer experience. For the first checkout implementation, prefer a secure hosted WooCommerce payment flow that invokes the existing Razorpay plugin. A fully native Razorpay SDK flow is a later enhancement and must only be implemented after verifying a supported integration path with the exact installed plugin version.

## Why checkout needs a compatibility check

The WooCommerce Store API supports public product, cart, and checkout endpoints. Its checkout endpoint accepts a payment method ID and gateway-specific payment_data, but WooCommerce explicitly notes that payment_data requirements vary by gateway and recommends checking with the gateway author.

The official Razorpay WooCommerce plugin's documented standard flow is:
1. WooCommerce calls the Razorpay gateway's process_payment() for an existing order.
2. The customer is redirected to the WooCommerce order payment/receipt page.
3. The plugin creates or reuses a Razorpay Order server-side and renders its Razorpay Checkout / hosted payment flow.
4. Razorpay returns the payment result to the plugin callback.
5. The plugin verifies the payment signature and updates the WooCommerce order.
6. Webhooks provide server-to-server payment event handling and reconciliation.

Do not assume that selecting payment_method=razorpay in the Store API is sufficient to invoke the same flow from a native app. Confirm compatibility against the actual installed plugin version and test it before building a native checkout bridge.

## Initial checkout approach

1. The app manages product discovery and cart using WooCommerce Store API.
2. The app submits checkout details and creates/obtains a WooCommerce order through a supported WooCommerce checkout path.
3. The app opens the WooCommerce order-pay / Razorpay receipt flow in a secure browser or controlled WebView, preserving the official plugin's checkout and callback behavior.
4. The plugin handles Razorpay Order creation, payment signature verification, webhook processing, and WooCommerce order status.
5. The app returns to the order confirmation screen using a verified deep-link/status refresh. Never treat a return URL or client callback as proof of payment; fetch the authoritative WooCommerce order status.

If hosted checkout cannot preserve the cart/order session safely, implement a small WordPress-side integration plugin/API bridge. It must call the installed gateway's supported WooCommerce payment flow and must not expose private credentials or bypass gateway verification.

## Future native checkout option

A native Razorpay SDK experience may be evaluated after confirming the official WooCommerce plugin exposes a supported server-side order creation and payment verification integration for mobile/headless use. Any bridge must:
- Create the WooCommerce order and calculate totals server-side.
- Create/associate the Razorpay Order on the server using the official gateway's compatible mechanisms.
- Return only the public Key ID, Razorpay Order ID, amount, and currency to the app.
- Verify the Razorpay payment signature and final payment state server-side.
- Let the official gateway's order/webhook handling update WooCommerce status, or use its documented extension points.
- Be idempotent across app callbacks, plugin callbacks, and webhooks.

## Security requirements

- Never include the Razorpay Key Secret or webhook secret in the mobile app, source control, or any EXPO_PUBLIC_ variable.
- The Razorpay Key ID is not a secret, but it should be supplied by the server as part of the payment session.
- Never calculate or trust the payable amount in the mobile app.
- Verify signatures server-side and validate payment status, amount, currency, and order association.
- Keep webhook signature verification and webhook secrets on the server.
- Use HTTPS throughout.
- Handle failed, cancelled, pending, duplicate callback, delayed webhook, and refund cases idempotently.
- Do not mark an order paid based only on a mobile SDK callback, success screen, or deep-link return.

## Store responsibilities

WooCommerce remains the source of truth for products, prices, stock, taxes, shipping, coupons, orders, payment status, refunds, and order history.

## Configuration and validation required

- Record the exact installed Razorpay WooCommerce plugin version.
- Confirm Razorpay account activation and the configured test/live mode.
- Confirm webhook events and webhook signature verification in the Razorpay Dashboard.
- Test success, failure, cancellation, duplicate callbacks, delayed webhooks, refunds, and order reconciliation in test mode before live release.
- Confirm the app's checkout handoff and return behavior on physical Android devices.


## Confirmed installed gateway version

The store currently reports **Razorpay for WooCommerce 4.9.2** (Team Razorpay). Treat this as the compatibility baseline for implementation and regression testing.

The 4.9.2 release notes include security hardening for Magic Checkout gift-card reservation and abandoned-cart session/order binding. Do not bypass or reimplement these plugin-controlled flows in the app.

The official plugin's documented standard checkout is a WooCommerce order → Razorpay receipt/payment page → plugin callback/signature verification → WooCommerce order update. The plugin also registers webhook handling. Preserve this path for the first app release.

Before coding the checkout bridge, verify on the actual Magic Baskets staging site:
- Whether the Store API checkout endpoint advertises Razorpay as an available payment method.
- Whether a Store API-created order can be handed off to the plugin's order-pay/receipt page with a valid order key and without losing customer/cart context.
- Whether guest checkout and logged-in checkout both work in Android Chrome Custom Tabs / app browser handoff.
- Whether the plugin callback and webhook update the same WooCommerce order correctly after app return.

Do not assume the presence of Store API payment method support alone proves that the plugin's full Razorpay receipt-page flow is compatible with a headless client.
