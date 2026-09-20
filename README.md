<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

<h1 align="center">Healthy App API</h1>

<p align="center">A NestJS backend for a clinic/doctor-booking platform: guest-first browsing, JWT auth with rotating refresh tokens, doctor search, and clinic/doctor catalog data.</p>

## Purpose

Healthy App is the backend for a medical-appointment discovery product — think "find a doctor near me, check their clinic fees and availability, and book a visit." The core product bet is **guest-first browsing**: a first-time visitor should be able to search doctors, filter by specialization/location/price, and get all the way to picking a slot *before* being forced to create an account. Only booking itself (and anything tied to a persistent identity — favorites, recent-search history, reviews) requires becoming a `Customer`.

That shapes most of the non-obvious design decisions in this codebase:

- **`GuestSession`/`GuestMigration`** exist purely to let a device accumulate state (a `pendingIntent` — the doctor/clinic/slot it was about to book) before signing up, then transfer that state onto the real account at login/register time without losing it or double-applying it.
- **`accessLevel` (`guest | unverified | verified`) is separate from RBAC `role`** (`customer | admin`) because "how much do we trust this request" and "what is this request allowed to do" are different axes — a freshly-registered, not-yet-email-verified customer is a different trust tier than a browsing guest, but neither is an RBAC concern.
- **The in-memory doctor search index** (trie + fuzzy matching) exists because doctor search is the primary discovery surface of the product and needs to feel instant (typeahead-speed, typo-tolerant) rather than round-tripping to Postgres per keystroke.
- **`Doctor`/`Clinic`/`DoctorClinic`** are modeled as a many-to-many with a fee on the join row because the same doctor can practice at multiple clinics at different consultation fees — the fee is a property of the *doctor-at-this-clinic* relationship, not of either entity alone.

