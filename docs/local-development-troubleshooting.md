# Local Development Troubleshooting

## 1. `.env` is not being read

Check that the file is in the repository root, not under `docs/`, and that the name is exactly `.env`.

```bash
pwd
ls -la .env package.json
cat .env | sed -n '1,40p'
npm run env:check -- --mode local
```

If the shell still does not see the variables, load them manually for the current terminal:

```bash
set -a
source .env
set +a
```

## 2. Prisma `DATABASE_URL` is missing

Prisma needs `DATABASE_URL` at the project root before `prisma migrate deploy` or `prisma seed` can run.

If the local database is not reachable, migrations and seed will fail until PostgreSQL is running and the URL points at that database.

## 3. Docker permission denied

If Docker exists but the current user cannot reach the daemon socket, either run the container with `sudo` or add the user to the `docker` group.

Option A: run with `sudo`.

```bash
sudo docker run --name kurd-courses-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=kurd_courses \
  -p 5432:5432 \
  -d postgres:16
```

Option B: add the current user to the docker group.

```bash
sudo usermod -aG docker $USER
```

Then log out and log back in.

## 4. Container already exists

If the local Postgres container already exists, remove it first.

```bash
sudo docker rm -f kurd-courses-postgres
```

## 5. Local command sequence

Run the normal local setup steps in this order:

```bash
npm run env:check -- --mode local
npm run prisma:migrate:deploy
npm run prisma:seed
npm run build
```

If you want a single chained command, use:

```bash
npm run env:check -- --mode local && \
  npm run prisma:migrate:deploy && \
  npm run prisma:seed && \
  npm run build
```

## 6. Local setup helper

If your local PostgreSQL database is already running, you can use the helper script:

```bash
npm run local:setup
```

That runs env validation, Prisma generation, migrate deploy, and seed in sequence.
