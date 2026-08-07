# Secure Nest – Secure Authentication & Access Control System

A production-ready, MVC-structured backend for authentication and role-based
access control, built with **Node.js, Express, and MongoDB**. It includes
JWT access/refresh tokens, OTP-based email verification & password reset,
optional Two-Factor Authentication (2FA), account lockout after repeated
failed logins, role-based access control (Admin / Manager / User), and
full login history tracking.

---

## 1. Project Overview

Secure Nest provides everything a real-world application needs to handle
user identity safely:

- **Registration & Email Verification** via OTP
- **JWT Authentication** with short-lived access tokens and rotating
  refresh tokens (stored in an `httpOnly` cookie)
- **Two-Factor Authentication (2FA)** — optional per-user, OTP delivered by email
- **Forgot / Reset Password** flow via OTP + short-lived reset token
- **Role-Based Access Control (RBAC)** — `Admin`, `Manager`, `User`
- **Account Lockout** after 5 consecutive failed login attempts (15 min lock)
- **Login History** — IP address, device, browser, timestamp, success/failure
- **Centralized error handling**, **input validation**, **rate limiting**,
  **Helmet**, and **CORS** hardening out of the box

---

## 2. Folder Structure

```
secure-nest/
├── server.js                 # App entry point
├── package.json
├── README.md
├── .gitignore
├── .env.example
│
├── config/
│   ├── db.js                 # MongoDB connection (Mongoose)
│   └── mail.js                # Nodemailer transporter
│
├── controllers/
│   ├── authController.js      # Register, login, OTP, 2FA, tokens
│   ├── userController.js      # Profile get/update
│   └── adminController.js     # User management, login history
│
├── middleware/
│   ├── authMiddleware.js      # `protect` — verifies JWT access token
│   ├── roleMiddleware.js      # `authorize(...roles)` — RBAC guard
│   ├── errorHandler.js        # Centralized error handler + AppError class
│   └── validateRequest.js     # express-validator error formatter
│
├── models/
│   ├── User.js                # name, email, password, role, 2FA, lockout...
│   ├── OTP.js                 # email, otp, purpose, TTL expiry index
│   └── LoginHistory.js        # user, ip, device, browser, status
│
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   └── adminRoutes.js
│
├── services/
│   ├── otpService.js          # generate/store/verify OTPs
│   ├── emailService.js        # HTML email templates
│   └── tokenService.js        # issue/verify/revoke JWTs
│
├── validators/
│   └── authValidator.js       # express-validator rule chains
│
├── utils/
│   ├── generateOTP.js
│   ├── generateToken.js
│   └── sendEmail.js
│
└── logs/                      # morgan access logs (auto-created)
```

---

## 3. Installation

### Prerequisites
- Node.js **v18+**
- A running MongoDB instance (local or Atlas)
- An SMTP account for sending email (Gmail App Password, Mailtrap, SendGrid, etc.)

### Steps

```bash
# 1. Clone / unzip the project, then move into it
cd secure-nest

# 2. Install dependencies
npm install

# 3. Copy the example environment file and fill in real values
cp .env.example .env

# 4. Run in development (auto-restarts on file changes via nodemon)
npm run dev

# — or start normally —
npm start
```

The API will start on `http://localhost:5000` (or whatever `PORT` you set).

---

## 4. Environment Variables

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Port the server listens on |
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Secret used to sign access tokens |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime (e.g. `15m`) |
| `JWT_REFRESH_SECRET` | Secret used to sign refresh tokens |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime (e.g. `7d`) |
| `JWT_RESET_SECRET` | Secret used to sign password-reset tokens |
| `OTP_EXPIRY_MINUTES` | Minutes before an OTP expires |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | SMTP server details |
| `SMTP_USER` / `SMTP_PASS` | SMTP credentials |
| `EMAIL_FROM_NAME` / `EMAIL_FROM_ADDRESS` | "From" header on outgoing emails |
| `CORS_ORIGIN` | Comma-separated list of allowed origins |

See `.env.example` for a ready-to-copy template.

---

## 5. API Endpoints

### Auth — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a new user, sends verification OTP |
| POST | `/login` | Public | Log in; returns tokens, or triggers 2FA OTP if enabled |
| POST | `/verify-otp` | Public | Verify OTP for `EMAIL_VERIFICATION`, `LOGIN_2FA`, or `PASSWORD_RESET` |
| POST | `/forgot-password` | Public | Sends a password-reset OTP |
| POST | `/reset-password` | Public | Resets password using `resetToken` from `/verify-otp` |
| POST | `/refresh-token` | Public | Issues a new access token from a valid refresh token |
| POST | `/logout` | Private | Revokes the refresh token |
| POST | `/2fa/enable` | Private | Enables 2FA for the logged-in user |
| POST | `/2fa/disable` | Private | Disables 2FA for the logged-in user |

### Users — `/api/users`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/profile` | Private | Get the logged-in user's profile |
| PUT | `/profile` | Private | Update name/email |

