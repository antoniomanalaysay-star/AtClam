# AtClam — Classroom Attendance System

Classroom attendance system with a FastAPI backend, web templates, and a Flutter client.  
**Smooth client-side landmarks + async SFace attendance.** **MediaPipe FaceMesh** runs **in-browser** (client-side, `requestAnimationFrame`, local smoothing); **SFace** recognition is **async/decoupled** server-side (`POST /api/recognize`) to mark attendance; **MiniFASNet anti-spoofing removed.** Fast no-DB `POST /api/landmarks/frame` + `GET /api/landmarks/mesh-layout`.

## Project layout

- `app.py` — consolidated FastAPI backend (auth, classes, attendance, face recognition, scanner, web routes)
- `Templates/` — web UI templates
- `static/` — web static assets
- `flutter_app/` — Flutter client
- `data/` — local data (legacy SQLite DB, faces/avatars, secrets)
- `models/` — ONNX model (SFace); MediaPipe FaceMesh built in
- `database_transfer.sql` — PostgreSQL transfer/export SQL (schema + data + face blobs)

## Requirements

- Python 3.10+
- PostgreSQL (the backend uses Postgres via `psycopg`)
- pip packages from `requirements.txt`
- Flutter 3.41+ for the `flutter_app/` client

## Setup

1. Create and configure Postgres database (default name: `AtClam`).
2. Copy/edit `.env` as needed:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=AtClam
DB_USER=postgres
DB_PASSWORD=root
HOST=0.0.0.0
PORT=8000
TOKEN_HOURS=168
# Optional: JWT_SECRET=...
```

3. Install dependencies and run:

```bash
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python3 app.py
# or: uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

4. Check health:

```bash
curl http://127.0.0.1:8000/health
```

Expected fields include `model_ready`.

## Deploy to Render

`render.yaml` is a Render Blueprint that deploys this app (API + web dashboard + camera UI) as one web service named `atclam` — matching `https://atclam.onrender.com`, which the Flutter build targets.

1. In Render, create a **Blueprint** from this repo (or point an existing `atclam` service at it).
2. Set the secret env vars:
   - `DATABASE_URL` — full Supabase/Render Postgres URL (preferred), **or** `DB_PASSWORD` plus the `DB_*` values already in the blueprint.
3. Deploy. The blueprint:
   - pins Python `3.11.9`,
   - installs the **headless OpenCV** build so MediaPipe works on Render's Linux image (no `libGL`),
   - runs `uvicorn` with proxy headers behind Render's HTTPS edge,
   - health-checks `/health`.

Render serves the site over **HTTPS**, so the browser camera (`getUserMedia`) is allowed. Free services sleep when idle; the first request after a sleep may take ~30s to wake.

## Face landmarks + async SFace

- **MediaPipe FaceMesh** provides 478-point landmarks (+ OpenCV); web runs **client-side**; `POST /api/landmarks/frame` no-DB stream; `GET /api/landmarks/mesh-layout`.
- **SFace** recognition restored, **async/decoupled** (`POST /api/recognize`); marks attendance; blink + motion liveness; **MiniFASNet removed**; no `onnxruntime`.
- Face-photo enrollment restored. Web renders smoothly; **Flutter `/landmarks/frame` is server-side (not client-side MediaPipe).**

## Database transfer

`database_transfer.sql` contains a PostgreSQL-ready transfer script generated from the local SQLite data in `data/attendance.db`, including:
- schema (tables/indexes/extensions)
- table data
- face image blobs from `data/faces/`
- identity sequence resets

Run it against your Postgres database (review first):

```bash
psql -h <host> -U <user> -d <db> -f database_transfer.sql
```

## Flutter app

From `flutter_app/`:

```bash
flutter pub get
flutter run
```

Set the backend URL in the app settings or via:

```bash
flutter run --dart-define=API_BASE_URL=http://<your-host>:8000
```

## Notes

- Default seeded admin (only when no admin exists): `Admintern / admin123`
- `data/attendance.db` is a legacy SQLite file; the running backend is configured for PostgreSQL.
- Back up `data/` and your Postgres database before migrations/deployments.
