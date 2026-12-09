# Evolune database update

The updated `User` model adds `initial_reflection_completed`. SQLAlchemy's `create_all()` does not add columns to an existing table, so run this once against the `evolune_db` database in pgAdmin's Query Tool:

```sql
ALTER TABLE users
ADD COLUMN IF NOT EXISTS initial_reflection_completed BOOLEAN NOT NULL DEFAULT FALSE;
```

This preserves existing users and marks their initial reflection as incomplete. If you already have a user who completed a reflection outside this implementation, update that user's value manually after verifying their state.

## Session secret

Add a `SESSION_SECRET` value to `backend/.env`. Use a long random private value. Do not commit `.env` or share the secret. The fallback in `main.py` is only for local development and must be replaced before deployment.

## Install frontend dependency

From the project root run `npm install`. This installs `react-router-dom` and updates the lockfile. Do not delete `package-lock.json`; let npm update it.

## Run

Terminal 1:

```powershell
cd backend
uvicorn main:app --reload
```

Terminal 2, from the frontend project root:

```powershell
npm start
```

The frontend sends requests with `credentials: 'include'` so the browser can store and send the signed session cookie.
