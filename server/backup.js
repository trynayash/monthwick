// The weekly backup email: the whole database (db.backupSql) attached to an email to the owner. Run by the
// Vercel schedule in app/api/backup-weekly/route.ts every Monday, and by the admin's "Email me a backup now".
import { gzipSync } from 'node:zlib';
import * as db from './db.js';
import * as mail from './mail.js';

const GZIP_OVER = 5 * 1024 * 1024; // past 5 MB the file is gzipped: email attachments top out around 25 MB

/** Sends the backup. With `skipIfRecent`, does nothing if one went out in the last 12 hours, so a schedule
 *  run delivered twice sends one email. Returns what was sent, or { skipped: true }. */
export async function emailBackup({ skipIfRecent = false } = {}) {
  if (!mail.mailConfigured()) throw new Error('Email is not set up, so the backup cannot be sent. Add SMTP_URL in the Vercel settings.');
  if (skipIfRecent && Date.now() / 1000 - await db.backupLastSent() < 12 * 3600) return { skipped: true };
  const { sql, tables, counts } = await db.backupSql();
  const day = new Date().toISOString().slice(0, 10);
  const big = Buffer.byteLength(sql) > GZIP_OVER;
  const file = big
    ? { filename: `monthwick-backup-${day}.sql.gz`, content: gzipSync(sql), contentType: 'application/gzip' }
    : { filename: `monthwick-backup-${day}.sql`, content: sql, contentType: 'application/sql' };
  const rows = Object.entries(counts).filter(([, n]) => n).map(([t, n]) => `  ${t}: ${n}`).join('\n') || '  (no rows yet)';
  const text = `The weekly Monthwick backup is attached: ${file.filename} (${Math.ceil(file.content.length / 1024)} KB, ${tables} tables).

Rows in it:
${rows}

Keep it somewhere private: it holds subscriber and enquiry email addresses.
To restore, load it into an empty database${big ? ' (unzip it first)' : ''}: turso db shell <name> < ${file.filename.replace(/\.gz$/, '')}

You can also download a backup any time from the admin: ${mail.BASE_URL}/admin`;
  await mail.mailOwner(`Weekly backup, ${day}`, text, [file]);
  await db.markBackupSent();
  return { sent: true, to: mail.ownerAddress(), file: file.filename, bytes: file.content.length, tables };
}