The project is mid-build: `Auth` and `Doctors` are the fleshed-out modules today (real endpoints, real business logic). `Customer`, `Clinics`, and `Users` exist as module/entity/repository scaffolding with controllers and services that are currently empty — see [Module status](#module-status) and [API endpoints](#api-endpoints) below for exactly what's live versus stubbed.

## Table of contents

- [Purpose](#purpose)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [File architecture](#file-architecture)
- [System design](#system-design)
  - [Request pipeline](#request-pipeline)
  - [Auth & session model](#auth--session-model)
  - [Guest-to-user promotion](#guest-to-user-promotion)
  - [Doctor search engine](#doctor-search-engine)
  - [Data model](#data-model)
- [API endpoints](#api-endpoints)
- [Module status](#module-status)
- [Path aliases](#path-aliases)
- [Configuration](#configuration)
- [Scripts](#scripts)

## Tech stack

| Concern | Choice |
|---|---|
| Framework | [NestJS](https://nestjs.com) 12 (SWC builder) |
| Primary DB / ORM | PostgreSQL + TypeORM (`synchronize: true` in dev — schema is derived from entities) |
| Secondary store | Redis (`ioredis`), MongoDB driver present (`mongoose`) but not currently wired into a feature module |
| Auth | `@nestjs/jwt` — short-lived access tokens + rotating, DB-tracked refresh tokens in an `httpOnly` cookie |
| Validation | `zod` / `nestjs-zod`, plus Nest's built-in `StandardSchemaValidationPipe` |
| Events | `@nestjs/event-emitter` (in-process pub/sub between services) |
| Docs | `@nestjs/swagger`, served at `/api` |
| Rate limiting | `@nestjs/throttler` |
| Email | `nodemailer` (OTP delivery) |
| Tests | Jest (unit) + Supertest (e2e) |

## Getting started

```bash
pnpm install
cp .env.example .env   # fill in DB_URL, JWT_SECRET, REDIS_HOST/PORT, mail + cloudinary creds
pnpm run start:dev
```

Swagger UI is served at `http://localhost:<PORT>/api` once the app is running.

## File architecture

```
src/
├── main.ts                      # Nest bootstrap: global validation pipe, Swagger, cookie-parser
├── app.module.ts                 # Root module — wires Infrastructure, Core, Features, Config
├── app.controller.ts / app.service.ts   # Health/root endpoint
│
├── config/                       # Environment configuration (typed, validated)
│   ├── app-config.module.ts      # Global ConfigModule.forRoot(), loads all config namespaces
│   ├── config.enum.ts            # ConfigNames — dotted keys into the registered config objects
│   ├── configurations/           # One registerAs() factory per concern (db, jwt, redis, mail, cloudinary)
│   └── validation/               # Joi/zod schema the raw process.env must satisfy on boot
│
├── infrastructure/                # Cross-cutting infra, independent of business features
│   ├── infrastructure.module.ts  # Aggregates DatabaseModule (extend here for cache/queue/etc.)
│   └── database/
│       ├── database.module.ts    # TypeOrmModule.forRootAsync — Postgres connection from ConfigService
│       ├── data-source.ts        # Standalone TypeORM DataSource for CLI scripts (seeds/migrations)
│       └── seeds/                # One-off data seeders run via ts-node against AppDataSource
│
├── core/                          # Placeholder module for app-wide singletons (currently empty)
│
├── database/models/               # Entities/repositories that don't "belong" to one feature module
│   ├── admin/                     # Admin (User subtype) entity + repository
│   ├── common/                   # GuestSession, GuestMigration (guest-browsing bookkeeping)
│   ├── doctorClinic/              # DoctorClinic join entity (doctor ↔ clinic, with fee)
│   ├── favorits/                  # Favorite (user ↔ doctor)
│   └── recentSearch/               # RecentSearch (per-user/guest search history)
│
├── modules/                        # Feature modules (the actual business domains)
│   ├── features.module.ts         # Aggregates Auth, Customer, Doctors, Clinics, Users
│   ├── auth/                       # Authentication, sessions, guest promotion
│   │   ├── auth.controller.ts / auth.service.ts
│   │   ├── dto/                    # zod schemas: login, register, OTP, password reset
│   │   ├── entities/                # Auth-specific entity extension point
│   │   ├── events/                  # Typed domain events emitted by AuthService/TokenService
│   │   ├── factory/                  # (extension point for building auth-related aggregates)
│   │   ├── listeners/                # Event listeners (e.g. guest → user migration)
│   │   └── token/                    # Refresh-token lifecycle: entity, repository, service, cookie helpers
│   ├── users/                      # Base `User` entity (table-inheritance root), lookups, factory
│   ├── customer/                   # `Customer` — a `User` subtype (TypeORM single-table inheritance)
│   ├── doctors/                     # Doctor entity, filtering, and the in-memory search engine
│   └── clinics/                      # Clinic entity + location types (governorate/city, GPS)
│
├── shared/                         # Framework-facing building blocks reused across modules
│   ├── guards/                     # AuthGuard (JWT + guest bypass), RolesGuard
│   ├── filters/                    # HttpExceptionFilter — normalizes error responses
│   ├── interceptors/                # TransformInterceptor, LoggingInterceptor, TimeoutInterceptor
│   ├── modules/                     # RedisModule (global ioredis client)
│   └── repositories/                 # BaseRepository<T> — generic TypeORM CRUD helper
│
└── common/                         # Pure, framework-light utilities and shared vocabulary
    ├── decorators/                  # @Public, @Auth, @AllowGuest, @RequireAccessLevel, @User, @Cookies
    ├── enums/                        # DoctorSpecialization, UserRole, PlaceType, OtpPurpose, ...
    ├── constant/                     # Static lookups (clinic locations, user-facing messages, token TTLs)
    ├── helpers/                       # Trie, FuzzyMatcher, SearchRanker, OTP generator, mailer, mongo-style query helper
    └── types/                          # Shared TS types (order, refresh-token shapes)
```

## System design

### Request pipeline

```
Request
  → cookie-parser (reads refresh_token cookie)
  → global StandardSchemaValidationPipe (zod DTO validation/transform, registered in main.ts)
  → [only on routes annotated @Auth(...) or @UseGuards(AuthGuard)]
       AuthGuard  (reads @Public/@AllowGuest/@RequireAccessLevel metadata, verifies JWT, loads user)
       RolesGuard (checks @Auth([...roles]) against request.user.role)
  → Controller → Service → Repository (TypeORM)
```

Guards here are **opt-in per route**, not global: nothing registers `AuthGuard`/`RolesGuard` as an `APP_GUARD`, so a controller method with no `@Auth(...)` and no explicit `@UseGuards(...)` runs with **no authentication check at all** (e.g. `AuthController.register`, `DoctorsController`'s endpoints are only reachable-without-auth because nothing guards them — the `@Public()` on some of them is documentation-as-code, not what's actually keeping them open). Where a guard *is* applied, `@Auth(roles)` is sugar over `@Roles(roles)` + `UseGuards(AuthGuard, RolesGuard)`; `@Public()` short-circuits `AuthGuard`/`RolesGuard` inside a guarded route; `@AllowGuest()` lets a request through on an `x-device-id` header alone, with no JWT, setting `request.user = { isGuest: true, deviceId }`.

`TransformInterceptor`, `LoggingInterceptor`, `TimeoutInterceptor`, and `HttpExceptionFilter` (all under `src/shared/`) are implemented but **not currently wired up** anywhere (no `app.useGlobalInterceptors/Filters(...)` in `main.ts`, no `APP_INTERCEPTOR`/`APP_FILTER` provider) — they're ready-made building blocks for a future pass rather than active middleware today. Controllers currently return their own ad-hoc `{ success, message, data }` shape by hand.

### Auth & session model

- **Access token** — short-lived (15 min) JWT signed with `JWT_SECRET`, carrying `{ id, role, email, accessLevel }`. `accessLevel` (`guest | unverified | verified`) lets routes require a minimum trust level via `@RequireAccessLevel`, independent of RBAC roles.
- **Refresh token** — a 30-day JWT (`{ sub: userId, jti }`) whose `jti` is also persisted in Postgres (`RefreshToken` entity) with `revoked` / `replacedByJti` columns. The raw token itself never touches the DB — only its id — so `TokenService` can validate, rotate, and revoke without trusting the JWT alone.
- **Rotation & reuse detection** (`TokenService.rotateRefreshToken`): every `/auth/refresh` call revokes the presented token and mints a new one linked via `replacedByJti`. If a *revoked* token is presented again outside a short grace window, that's treated as token theft/replay — all of that user's refresh tokens are revoked and a `suspected.credential.reuse` event fires.
- The refresh token is delivered as an `httpOnly`, `secure`, `sameSite=strict` cookie scoped to `/auth/refresh` (see `token/refresh-cookie.util.ts`), never returned in the JSON body.
- `User` is a TypeORM **single-table-inherited** root (`@TableInheritance` on a `role` discriminator column); `Customer` and `Admin` are `@ChildEntity` subtypes sharing one `users` table.

### Guest-to-user promotion

The app supports "browse before you sign up": a device gets a `GuestSession` (`POST /auth/guest-session`), can stash a `pendingIntent` (the doctor/clinic/slot it was about to book) via `/auth/guest-session/intent`, and later hands its `guestId` to `/auth/login` or `/auth/register`.

- `AuthService.handleGuestPromotion` emits a `guest.session.promoted` event rather than mutating the guest session inline.
- `GuestMigrationListener` (in `modules/auth/listeners`) does the actual claim inside a DB transaction: it locks the `GuestSession` row (`pessimistic_write`), guards against double-claiming by a different user, records the outcome in `GuestMigration` (idempotency ledger keyed by `guestId`), and swallows duplicate-delivery unique-constraint errors — making the handler safe to redeliver.
- The caller gets back a `resumeIntent` so the client can pick up exactly where the guest left off after authenticating.

This is an event-driven, eventually-consistent side effect deliberately decoupled from the login/register request path — auth succeeds even if migration bookkeeping fails, but migration itself is transactional and idempotent.

### Doctor search engine

`DoctorsService` builds an **in-memory search index** on `onModuleInit` (paginates through every `Doctor` row) rather than querying Postgres per keystroke:

1. **`Trie`** (`common/helpers/trie.ts`) — indexes each doctor's full name *and* every individual name token, normalized (diacritics stripped, lowercased), for O(prefix length) prefix lookups.
2. **`FuzzyMatcher`** (`common/helpers/fuzzy-matcher.ts`) — Jaro-Winkler similarity + Levenshtein distance, used as a fallback over doctors the trie didn't already match, to tolerate typos.
3. **`SearchRanker`** (`common/helpers/search-ranker.ts`) — orders results by match quality (`EXACT > PREFIX > CONTAINS > FUZZY`), then similarity, then name.

`searchDoctor(term)` unions trie hits and fuzzy hits into a `Map` keyed by doctor id (so a doctor is never double-counted), classifies each hit's `MatchType`, and returns them ranked. Structured filtering (specialization, title, gender, rating, price range, governorate/city, place type) is a separate path — `DoctorsRepository.findFiltered` — that stays in Postgres and composes a `WHERE` against `Doctor` and a nested `doctorClinics`/`clinic` filter (including a `jsonb @>` containment query over `clinicLocations`).

Because the index is process-local memory, it does **not** currently react to writes (no `indexDoctor`/`removeFromIndex` call sites outside tests) — a horizontally-scaled deployment or a doctor created after boot would need that wiring added.

### Data model

```
User (table-inheritance root: users)
 ├─ Customer (role=customer)
 └─ Admin    (role=admin)

Doctor ─┬─< DoctorClinic >─┬─ Clinic
        │   (fee, isActive)│
        └─< Favorite >─ User
        
GuestSession ── claimedByUserId ──> User   (nullable until promoted)
GuestMigration  — append-only ledger of guest→user promotion attempts (unique on guestId)
RefreshToken  — { userId, jti, revoked, replacedByJti, expiresAt }
RecentSearch  — { ownerId, ownerType(user|guest), term } search history
```

Notable choices:
- `Clinic.clinicLocations` is `jsonb` (array of `{ governorate, city }`) rather than a normalized locations table — trades join simplicity for the `Raw(... @> ...)` containment queries seen in `DoctorsRepository`.
- `Clinic.gps` is a Postgres `geography(Point, 4326)` column, ready for radius/distance queries even though none are implemented yet.
- Uniqueness constraints double as domain invariants: `Favorite(userId, doctorId)`, `DoctorClinic(doctor, clinic)`, `RecentSearch(ownerId, ownerType, term)`, `GuestMigration(guestId)`.

## API endpoints

All routes below are relative to the app root (Swagger renders the same list interactively at `/api`). "Guard" reflects what's actually enforced today, per the [request pipeline](#request-pipeline) caveat — a route with no guard has no authentication check regardless of decorators used for documentation.

### Auth (`/auth`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| POST | `/auth/guest-session` | none (`@Public`) | Create a `GuestSession` for a device id; returns a `guestId` to carry through subsequent guest calls |
| POST | `/auth/guest-session/intent` | none (`@Public`) | Stash a `pendingIntent` (doctor/clinic/slot/date/time) against a guest session |
| POST | `/auth/login` | none (`@Public`) | Login by email or phone `identifier` + password; sets the refresh-token cookie; accepts an optional `guestId` to trigger guest promotion |
| POST | `/auth/register` | none | Create a `Customer` account |
| POST | `/auth/verify-email` | none | Confirm an emailed OTP to mark the account `verified` |
| POST | `/auth/refresh` | none (`@Public`, cookie-based) | Rotate the refresh-token cookie and mint a new access token |
| POST | `/auth/resend-otp` | none (throttled: 1/min) | Re-send the email verification OTP |
| PUT | `/auth/forget-password` | none | Send a password-reset OTP to the account's email |
| PUT | `/auth/reset-password` | `Auth(['customer','admin'])` | Set a new password using a verified reset OTP |
| DELETE | `/auth/logout` | `Auth(['customer','admin'])` | Revoke the current device's refresh token |
| DELETE | `/auth/logout-from-all-devices` | `Auth(['customer','admin'])` | Revoke every refresh token belonging to the user |

### Doctors (`/doctor`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| GET | `/doctor/search` | none (`@Public`) | Free-text `searchTerm` lookup against the in-memory trie/fuzzy index — see [Doctor search engine](#doctor-search-engine) |
| GET | `/doctor/filter` | none (`@Public`) | Structured filter (specialization, title, gender, rating, price range, governorate/city, place type) against Postgres via `DoctorsRepository.findFiltered` |

### Customer, Clinics, Users

`CustomerController` (`/customer`, behind `AuthGuard`), `ClinicsController` (`/clinics`), and `UsersController` (`/users`) are registered in their modules but currently declare **no route handlers** — their services (`CustomerService`, `ClinicsService`) are empty classes with no methods. `UsersService` has real logic (`createUser`, `findUserByEmail/Id/Number`, `updateUser`) but it is consumed internally by `AuthService`/`UsersFactory`, not exposed over HTTP yet. See [Module status](#module-status).

## Module status

A quick read on what's implemented versus scaffolded, so it's obvious what to build on top of versus what to build out:

| Module | Controller endpoints | Service logic | Notes |
|---|---|---|---|
| `auth` | 11 routes, all wired | Full (login, register, OTP, password reset, guest promotion, token rotation) | The most complete module; see [Auth & session model](#auth--session-model) |
| `doctors` | 2 routes (`search`, `filter`) | Full (in-memory index + Postgres filtering) | Index is built once on boot and does not react to writes — see [Doctor search engine](#doctor-search-engine) |
| `users` | 0 routes | Full, but internal-only | `User` (table-inheritance root) CRUD used by `auth`/`customer`; no public `/users` endpoints yet |
| `clinics` | 0 routes | Empty (`ClinicsService` has no methods) | `Clinic` entity + repository exist and are already queried from `doctors.filter`; a standalone clinics API (list/detail/reviews) is not built |
| `customer` | 0 routes | Empty (`CustomerService` has no methods) | `Customer` entity (a `User` subtype) exists; favorites, recent searches, and bookings have entities/tables but no service or controller wiring yet |

## Path aliases

TypeScript path aliases (see `tsconfig.paths.json`) keep imports stable regardless of file depth:

| Alias | Resolves to |
|---|---|
| `@modules/*` | `src/modules/*` |
| `@shared/*` | `src/shared/*` |
| `@database/*` | `src/database/*` |
| `@config/*` | `src/config/*` |
| `@common/*` | `src/common/*` |

## Configuration

All config is loaded through `@nestjs/config` (`AppConfigModule`), validated at boot, and namespaced (`database`, `jwt`, `redis`, `mail`, `cloudinary`). `ConfigNames` (`src/config/config.enum.ts`) gives typo-safe dotted keys (e.g. `ConfigNames.JWT_SECRET` → `'jwt.secret'`) for `configService.getOrThrow(...)` calls. Copy `.env.example` to `.env` and fill in:

- `DB_URL`, `DB_PORT`, `DB_PASSWORD` — Postgres connection
- `JWT_SECRET` — signs both access and refresh tokens
- `REDIS_HOST`, `REDIS_PORT` — ioredis client (`shared/modules/redis.module.ts`, global provider `REDIS_CLIENT`)
- `EMAIL_USER`, `EMAIL_PASSWORD` — OTP delivery via `nodemailer`
- `API_KEY`, `API_SECRET`, `CLOUD_NAME` — Cloudinary (media uploads)

## Scripts

| Command | Purpose |
|---|---|
| `pnpm start:dev` | Run with watch mode |
| `pnpm build` | Compile via SWC (`nest build`) |
| `pnpm test` / `test:watch` / `test:cov` | Unit tests (Jest) |
| `pnpm test:e2e` | End-to-end tests (`test/jest-e2e.json`) |
| `pnpm lint` | `oxlint` over `src/` and `test/` |
| `pnpm format` | Prettier write |
