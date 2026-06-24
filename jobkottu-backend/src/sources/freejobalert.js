// src/sources/freejobalert.js
//
// Scrapes FreeJobAlert.com - an Indian government job notification site.
// Every job posting on this site lives at a URL containing "/articles/",
// so instead of relying on fragile CSS class names (which the site can
// change anytime), we target that URL pattern. This is more robust.
//
// Each source file must export an async function fetchJobs() that
// returns an array of: { title, link, source, fetchedAt }

const axios = require("axios");
const cheerio = require("cheerio");

const SOURCE_NAME = "freejobalert";
const URL = "https://www.freejobalert.com/latest-notifications/";

async function fetchJobs() {
  const response = await axios.get(URL, {
    headers: {
      // Identify as a normal browser - some sites block requests
      // with no User-Agent header at all.
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    },
    timeout: 15000,
  });

  const $ = cheerio.load(response.data);
  const jobs = [];
  const seenLinks = new Set();

  $('a[href*="/articles/"]').each((_, el) => {
    const title = $(el).text().trim();
    let link = $(el).attr("href");

    if (!title || !link) return;

    // Skip junk: nav links, very short text, duplicate links
    if (title.length < 8) return;
    if (!link.startsWith("http")) {
      link = new URL(link, URL).toString();
    }
    if (seenLinks.has(link)) return;
    seenLinks.add(link);

    jobs.push({
      title,
      link,
      source: SOURCE_NAME,
      fetchedAt: new Date().toISOString(),
    });
  });

  return jobs;
}

module.exports = { fetchJobs, SOURCE_NAME };
