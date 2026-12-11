# Lotti — Booking app for a massage business

Lotti is a web app for an independent massage business. Appointments used to be booked over WhatsApp or by phone, which made the schedule hard to track and sometimes caused double bookings. With Lotti, clients browse the service catalog and book their own appointments, and the owner manages services, time slots, clients, and appointments from an admin panel.

See the full [project brief](docs/PROJECT.md).

## Features

**Clients**
- Browse the massage catalog with durations and prices.
- Sign up with a name, phone number, and email. Signing up starts a client session, and a returning client gets it back on another device with the same email and phone number.
- Book an appointment by choosing a service, a date, and a free time.
- See their appointments, and reschedule or cancel them.

**Admin** (signs in with email and password)
- Full CRUD for **Services**, **Clients**, **Time slots**, and **Appointments** from a panel.
- Daily and weekly view of appointments.

**Business rules**
- Appointments can only be booked in time slots the admin created.
- Two appointments can never share the same date and time: the API returns `409`, and a unique MongoDB index enforces it too.
- Cancelling an appointment frees its time slot again.

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite |
| Backend | Node.js, Express 5, REST API |
| Database | MongoDB with Mongoose |
| Auth | Role-based JWT (admin and client), bcrypt-hashed passwords |

**Architecture:** client-server. The React frontend calls the Express REST API, which responds with JSON. In development, Vite proxies the API routes to the backend (`localhost:3000`).

## Project structure

```
lotti/
├── backend/
│   └── src/
│       ├── config/          # MongoDB connection
│       ├── modules/         # One module per resource: model, service, controller, router
│       │   ├── services/
│       │   ├── clients/
│       │   ├── slots/
│       │   ├── appointments/
│       │   └── users/       # Admin login and JWT middleware
│       ├── scripts/         # createAdmin.js, migrateToEnglish.js
│       └── utils/           # JSON responses and validation helpers
├── frontend/
│   └── src/
│       ├── components/      # Booking form, sign-up, modal, notices, icons
│       └── pages/           # Catalog, Book, My appointments, Admin panel
└── docs/PROJECT.md          # Project brief
```

## API

Every response has the shape `{ statusCode, success, message, data }`.

| Resource | Public | Client (own data only) | Admin only |
|----------|--------|------------------------|------------|
| Auth | `POST /auth/login` | | |
| Services | `GET` · `GET /:id` | | `POST` · `PUT /:id` · `DELETE /:id` |
| Time slots | `GET` (`?available=true`) · `GET /:id` | | `POST` · `PUT /:id` · `DELETE /:id` |
| Clients | `POST` (sign up, returns a token) | `PUT /:id` | `GET` · `GET /:id` · `DELETE /:id` |
| Appointments | | `GET` · `GET /:id` · `POST` · `PUT /:id` · `DELETE /:id` | All of them, plus the `?client_id=`, `?from=`, and `?to=` filters |

## Security

- **Two roles in the JWT.** The admin signs in with email and password and gets an 8-hour token. A client gets their own 30-day token when they sign up.
- **Clients can only reach their own data.** For a client, the API takes the client ID from the token, never from the request body or URL. A client can't see, book, reschedule, or cancel someone else's appointments, or edit someone else's details. For someone else's appointment the API answers `404`, so it doesn't reveal that the appointment exists.
- **Admin routes are closed to clients.** A client token gets `403` on any admin route.
- **Passwords** are hashed with bcrypt, and the server won't start without its own `JWT_SECRET`.
- **Known limit:** a returning client gets their session back with their email and phone number, which is not a password. That is a reasonable trade-off for a small business. The next step would be a one-time code sent by email or text message.

## Getting started

You need Node.js 20.6 or later and a MongoDB database (local or MongoDB Atlas).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # fill in MONGO_URI and set a long, unique JWT_SECRET
npm run create-admin -- "Name" admin@example.com password123
npm run dev                 # http://localhost:3000

# 2. Frontend (in another terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

**Upgrading from the Spanish version:** the database collections keep their original names (`servicios`, `clientes`, `horarios`, `citas`, `usuarios`), so existing data stays in place. Run this once to rename the fields inside them to English. It is safe to run more than once:

```bash
cd backend
npm run migrate
```

## Color palette

| Color | Hex | Use |
|-------|-----|-----|
| Sage green | `#8FA998` | Header and buttons |
| Light beige | `#F2E8DC` | Background |
| Soft terracotta | `#C98B6B` | Accents and the "Book an appointment" button |
| Dark brown | `#4A3F35` | Text |
| White | `#FFFFFF` | Cards and forms |

Fonts: **Fraunces** for headings and **DM Sans** for body text.

## Author

**Daniel Uribe** · [uribearciladaniel@gmail.com](mailto:uribearciladaniel@gmail.com)
