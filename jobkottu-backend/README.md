# JobKottu backend (free tier)

Scrapes Indian job notification sites and writes new jobs to Firebase
Firestore. Runs on a GitHub Actions schedule - no server to host, no
hosting bill.

## One-time setup

### 1. Firebase project
1. Go to console.firebase.google.com -> Add project -> name it `JobKottu`
2. Build -> Firestore Database -> Create database -> pick a region close to
   India (e.g. `asia-south1`) -> start in test mode
3. Project settings (gear icon) -> Service accounts -> Generate new private
   key. This downloads a JSON file - **do not commit this file to git.**
4. Project settings -> Add app -> Android -> enter your app's package name
   -> download `google-services.json` for your Android Studio project

### 2. GitHub repo secret
1. Open the downloaded service account JSON file, copy its entire contents
2. In your GitHub repo: Settings -> Secrets and variables -> Actions ->
   New repository secret
3. Name it `FIREBASE_SERVICE_ACCOUNT`, paste the JSON contents as the value

That's it. Push this code to GitHub and the workflow in
`.github/workflows/scrape.yml` will run automatically every 30 minutes,
scrape jobs, save new ones to Firestore, and send a push notification
for each one.

## Running locally (for testing)

```bash
npm install
export FIREBASE_SERVICE_ACCOUNT="$(cat /path/to/your-service-account.json)"
npm run scrape-once
```

## Adding more job sources

Write a new file in `src/sources/` that exports an async `fetchJobs()`
returning `[{ title, link, source, fetchedAt }]` (see `freejobalert.js`
as a template), then register it in `src/sources/index.js`. Nothing
else needs to change.

## Android app side (what you build next)

- Add the Firebase Android SDK + Cloud Firestore SDK to your app
- Read the `jobs` collection directly from Firestore (sorted by
  `createdAt` descending) - no API server involved
- Subscribe the app to the FCM topic `all_jobs` so it receives a push
  notification whenever the scraper finds a new job
