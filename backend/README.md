# Hisobda Backend

Native `Hisobda` ilovasi uchun **offline-first sync backend**. Ilova ma'lumotlarni doim local SQLite'da saqlaydi; internet bo'lganda `sync_queue` navbatidagi yozuvlar shu backendga yuboriladi.

## Stack

- **Express** + **Prisma** + **PostgreSQL** (Supabase Postgres'ni ulash tavsiya qilinadi)
- **JWT** (30 kunlik token) + **bcrypt** (parol hash)
- Autentifikatsiya: **telefon raqam + parol**

## Ishga tushirish

```bash
cd backend
npm install
cp .env.example .env
```

`.env`'ni to'ldiring:

```
DATABASE_URL="postgresql://postgres:PASSWORD@HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:PASSWORD@HOST:5432/postgres"
JWT_SECRET=random-uzun-satr
PORT=5000
```

Supabase'da: **Project Settings → Database → Connection string**
- `DATABASE_URL` — **Transaction pooler** (port 6543, `?pgbouncer=true`)
- `DIRECT_URL` — **Direct connection** (port 5432, migratsiyalar uchun)

Jadvallarni yaratish:

```bash
npx prisma migrate dev --name init
```

Ishga tushirish:

```bash
npm run dev      # development, auto-reload
npm run build    # prisma generate + tsc
npm start        # production (dist/server.js)
```

## API

### Auth (`/api/auth`)
| Method | Path | Body | Izoh |
|---|---|---|---|
| POST | `/register` | `phone, password, firstName, familyName?` | Yangi hisob, JWT qaytaradi |
| POST | `/login` | `phone, password` | JWT qaytaradi |

### Users (`/api/users`) — Bearer token kerak
| Method | Path | Izoh |
|---|---|---|
| GET | `/profile` | Joriy foydalanuvchi |
| PUT | `/:id` | Ism/familiya yangilash |
| DELETE | `/:id` | Hisobni o'chirish (cascade) |

### Transactions (`/api/transactions`) — Bearer token kerak
| Method | Path | Izoh |
|---|---|---|
| GET | `/` | Barcha tranzaksiyalar (yangi qurilmada to'liq tortib olish) |
| POST | `/` | Upsert (uuid bo'yicha, idempotent) |
| PUT | `/:uuid` | Tahrirlash |
| DELETE | `/:uuid` | O'chirish |

### Savings (`/api/savings`) — Bearer token kerak
| Method | Path | Izoh |
|---|---|---|
| GET | `/` | Sandiq tarixi |
| POST | `/` | Upsert |
| DELETE | `/:uuid` | O'chirish |

## Sync arxitekturasi

1. Ilova **local SQLite**'ga yozadi (darhol, internet kerak emas)
2. Har bir yozuv `sync_queue` jadvaliga navbatga qo'yiladi (`enqueueSync`)
3. Internet paydo bo'lganda `syncManager.processQueue()` navbatni ketma-ket shu backendga yuboradi:
   - `CREATE` → `POST /api/{table}`
   - `UPDATE` → `PUT /api/{table}/:uuid`
   - `DELETE` → `DELETE /api/{table}/:uuid`
4. Backend `uuid` bo'yicha **upsert** qiladi — bir xil yozuv ikki marta yuborilsa ham xato bermaydi (idempotent)

Native ilova tarafidagi kod: `Hisobda/src/database/syncManager.ts`, `syncQueueService.ts`.

## Deploy (Railway)

1. https://railway.app → "New project" → "Deploy from GitHub repo"
2. Root papka sifatida `backend/` ni ko'rsating
3. Environment variables: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `NODE_ENV=production`
4. Build command: `npm run build`
5. Start command: `npm start`
