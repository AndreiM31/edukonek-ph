# Making EduKonek PH work across devices (laptop ↔ phone)

The app now saves accounts, posts and requests in **Firebase Firestore** (free Spark plan).
Every device that opens your website reads the same data, live.

## 1. Create the Firebase project
1. Go to https://console.firebase.google.com → **Add project** (name it anything; Analytics not needed).
2. **Build → Firestore Database → Create database** → pick a location near you (e.g. `asia-southeast1`) → start in **test mode**.
3. Open the **Rules** tab, paste the contents of `firestore.rules`, press **Publish**.
4. **Project settings (gear icon) → Your apps → Web (</>)** → register an app → copy the config values.

## 2. Add the keys to your project
1. In your project folder run:  `npm install firebase`
2. Copy `.env.example` to `.env` and paste the 4 values from step 1.4.
3. Restart `npm run dev` (Vite only reads `.env` on startup).

Copy the new files into `src/Components/` (keep `public/sw.js` in `public/`), and `App.jsx` into `src/`.

## 3. Open it on your phone
- **Easiest for testing (same Wi-Fi):** run `npm run dev -- --host`, then open the "Network" URL on your phone.
  In-app pop-ups work. System notifications need HTTPS, so they won't show on this plain-http link.
- **For real use / system notifications:** deploy to an https host (Firebase Hosting, Vercel or Netlify are free).
  `npm run build`, then upload the `dist` folder. Remember to add the same 4 `VITE_FIREBASE_*` values in the host's
  environment-variable settings.

## 4. Test it
1. Laptop: sign up as a **College Dean** (pick a school), log in, Publish → tick "Send push notification".
2. Phone: sign up as a **Student at the same school**, log in, tap 🔔 → "Turn on device notifications".
3. Publish again from the laptop → the phone shows a pop-up within a second or two.

## Limits to know about
- The database rules in `firestore.rules` are **open** (prototype only). Anyone with the link could read or change data.
  Passwords are stored as salted hashes, not plain text, but real security needs Firebase Authentication + stricter rules.
- Notifications show while the site is open (or just backgrounded) on the phone. Alerts to a **closed/locked** phone need
  Firebase Cloud Messaging plus a small Cloud Function. `public/sw.js` is already ready to receive those.
- Accounts made before this update (stored in the old browser-only list) won't exist. Sign up again.
