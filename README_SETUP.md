# Phone alerts + home-screen app — setup (about 30 minutes, free)

What you get: the CSHS Portal as an app on the phone's home screen. Even when the app is closed, the phone
shows an **incoming call**, an **emergency alarm** (scheduled or sent by hand), **new messages** and portal
**notifications** — with strong vibration and a notification that stays on the screen until tapped.
While the app is open it also **rings** (looping ringtone with Answer / Dismiss).

> Honest limits of a web app: when the app is closed the phone plays its normal notification sound — a web app
> cannot loop a custom ringtone or open a full-screen call screen like Messenger's native app. For that you need a
> native Android/iOS app (this can be built later; the server part you set up here is reused as is).
> iPhone needs iOS 16.4 or newer and the app must be added to the Home Screen first.

## 1. Firebase (free) — the message sender
1. Go to https://console.firebase.google.com → **Add project** (any name, Analytics off).
2. **Project settings → General → Your apps → Web (</>)** → register an app → copy the `firebaseConfig` values.
3. **Project settings → Cloud Messaging → Web Push certificates → Generate key pair** → copy the key pair (VAPID key).
4. **Project settings → Service accounts → Generate new private key** → a `.json` file downloads. Keep it secret.

## 2. Apps Script (the portal)
1. Add the new file **Push.gs** and **PushAlertsPanel.html**; replace **Code.gs, Messenger.gs, Notifications.gs, Utils.gs,
   ClientHelpers.html, AdminDashboard.html, DRRMDashboard.html**.
2. **Project Settings (gear) → Script properties → Add** `FCM_SERVICE_ACCOUNT` = the **entire contents** of the `.json` file from step 1.4.
3. Deploy → Manage deployments → Edit → Version: **New** (accept the new permissions: external requests, triggers).
4. In the portal, as Admin: **Phone Alerts & Alarm → Start the every-minute sender** (or run `installPushTriggers` in the editor once).

## 3. Host the app shell (this `pwa` folder) — it must be on HTTPS
Edit **config.js** first: paste the web app URL (ends in `/exec`), the Firebase config and the VAPID key. Then upload the folder:
* **GitHub Pages** (easiest): new repository → upload the files of this folder → Settings → Pages → deploy from the main branch.
* or **Firebase Hosting**: `npm i -g firebase-tools`, `firebase login`, `firebase init hosting` (public folder `.`), `firebase deploy`.
* or Netlify / Cloudflare Pages: drag and drop the folder.

## 4. On every phone
1. Open the hosted address in Chrome (Android) or Safari (iPhone).
2. **Add to Home Screen** (Android: menu → *Install app*; iPhone: Share → *Add to Home Screen*).
3. Open the app from the home screen → tap **Turn on phone alerts** → *Allow*.
4. Log in to the portal as usual. The phone now appears under **Phone Alerts & Alarm → Registered phones**.
5. Test: **Send a test to my phone**, then lock the phone. For an alarm use **Send alarm now**.

## If no phone code is created (troubleshooting)
Open the app from the Home Screen, tap **Problem? Run the step-by-step check** (or open `check.html` on your site) and press **Run the check**.
Every line shows ✅ or ❌ with what to fix: HTTPS, Home Screen install (iPhone), the filled-in `config.js`, the Firebase scripts, notification permission,
the service worker, and the final phone-code step. Most common causes: `config.js` still has the `PASTE_…` text; the app was opened in Safari instead of from the
Home Screen icon (iPhone); the **Firebase Cloud Messaging API** / **FCM Registration API** is not enabled in Google Cloud for the project; the Web Push key was copied wrongly.
The page also shows the phone code with a **Copy** button, so the Admin can add the phone by hand (Phone Alerts & Alarm → Add a phone by hand).

## Tips
* Android: Settings → Apps → CSHS Portal → Notifications → set to **Urgent / make sound and pop on screen**; turn off battery optimisation for the app.
* Do not use "Do Not Disturb" if alarms must be heard.
* A person logging out stops alerts for them on that phone. Several phones per person are allowed (up to 5).
