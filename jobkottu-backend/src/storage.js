// src/storage.js
//
// Stores jobs in Firebase Firestore (free Spark tier) instead of a
// local file - this is what lets the GitHub Actions runner persist
// data between runs, and what lets the Android app read jobs directly
// without needing your own API server.

const admin = require("firebase-admin");

function initFirebase() {
  if (admin.apps.length > 0) return; // already initialized

  // The service account JSON is passed in as an environment variable
  // (set as a GitHub Actions secret - see .github/workflows/scrape.yml)
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountJson) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT environment variable is not set. " +
        "See README for how to set this up."
    );
  }

  const serviceAccount = JSON.parse(serviceAccountJson);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

function db() {
  initFirebase();
  return admin.firestore();
}

// Firestore document IDs can't contain "/", so we hash the job link
// into a safe ID. This also means re-scraping the same job naturally
// overwrites the same document instead of creating a duplicate -
// dedup happens automatically just by using this as the doc ID.
function linkToDocId(link) {
  return Buffer.from(link).toString("base64").replace(/[/+=]/g, "_");
}

// Takes freshly scraped jobs, writes any that are NEW to Firestore,
// and returns only the new ones (the list you'd send notifications for).
async function saveNewJobs(scrapedJobs) {
  const firestore = db();
  const jobsRef = firestore.collection("jobs");
  const newJobs = [];

  for (const job of scrapedJobs) {
    const docId = linkToDocId(job.link);
    const docRef = jobsRef.doc(docId);
    const existing = await docRef.get();

    if (!existing.exists) {
      await docRef.set({
        ...job,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      newJobs.push(job);
    }
  }

  return newJobs;
}

async function getLatestJobs(limit = 50) {
  const firestore = db();
  const snapshot = await firestore
    .collection("jobs")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => doc.data());
}

module.exports = { saveNewJobs, getLatestJobs };
