/* =========================================================
   Tekk Connect — firebase-config.js
   Turns on REAL "Sign in with Google", bookmarks and comments.

   Until you paste real keys below, the site runs in DEMO MODE:
   a fake login saved only in the visitor's own browser, so you can test
   everything offline. Nothing here is secret: Firebase web keys are meant
   to be public. Security comes from the Firestore rules (see firestore.rules).

   SETUP (about 10 minutes, free "Spark" plan)
   1. Go to https://console.firebase.google.com  ->  Add project.
   2. Build -> Authentication -> Get started -> Sign-in method -> Google -> Enable.
   3. Authentication -> Settings -> Authorized domains -> add your site domain
      (for GitHub Pages: Shashikant-dev.github.io). "localhost" is already allowed.
   4. Build -> Firestore Database -> Create database (production mode).
   5. Firestore -> Rules -> paste the contents of firestore.rules -> Publish.
   6. Project settings (gear) -> Your apps -> Web (</>) -> register app ->
      copy the config values into the object below.

   NOTE: Google sign-in does not work when you double-click index.html
   (file://). Test it on http://localhost (e.g. "python -m http.server 8000"
   in this folder) or on your deployed site.
   ========================================================= */

window.FIREBASE_CONFIG = {
  apiKey: "PASTE_YOUR_API_KEY",
  authDomain: "PASTE_YOUR_PROJECT.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT.appspot.com",
  messagingSenderId: "PASTE_YOUR_SENDER_ID",
  appId: "PASTE_YOUR_APP_ID"
};
