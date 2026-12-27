# Razorpay payment integration

Razorpay is the planned primary payment gateway for the Magic Baskets Android app.

## Preferred integration

Keep WooCommerce as the system of record for carts, checkout totals, orders, taxes, shipping, coupons, and order status. Keep Razorpay credentials and payment verification on a trusted server.

### Checkout sequence

1. The app prepares checkout using the WooCommerce Store API and obtains the final server-calculated amount and currency.
2. A trusted backend initializes the WooCommerce order using the supported WooCommerce integration. The app must not calculate or override the payable amount.
3. The backend creates a Razorpay order using the secret key stored server-side and associates it with the WooCommerce order ID.
4. The app launches native Razorpay checkout using the returned public Key ID, Razorpay order ID, amount, and currency.
5. The app sends the Razorpay payment ID, Razorpay order ID, and signature to the backend.
6. The backend verifies the signature using the Razorpay secret and validates the payment/order state with Razorpay.
7. Only after server-side verification does the backend mark the WooCommerce order paid/processing through the installed gateway's supported mechanisms.
8. The app fetches the final order status. A client-side success callback alone is never proof of payment.

## Security requirements

- Never include the Razorpay Key Secret or webhook secret in the mobile app, source control, or any EXPO_PUBLIC_ variable.
- The Razorpay Key ID may be returned to the app for checkout; the Key Secret must remain server-side.
- Verify payment signatures on the backend and validate payment status, amount, and order association.
- Configure and verify Razorpay webhooks server-side for asynchronous payment updates.
- Use HTTPS throughout.
- Handle failed, cancelled, pending, duplicate callback, and delayed webhook cases idempotently.
- Do not mark an order paid based only on a mobile SDK callback.

## WooCommerce compatibility

First inspect which Razorpay for WooCommerce plugin/version is installed and whether its checkout flow supports the required Store API/headless flow. Prefer reusing the installed gateway's order and webhook handling rather than creating a parallel payment implementation. If it does not expose a supported headless flow, implement an authenticated backend bridge that integrates with WooCommerce and Razorpay without exposing private credentials.

## Configuration required before live payments

- Confirm the installed Razorpay WooCommerce plugin and version.
- Confirm Razorpay account is activated for live payments.
- Configure Key ID, Key Secret, and webhook secret only in server-side settings.
- Test success, failure, cancellation, duplicate callbacks, delayed webhooks, refunds, and order reconciliation in test mode before enabling live payments.