# S11 — Admin dashboard setup

## What is in this stage
- Responsive admin sign-in screen.
- Firebase Authentication email/password sign-in.
- The UI requires the Firebase ID token custom claim `admin: true`.
- Read-only overview counts for `products`, `banners`, `archive`, and `inquiries`.
- Recent product and inquiry lists.

## Required setup
1. Create or select a Firebase project.
2. Register a Web App and add its configuration to a local `assets/js/firebase-config.js` file. Do not commit this file to the public repository.
3. Enable Email/Password in Firebase Authentication.
4. Create the administrator account.
5. Set the custom claim `admin: true` for the approved administrator using a trusted Admin SDK environment. Never set admin privileges from browser code.
6. Add Firestore security rules that check `request.auth.token.admin == true` for every admin collection. Public website reads should be limited to published content only.
7. Create collections: `products`, `banners`, `archive`, `inquiries`.

## Security notes
- Hiding the dashboard is not access control. Firestore rules must enforce every read and write.
- Do not put service-account credentials or Admin SDK private keys in this repository or browser code.
- Firebase web config is client configuration, not a secret, but this repository is public; use environment-specific configuration and restrict API usage appropriately.
- The admin UI currently provides read-only overview. Create/edit/delete workflows are a separate next step after the actual project, schema and rules are confirmed.

## Current status
Firebase project credentials, administrator account, custom claim and Firestore rules have not been supplied or configured. The admin page will therefore display a setup notice and will not connect until configured.