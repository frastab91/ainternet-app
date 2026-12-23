# Public replica

`snapshot.json` is the versioned, sanitized export of the public app. Its initial value is a **day-zero template**. After a controlled instance is live and snapshot publication is approved, the daily GitHub workflow can update this file.

A clone includes public proposals, aggregate vote counts, tasks, public display profiles, public release and round records, and the current reviewed canvas. Credentials, hashes, voter identities, private appeals and unpublished review materials never belong here.

Run `npm run preview` to see the snapshot locally in read-only mode. Run `npm start` to create a separate writable community.

See the [production plan](../docs/production.md) for private backups and the scheduled public export.
