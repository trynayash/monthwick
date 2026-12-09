// The weekly backup email (server/backup.js), run by Vercel Schedules: see "weekly-backup" in vercel.json.
// This is a private function: only Vercel's scheduler can invoke it, and handleSchedule answers anything
// else with 400. A run that fails shows as a 500 in the project's Schedules history.
import { handleSchedule } from '@vercel/schedules';

export const POST = handleSchedule(async metadata => {
  const { emailBackup } = await import('@/server/backup.js');
  const r = await emailBackup({ skipIfRecent: true });
  console.log(`${metadata.name} ${metadata.executionId}:`, JSON.stringify(r));
});
