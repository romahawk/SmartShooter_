# SmartShooter

SmartShooter is a basketball shooting tracker built with Next.js and Firebase.

## Sprint 1 Firebase Setup

1. Create a Firebase project at `https://console.firebase.google.com`.
2. Add a Web App in Project Settings and copy the Firebase config values.
3. Enable Authentication, then turn on the Email/Password sign-in provider.
4. Create a Firestore database.
5. Publish the rules from `firebase/firestore.rules` in Firestore Rules.
6. Copy your Firebase web app config into a local `.env.local` file:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Manual Sprint 1 Test

1. Visit `/signup` and create an account.
2. Log in at `/login`.
3. Confirm `/` redirects to `/login` after logging out.
4. Log a training session with multiple rounds.
5. Confirm the dashboard updates with real session stats.
6. Confirm the court heatmap uses the saved round zones and ranges.
7. Confirm a new account shows the empty dashboard state before logging data.
8. In Firestore, verify documents were created in `profiles`, `sessions`, and `rounds`.
9. Confirm Firestore rules prevent users from reading or writing another user's documents.
10. Run `npm run build` before shipping.

Firestore rules in `firebase/firestore.rules` limit profile, session, and round access to the signed-in user who owns the document.
