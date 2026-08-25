# HopeBridge REST API

Base URL: `/api`. JSON is used unless CSV is stated. Protected routes require `Authorization: Bearer <JWT>`.

## Public

| Method | Route                               | Purpose                                                            |
| ------ | ----------------------------------- | ------------------------------------------------------------------ |
| GET    | `/campaigns`                        | Published campaigns (`?all=true` is intended for admin display)    |
| GET    | `/campaigns/:slug`                  | Campaign detail and related stories                                |
| GET    | `/stories`                          | Published impact stories                                           |
| GET    | `/settings`                         | Public NGO settings and suggested amounts                          |
| POST   | `/contact`                          | Validated contact message                                          |
| POST   | `/donations`                        | Create/reuse a processing demo donation; requires `idempotencyKey` |
| POST   | `/donations/:id/payment`            | Simulate `success`, `failed`, or `cancelled`                       |
| GET    | `/donations/:transactionId/receipt` | Successful demo receipt data                                       |
| GET    | `/health`                           | Service health (outside `/api`)                                    |

Donation body: `idempotencyKey`, `campaign`, `frequency`, `amount`, `donorName`, `email`, `phone`, optional `message`, `anonymous`, and literal `consent: true`. Minimum amount is ₹100. Never send payment credentials.

## Admin

| Method          | Route                    | Purpose                                  |
| --------------- | ------------------------ | ---------------------------------------- |
| POST            | `/admin/login`           | Exchange email/password for JWT          |
| GET             | `/admin/dashboard`       | Aggregate dashboard statistics           |
| GET             | `/admin/donations`       | Search/filter donation records           |
| GET             | `/admin/donations.csv`   | Export CSV                               |
| POST/PUT/DELETE | `/admin/campaigns[/:id]` | Create, update, archive campaign         |
| GET/POST/PUT    | `/admin/stories[/:id]`   | Manage impact stories                    |
| GET/PATCH       | `/admin/contacts[/:id]`  | List and update message state            |
| PUT             | `/admin/settings`        | Update NGO details and suggested amounts |

Errors use `{ "message": string, "errors"?: object }`. Validation errors return 400, authentication 401, missing resources 404, conflicts 409, and unexpected safe responses 500.
