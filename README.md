# MediSlot Clinic Appointment Booking System

**Set B** — ITUE301 Open-Book Practical Examination

Project name: `itue301-exam-24CE138-C2`

## Run Instructions

### MongoDB
1. Install MongoDB Community Server or use MongoDB Atlas.
2. Create a database named `medislot`.
3. Copy `backend/.env.example` to `backend/.env`.
4. Set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
5. Run `cd backend && node seed.js` to seed/link three doctors and the two doctor login accounts.

For doctor login, create or update a User document directly in MongoDB with `role: "doctor"`. The public register endpoint always creates `patient` users.
The seed script also links each seeded doctor to a doctor login account. Demo credentials: `doctor@medislot.com` / `Doctor@123` for Dr. Aarav Shah and `kavya@medislot.com` / `Doctor@123` for Dr. Kavya Patel. Change these passwords before deploying anywhere other than a local exam demo.
After signing in as Dr. Kavya Patel, the app opens her dedicated dashboard at `/doctor/kavya-patel`. Doctor queues and status changes are scoped to the logged-in doctor profile.

### Backend
```powershell
cd backend
npm install
npm start
```
The backend starts with `node server.js` on `http://localhost:5000`.

### Frontend
```powershell
cd frontend
npm install
npm run dev
```
Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000` if needed.

## API Maturity
This API reaches **Richardson Maturity Model Level 2**. It uses resource-based URLs and the standard HTTP methods/status codes; response representations are JSON, but it does not implement HATEOAS links. JWT-protected resources use Bearer authentication.

## Bundle-Size and Lazy-Loading Evidence
Run `npm run build` before and after the lazy-loading change. Record exact gzip/uncompressed values here after the required measurement run.

| Build | Main JS bundle | DoctorPanel chunk | Notes |
|---|---:|---:|---|
| Before lazy loading | 267.49 kB (84.56 kB gzip) | None; eagerly included | Baseline build |
| After lazy loading | 270.79 kB (85.67 kB gzip) | 3.98 kB (1.50 kB gzip) | Doctor-specific panels in separate chunk |

The screenshot in the report should show the build output containing a separate `DoctorPanel` chunk and DevTools Network under Slow 3G showing that chunk only after `/doctor` is opened.

## Cache Response-Time Evidence
Clear or expire the cache, then collect three `GET /api/v1/doctors` MISS timings and three HIT timings in Postman and enter them here.

| Sample | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 105.15 | 20.16 |
| 2 | 181.01 | 18.66 |
| 3 | 95.11 | 22.06 |
| Average | 127.09 | 20.29 |

Interpretation: the HIT average is expected to be lower because it returns the cached JavaScript object and avoids a MongoDB query.

## Scaling Analysis
With three backend instances behind a load balancer, an in-memory `node-cache` is instance-local, so cache contents and invalidation do not synchronize; use Redis or another shared cache with a shared `doctors:all` key. The in-process `EventEmitter` also exists only inside each instance, so use a durable queue such as RabbitMQ, Redis Streams, or Kafka and a shared worker/listener. The slot clash check can still race across instances because each instance queries and inserts before either can be certain another insert is complete; add a MongoDB unique compound index on `{ doctorId: 1, date: 1, timeSlot: 1 }` and map duplicate-key errors to 409, or use a transaction/atomic reservation. These changes keep the HTTP services stateless and centralize shared state and concurrency control in MongoDB and external infrastructure.

## Database Error Evidence
Examples include validation errors for missing required fields (`400` with a message list), duplicate email (`11000`) returning `409`, and invalid IDs/cast errors (`400`). The error handler never exposes a stack trace.

## Console Evidence
After a successful booking, the `POST /api/v1/appointments` requestLogger line should appear before the 2-second `[REMINDER] done` log. The listener is asynchronous, so it does not delay the `201` response.

## Submission
- Public GitHub repository: `itue301-exam-24CE138-C2`
- PDF: `24CE138_SetB_Report.pdf`
