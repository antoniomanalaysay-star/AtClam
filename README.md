# AtClam — Classroom Attendance System

Classroom attendance system with a FastAPI backend, web templates, and a Flutter client.  
**Landmark-only mode:** **MediaPipe FaceMesh** 478-point landmarks + OpenCV image processing; **SFace recognition and MiniFASNet anti-spoofing have been removed.** No ONNX model. No face-identity matching or attendance auto-marking; fast `POST /api/landmarks/frame`.

## Project layout

- `app.py` — consolidated FastAPI backend (auth, classes, attendance, landmark scanner, web routes)
- `Templates/` — web UI templates
- `static/` — web static assets
- `flutter_app/` — Flutter client
- `data/` — local data (legacy SQLite DB, faces/avatars, secrets)
- `models/` — (no ONNX model needed; MediaPipe FaceMesh is built in)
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

## Face landmarks (landmark-only mode)

- **MediaPipe FaceMesh** provides 478-point landmarks (+ OpenCV); `POST /api/landmarks/frame` is a fast no-DB landmark-only stream.
- Blink + motion liveness still computed where applicable; **SFace recognition + MiniFASNet anti-spoofing removed**; no `onnxruntime`, no ONNX model.
- Web + Flutter use `/api/landmarks/frame`; web smooths landmark motion. **No face-identity matching / attendance auto-marking.**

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
