import cron from 'node-cron';
import { runNightlyReports } from '../modules/reports/reports.service';
import { runAlertScans } from './alertScanner';
import { env } from '../config/env';

export function startScheduler(): void {
  // Nightly report — runs at 00:05 every day
  cron.schedule('5 0 * * *', async () => {
    console.log('[Cron] Running nightly reports...');
    try {
      const results = await runNightlyReports();
      console.log('[Cron] Nightly reports done:', results);
    } catch (err) {
      console.error('[Cron] Nightly report error:', err);
    }
  }, { timezone: env.CRON_TZ });

  // Alert scanner — runs every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    console.log('[Cron] Running alert scans...');
    try {
      await runAlertScans();
    } catch (err) {
      console.error('[Cron] Alert scan error:', err);
    }
  }, { timezone: env.CRON_TZ });

  console.log('[Cron] Scheduler started (tz:', env.CRON_TZ, ')');
}
