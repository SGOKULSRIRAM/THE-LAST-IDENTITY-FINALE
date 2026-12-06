# Firebase setup

The app uses Firebase Authentication (Google) and Cloud Firestore. The web
configuration in `app.js` is public client configuration; never put service
account keys in this repository.

## What is configured

- Firebase project: `the-last-identity-demo`
- Firestore: `(default)` database in `asia-south1` (Mumbai), created in
  production mode
- Google sign-in: enabled
- Authorized OAuth domain: `sgokulsriram.github.io`
- Google sign-in uses a popup because redirect sign-in may fail on GitHub Pages
  in browsers that block cross-site storage. Allow popups for the site.
- First application administrator: the verified Google account configured in
  `app.js` as `BOOTSTRAP_ADMIN_EMAIL`

The first successful sign-in with that verified account creates its `staff`
document with the `admin` role. Other accounts are denied until an admin
authorizes them. Local demo login remains browser-only and does not write to
Firestore.

## Publish Firestore rules

In Firebase Console, open **Firestore Database → Rules**, replace the editor
contents with `firestore.rules`, then click **Publish**. The app expects:

- `staff/{firebase-auth-uid}` for role and active status
- `appData/current` for fictional prototype records

The rules deny access to unapproved accounts and restrict which top-level app
data sections each role can change. Do not loosen these rules to `allow
read, write: if true`.

## Authorize additional staff

1. Have the staff member sign in once with Google at the deployed app.
2. In Firebase Console, open **Authentication → Users** and copy their UID.
3. While signed in as an app administrator, use **User Management → Authorize
   Google account** to enter that UID, email, display name, and role.
4. Use **Deactivate** to revoke their Firestore access on subsequent requests.
   Their current screen may still display data already loaded, so ask them to
   sign out or reload after deactivation.

The client saves the prototype state in a single Firestore document; it is
intended only for small, fictional demonstrations, not real case files or
production workloads. Never store biometric samples, Aadhaar numbers, or
identifiable real-world case data here.

## Local checks

Open the project through a local HTTP server (not `file://`) and use Google
sign-in after adding `localhost` to Firebase Authentication's authorized
domains. Local demo mode is available without Firebase access.
