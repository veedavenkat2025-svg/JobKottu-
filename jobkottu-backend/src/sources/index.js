// src/sources/index.js
//
// To add a new website, write a new file in this folder following the
// same shape as freejobalert.js (export an async fetchJobs() that
// returns an array of { title, link, source, fetchedAt }), then add it
// to this list. Nothing else in the app needs to change.

const freejobalert = require("./freejobalert");

const SOURCES = [
  freejobalert,
  // sarkariresult,   <-- example of how you'd add a second source later
  // naukri,
];

async function fetchAllJobs() {
  const results = await Promise.allSettled(
    SOURCES.map((source) => source.fetchJobs())
  );

  const allJobs = [];
  results.forEach((result, i) => {
    const sourceName = SOURCES[i].SOURCE_NAME;
    if (result.status === "fulfilled") {
      console.log(`[${sourceName}] fetched ${result.value.length} jobs`);
      allJobs.push(...result.value);
    } else {
      // One source failing (site down, layout changed, blocked) should
      // never crash the whole scrape - just log it and move on.
      console.error(`[${sourceName}] failed:`, result.reason.message);
    }
  });

  return allJobs;
}

module.exports = { fetchAllJobs };
