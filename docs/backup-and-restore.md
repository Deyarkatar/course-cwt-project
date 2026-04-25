# Backup And Restore

## Scope

This runbook covers the PostgreSQL database that backs users, courses, payments, refunds, payouts, audit logs, and recovery tokens.

## Backup Strategy

- Use managed PostgreSQL automated backups with point-in-time recovery if the provider supports it.
- Take at least one full backup every day.
- Take an additional backup before schema migrations, release cutovers, and payout-heavy change windows.
- Keep the final retention period and restore policy documented by the operations owner.
- Do not rely on application seed data as a backup strategy.

## Restore Test Checklist

1. Restore the database into an isolated target.
2. Point a temporary `DATABASE_URL` at the restored instance.
3. Run `npx prisma generate` and `npx prisma validate` against the restored target.
4. Confirm a login, a public course query, a payment lookup, a ledger lookup, and a job route still work.
5. Verify that the restore did not duplicate users, orders, payments, or ledger entries.
6. Record the restore date, target, duration, and owner.

## Ownership

- Primary owner: platform operations.
- Secondary owner: finance operations, because the ledger and payout history must be recoverable.
- Escalation owner: platform lead or release manager.