### Admin — `/api/admin` (requires role `Admin`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users?page=&limit=` | List all users (paginated) |
| DELETE | `/users/:id` | Delete a user |
| PATCH | `/users/:id/role` | Update a user's role (`Admin`/`Manager`/`User`) |
| GET | `/login-history?page=&limit=&userId=` | View login history |

**Example — Register**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"Passw0rd!"}'
```

**Example — Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"Passw0rd!"}'
```

**Example — Accessing a protected route**
```bash
curl http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer <accessToken>"
```

---

## 6. How Authentication Works

1. On **register**, a `User` document is created with a bcrypt-hashed
   password (12 salt rounds) and an `EMAIL_VERIFICATION` OTP is emailed.
2. On **login**, credentials are checked; if 2FA is off, an **access token**
   (short-lived, ~15 min) and **refresh token** (long-lived, ~7 days) are
   issued. The refresh token is stored `httpOnly` in a cookie and also
   persisted on the user document so it can be revoked server-side.
3. Protected routes require `Authorization: Bearer <accessToken>`. The
   `protect` middleware verifies the signature, expiry, and that the user
   still exists (and hasn't changed their password since the token was issued).
4. When the access token expires, the client calls `/api/auth/refresh-token`;
   the server verifies the refresh token against the one stored in the
   database, then **rotates** it (issues a brand-new pair) — this limits
   the damage of a leaked refresh token.
5. **Logout** clears the stored refresh token and cookie, immediately
   invalidating that session.
6. Five consecutive failed login attempts **lock the account for 15
   minutes** to slow down brute-force attacks.

---

## 7. How RBAC Works

Every user has a `role` field: `Admin`, `Manager`, or `User` (default).

- `protect` middleware authenticates the request and attaches `req.user`.
- `authorize('Admin')` (or any combination, e.g. `authorize('Admin', 'Manager')`)
  is then chained after `protect` on any route that needs restriction. It
  checks `req.user.role` against the allowed list and returns `403 Forbidden`
  if the role isn't permitted.
- All `/api/admin/*` routes require the `Admin` role.

```js
router.get('/users', protect, authorize('Admin'), getAllUsers);
```

---

## 8. How OTP Works

- A 6-digit numeric OTP is generated with `crypto.randomInt` (cryptographically
  secure, unlike `Math.random`).
- OTPs are stored in the `OTP` collection with a **TTL index** on `expiresAt`,
  so MongoDB automatically deletes expired OTPs — no cron job needed.
- Each OTP is scoped to an `email` + `purpose` (`EMAIL_VERIFICATION`,
  `PASSWORD_RESET`, or `LOGIN_2FA`). Requesting a new OTP invalidates any
  previous unused OTP for that same purpose.
- OTPs allow a maximum of 5 verification attempts before being invalidated.
- Once successfully verified, the OTP record is deleted immediately so it
  cannot be reused (replay protection).
- For password resets, successful OTP verification returns a short-lived
  (`10m`) signed `resetToken` — the actual password reset endpoint requires
  this token, not the OTP itself, closing the window for reuse.

---

## 9. Testing Instructions

You can exercise the API with `curl`, [Postman](https://www.postman.com/),
or [Insomnia](https://insomnia.rest/). A typical end-to-end flow:

1. `POST /api/auth/register` → creates account, sends OTP to email
2. `POST /api/auth/verify-otp` with `{ email, otp, purpose: "EMAIL_VERIFICATION" }`
3. `POST /api/auth/login` → returns `accessToken` (or triggers 2FA OTP)
4. Use `accessToken` in `Authorization: Bearer <token>` for:
   - `GET /api/users/profile`
   - `POST /api/auth/2fa/enable`
5. `POST /api/auth/logout` → revokes the refresh token

**Tips**
- During development, point `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` at
  [Mailtrap](https://mailtrap.io/) so you can inspect OTP emails without
  sending real mail.
- To test admin routes, manually set a user's `role` to `Admin` directly in
  MongoDB (e.g. via `mongosh` or Compass) since there is intentionally no
  public API to self-promote to Admin.
- Login history entries are created on every login attempt (success and
  failure) and can be viewed via `GET /api/admin/login-history`.

---

## 10. Security Notes

- Passwords are hashed with **bcrypt** (12 rounds) — never stored or returned in plaintext.
- **Helmet** sets secure HTTP headers; **CORS** is restricted via `CORS_ORIGIN`.
- **express-rate-limit** throttles global traffic (300 req / 15 min) and
  auth endpoints specifically (20 req / 15 min) to blunt brute-force and
  credential-stuffing attacks.
- All inputs are validated with **express-validator** before hitting
  controller logic.
- Refresh tokens are `httpOnly`, `sameSite=strict`, and `secure` in
  production, mitigating XSS/CSRF token theft.
- Centralized error handling ensures consistent, non-leaky JSON error responses.

---

## License

MIT
