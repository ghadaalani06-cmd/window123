# Cloud sync and notifications setup

The app now stores wellness data, in-app notifications, and push-device registrations in Cloud Firestore under the authenticated user's UID. Sign in with the same account on each device to load the same wellness profile and notification inbox.

## Required one-time Firebase setup

The repository includes `firebase.json` and `firestore.rules`. Deploy the rules to the existing Firebase project before relying on cloud sync:

```bash
npm install
npx firebase-tools login
npx firebase-tools use find-a1709
npx firebase-tools deploy --only firestore:rules
```

If Firebase CLI asks to initialize the project, do not overwrite the existing app configuration; select the existing project `find-a1709`.

The rules restrict each user's wellness data, notification records, and push-device records to that signed-in Firebase UID. Do not replace them with public read/write rules.

## What syncs

- Wellness logs, habits, journal entries, nutrition, mood, sleep, water, and profile-related context state are saved to `users/{uid}/appData/wellness`.
- Notification records and read/delete changes sync through `users/{uid}/notifications`.
- FCM browser registration tokens are stored per user/device in `users/{uid}/devices`.

## Verification

1. Deploy Firestore rules.
2. Sign in on device A and add a water, activity, sleep, mood, journal, or nutrition entry.
3. Open the app on device B and sign in with the same account.
4. Confirm the wellness entry and notification appear.
5. Mark the notification read or delete it on device B; confirm the change appears on device A after its live notification listener updates.

Push delivery to a device in the background additionally requires a trusted server/Cloud Function to send FCM messages to the stored device tokens. Never put Firebase Admin credentials in the browser.
