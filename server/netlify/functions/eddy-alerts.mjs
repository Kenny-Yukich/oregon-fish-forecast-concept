// The morning alert run: one email per follower with what is new on the waters they follow (../../alerts.mjs).
// Runs at 8:05 and 10:05 am and 12:05 pm Pacific in winter (an hour later in summer). A run finds today's data in or waits
// for the next one: the daily data job (GitHub Actions) can start hours late. The last run sends whatever is there.
// Scheduled functions run only on the published deploy; "Run now" in the Netlify dashboard runs it by hand.
// A follower already handled today is skipped, so running it twice sends nothing twice.
import {netlifyEddy} from '../eddy-env.mjs';

export default async () => {
  const lastTry = new Date().getUTCHours() >= 20;
  const result = await netlifyEddy().runAlerts({waitForToday: !lastTry});
  return new Response(JSON.stringify(result), {headers: {'content-type': 'application/json'}});
};

export const config = {schedule: '5 16,18,20 * * *'};
