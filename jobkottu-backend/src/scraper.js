// src/scraper.js
//
// Runs every registered source, saves new jobs, and (later) is the
// place where you'd trigger a push notification for each new job.

const { fetchAllJobs } = require("./sources");
const { saveNewJobs } = require("./storage");
const { notifyNewJobs } = require("./notify");

async function runScrapeCycle() {
  console.log(`\n[scraper] starting run at ${new Date().toISOString()}`);

  const scrapedJobs = await fetchAllJobs();
  const newJobs = await saveNewJobs(scrapedJobs);

  console.log(
    `[scraper] scraped ${scrapedJobs.length} total, ${newJobs.length} are new`
  );

  newJobs.forEach((job) => console.log(`  NEW: ${job.title}`));

  if (newJobs.length > 0) {
    await notifyNewJobs(newJobs);
    console.log(`[scraper] sent ${newJobs.length} push notifications`);
  }

  return newJobs;
}

// Allows running `npm run scrape-once` directly for testing,
// separate from the scheduled server process.
if (require.main === module) {
  runScrapeCycle()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("[scraper] fatal error:", err);
      process.exit(1);
    });
}

module.exports = { runScrapeCycle };
