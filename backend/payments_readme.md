
# FireNexa Payments Module

This document outlines the configuration required for the `payments.py` module, which handles payment processing through JazzCash and Easypaisa.

## Configuration Variables

To enable payment processing, you must set the following environment variables. It is recommended to use a `.env` file in your project root for development.

### Mock/Sandbox Mode

This module includes a mock mode for testing without real credentials. When enabled, it bypasses the actual payment provider APIs and allows for simulated webhook callbacks.

- `PAYMENT_MOCK_MODE`: Set to `true` to enable mock mode. Set to `false` to use live payment provider credentials and endpoints.

### JazzCash Credentials

These are the sandbox credentials provided by JazzCash for testing purposes.

- `JAZZCASH_MERCHANT_ID`: Your merchant ID.
- `JAZZCASH_PASSWORD`: Your merchant account password.
- `JAZZCASH_INTEGERITY_SALT`: The integrity salt provided by JazzCash for signature generation.
- **Sandbox URL**: `https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/`

### Easypaisa Credentials

- `EASYPAISA_STORE_ID`: Your store ID provided by Easypaisa.
- `EASYPAISA_HASH_KEY`: The secret hash key for signature generation.
- **Sandbox URL**: `https://sandbox.easypaisa.com.pk/tpg/`

## Webhook Endpoint

The module exposes a webhook endpoint at `/api/payments/webhook` to receive callbacks from payment providers.

- **URL**: `https://your-domain.com/api/payments/webhook?provider=<provider_name>`
- **Method**: `POST`

Replace `<provider_name>` with `jazzcash` or `easypaisa`.

This endpoint verifies the incoming request's signature and, upon success, updates the corresponding order's `paymentStatus` to `paid` in the MongoDB database.

