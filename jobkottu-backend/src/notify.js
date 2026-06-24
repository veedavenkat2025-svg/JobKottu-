// src/notify.js
//
// Sends a free push notification via Firebase Cloud Messaging whenever
// a new job is found. We send to a "topic" rather than individual
// device tokens - this means the Android app just subscribes to the
// topic "all_jobs" and the server never needs to track device tokens
// at all. Simple, free, and scales fine for an MVP.

const admin = require("firebase-admin");

const TOPIC = "all_jobs";

async function notifyNewJob(job) {
  const message = {
    topic: TOPIC,
    notification: {
      title: "New job posted",
      body: job.title,
    },
    data: {
      link: job.link,
      source: job.source,
    },
  };

  await admin.messaging().send(message);
}

async function notifyNewJobs(jobs) {
  for (const job of jobs) {
    try {
      await notifyNewJob(job);
    } catch (err) {
      // Don't let one failed notification stop the others
      console.error(`[notify] failed for "${job.title}":`, err.message);
    }
  }
}

module.exports = { notifyNewJobs, TOPIC };
