# Team B — Code Review Feedback (Project 2: DOCURA)

**Reviewed:** `health-app/team-b` · 227 TypeScript files, 2 test spec files  
**Standards Applied:** [`clean-code.md`](../../docs/standards/clean-code.md) · [`typescript.md`](../../docs/standards/typescript.md) · [`testing-jest.md`](../../docs/standards/testing-jest.md) · [`restful-api.md`](../../docs/standards/restful-api.md) · [DOCURA Requirements](../../docs/project-2-docura/requirements.md) · [Bootcamp Evaluation Rubric](https://developing-rumba-be2.notion.site/Elevate-Nodejs-Bootcamp-321a865666e2806f934cc3123376296c)

---

## 1. Executive Summary

Team B wrote a wide catalog of features with comprehensive domain models and BullMQ queues. The team implemented an innovative cancellation quote mechanism (`previewCancel`) with a 2-minute grace period in Redis to protect users against race conditions at the 24-hour cutoff, and properly tokenized credit cards without storing sensitive card details.

However, the submission exhibits severe technical and functional deficits against the standards:
1. **Practically Zero Automated Tests:** Out of 227 TypeScript files, only 2 spec files exist (`app.controller.spec.ts` and `appointment.service.spec.ts`), failing the core testing mandate (`JT-701`).
2. **Missing Module:** Module 7.B (**Ask AI / AI Assistant**) is completely unbuilt.
3. **Data Loss in Messaging:** The RabbitMQ microservice configuration uses `noAck: true`, dropping messages when consumers crash (`CC-504`).
4. **Security & Boundary Hygiene:** Missing `ValidationPipe` whitelisting, hardcoded broker credentials, missing Helmet, and no `/api/v1` route prefix.
5. **Missing Tooling Deliverables:** Missing `.env.example`, Dockerfile, and pre-commit hooks.

| Area | Verdict | Details |
| :--- | :---: | :--- |
| **Architecture & Modularity** | **Good** | Modular features, BullMQ processors, Redis caching |
| **Testing** | **Critical Deficit** | 2 spec files for 227 source files; business rules entirely untested |
| **Requirements Coverage** | **Partial** | Solid booking/cancellation flows, but AI Assistant is absent |
| **Reliability & Messaging** | **Major Risk** | `noAck: true` on RabbitMQ microservice causes dropped events |
| **Security & HTTP Hygiene** | **Needs Improvement** | No Helmet, unconfigured CORS, unvalidated payload properties |
| **Total Deliverables Score** | **27 / 35** | **Grade: B (78.2%)** |

---

## 2. Requirements Coverage Matrix

| Requirement | Status | Evidence | Notes |
| :--- | :---: | :--- | :--- |
| **M1: Auth & Guest Access** | ✅ | `src/modules/auth/` | Guest decorators (`@AllowGuest`), token service, OTP helper |
| **M2: Discovery & Search** | ✅ | `src/modules/catalog/`, `src/common/helpers/trie.ts` | Trie & fuzzy search ranker, doctor profiles, specialties |
| **M3: Availability & Slot Holds** | ✅ | `src/modules/appointment-holds/` | Hold creation, expiration processor with BullMQ |
| **M4: Payments & Saved Cards** | ✅ | `src/modules/card/`, `src/modules/payment/` | Tokenized cards (`gatewayToken`, `last4`), no CVV stored |
| **M5: Cancellation 24h Rule** | ✅ | `appointments.service.ts:72, 377` | Enforces 24-hour boundary (`FREE_CANCELLATION_WINDOW_MS`) with Redis quote |
| **M5: Reschedule 24h Rule** | ⚠️ | `appointments.service.ts:163` | Validates reschedule window, but relies on floating point math |
| **M6: Engagement & Reminders** | ✅ | `src/modules/notification/` | Reminder processor (`reminder.processor.ts`), notifications |
| **M7: Ask a Doctor** | ✅ | `src/modules/medical-questions/` | 24-hour answer workflow with BullMQ processor |
| **M7: AI Assistant (Ask AI)** | ❌ | Not implemented | **Missing Module:** No AI provider, no emergency detector, no AI tools |
| **Unit & Integration Tests** | ❌ | `src/**/*.spec.ts` | **Critical:** Only 2 tests exist across the entire repository |
| **HTTP Prefix & Security** | ❌ | `src/main.ts` | No `/api/v1`, no Helmet, no CORS configuration |

---

## 3. Categorized Findings & Actionable Fixes

### 3.1. Critical Findings

#### **CRIT-1 — Whole Repository — JT-701, JT-703 (critical): Near-total absence of automated tests.**
Across 227 TypeScript files implementing financial holds, cancellations, payments, and authentication, only 2 test spec files exist (`app.controller.spec.ts` and `appointment.service.spec.ts`). Core business logic—such as cancellation refund calculations, slot hold expiration, and doctor availability—has zero test coverage.

**Fix:**
Implement unit tests for all domain business rules. At minimum, write specs for:
1. `appointments.service.spec.ts`: Verify 24h boundary cancellation refund logic (at 24h, 23h59m, and 24h01m).
2. `appointment-hold.service.spec.ts`: Verify hold expiration and release.
3. `search-ranker.spec.ts`: Verify search ordering and specialty matching.

---

#### **CRIT-2 — `src/main.ts:11-18` — CC-504 (critical): `noAck: true` on RabbitMQ microservice enables silent message loss.**
Setting `noAck: true` instructs the RabbitMQ broker to consider messages acknowledged the instant they are dispatched over the network. If the consumer worker crashes or throws an unhandled error mid-processing, the message is permanently lost.

```ts
// Offending Code in src/main.ts:
app.connectMicroservice<MicroserviceOptions>({
  transport: Transport.RMQ,
  options: {
    urls: ['amqp://localhost:5672'],
    queue: 'notifications-queue',
    noAck: true, // <-- CRITICAL: Auto-acknowledges before execution
  },
});
```

**Why it is dangerous:** Notification, confirmation, and reminder jobs are silently dropped if the worker restarts, without retry or dead-letter queuing.

**Fix:**
Enable manual acknowledgments:
```ts
app.connectMicroservice<MicroserviceOptions>({
  transport: Transport.RMQ,
  options: {
    urls: [process.env.RABBITMQ_URL ?? 'amqp://localhost:5672'],
    queue: 'notifications-queue',
    noAck: false, // require explicit ack after successful processing
  },
});
```

---

#### **CRIT-3 — Entire Project — Module 7.B (critical): Complete omission of the AI Assistant requirement.**
Requirement Module 7.B (BR-39 through BR-46) specifies an AI assistant capable of instant triage with a mandatory medical disclaimer, emergency intent detection, doctor specialty search integration, read-only appointment inspection, and rate limiting (50/day patient, 10/day guest). This module is entirely absent from the codebase.

**Fix:**
Create `src/modules/assistant` with:
1. `assistant.service.ts`: Integration with LLM provider (e.g. Claude or OpenAI) via backend API key.
2. `emergency.util.ts`: Pre-flight keyword and regex scan for life-threatening emergencies (chest pain, stroke signs) that short-circuits the LLM call.
3. Strict system prompt forbidding diagnoses or prescription dosages.

---

### 3.2. Major Findings

#### **MAJ-1 — `src/main.ts:22-26` — CC-206, RS-301 (major): Incomplete global ValidationPipe.**
`main.ts` uses `StandardSchemaValidationPipe` with only `transform: true`. It lacks `whitelist: true` and `forbidNonWhitelisted: true`.
**Why it is dangerous:** Clients can submit unexpected or malicious properties that are not stripped, bypassing DTO contract boundaries.
**Fix:**
```ts
import { ValidationPipe } from '@nestjs/common';

app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
```

---

#### **MAJ-2 — `src/main.ts:8-45` — RS-006, RS-404, CC-406 (major): Missing security middleware and API prefix.**
`main.ts` does not call `app.use(helmet())`, does not configure CORS, and does not prefix routes with `/api/v1`.
**Fix:**
```ts
import helmet from 'helmet';

app.setGlobalPrefix('api/v1');
app.use(helmet());
app.enableCors({
  origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
  credentials: true,
});
```

---

#### **MAJ-3 — `src/main.ts:14` — CC-701, CC-702 (major): Hardcoded broker URL in bootstrap.**
`urls: ['amqp://localhost:5672']` is hardcoded directly in `main.ts` rather than read from configuration.
**Fix:**
```ts
urls: [configService.getOrThrow<string>('RABBITMQ_URL')],
```

---

#### **MAJ-4 — `src/modules/appointments/appointment.entity.ts:68` — CC-806, TS-104 (major): TypeORM numeric column typed as number without transformer.**
```ts
// Offending Code (src/modules/appointments/appointment.entity.ts:68):
@Column({type: 'numeric', precision: 10, scale: 2, nullable: true})
amount: number;
```
**Fix:**
Provide a `ColumnNumericTransformer` so `amount` is parsed as a real number rather than raw string.

---

#### **MAJ-5 — Whole Repository — Deliverables Checklist Deficit:**
- Missing `.env.example` in repo root.
- Missing Dockerfile and `docker-compose.yml`.
- Missing ESLint and Husky pre-commit hooks.

---

### 3.3. Minor Findings

* **MIN-1 — `src/modules/appointments/appointments.service.ts:125, 359` — CC-806:** Using `Number(paid.toFixed(2))` performs floating-point conversion on monetary amounts. Storing integer piastres/cents avoids rounding drift.
* **MIN-2 — `src/main.ts` — RS-001, RS-002:** Missing central `HttpExceptionFilter` and `TransformInterceptor`.

---

## 4. Commendations

1. **Cancellation Quote Grace Period:** Implementing `previewCancel` storing a temporary quote in Redis for 2 minutes guarantees that users confirming a cancellation right at the 24-hour boundary are not penalized by network latency.
2. **Card Tokenization Hygiene:** Saved cards in `saveCard.entity.ts` strictly store gateway tokens, brand, and masked `last4`, with zero storage of raw primary account numbers or security codes.
3. **Fuzzy Search & Ranking:** The inclusion of `trie.ts` and `search-ranker.ts` demonstrates proactive engineering for catalog discovery.
