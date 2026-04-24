# GirlDad Playbook — Android Build Guide

The Capacitor Android project is fully generated and ready. Follow these steps on your local machine to produce a signed AAB for Google Play.

---

## Prerequisites (one-time setup)

1. **Download Android Studio** → https://developer.android.com/studio
2. During install, let it install the Android SDK (API 34 / Android 14 recommended)
3. Install **Node.js v20+** → https://nodejs.org
4. Install **pnpm** → `npm install -g pnpm`

---

## Step 1 — Clone / download the project

Clone or download this Replit project to your local machine. The `android/` folder is already generated — you do not need to run any Capacitor scaffold commands.

---

## Step 2 — Rebuild the web bundle and sync

From inside `artifacts/girldad-playbook/`:

```bash
pnpm install
pnpm cap:build
```

This runs `vite build` then `cap sync android`, copying the latest web assets into the native project.

---

## Step 3 — Open in Android Studio

```bash
pnpm cap:open
```

Or manually: open Android Studio → **Open** → select the `artifacts/girldad-playbook/android` folder.

Let Gradle sync complete (first time takes a few minutes).

---

## Step 4 — Create a signing keystore (first time only)

In Android Studio:
**Build → Generate Signed Bundle / APK → Android App Bundle → Create new keystore**

Fill in:
- **Key store path** — save it somewhere safe (e.g., `~/girldad-release.jks`)
- **Password** — choose a strong password (save it — you'll need it for every update)
- **Alias** — e.g., `girldad`
- **Validity** — 25+ years

**Store this keystore file and passwords securely. You need the same keystore for every future update.**

---

## Step 5 — Build the signed AAB

**Build → Generate Signed Bundle / APK → Android App Bundle → Release**

Select your keystore, enter passwords → **Finish**

Output: `android/app/release/app-release.aab`

---

## Step 6 — Submit to Google Play

1. Go to https://play.google.com/console
2. Create a new app → **GirlDad Playbook**
3. Package name: `com.girldad.playbook`
4. Upload `app-release.aab` under **Production → Create new release**
5. Fill in store listing (description, screenshots, content rating)

---

## Updating the app

Whenever you make changes to the React app in Replit:

```bash
pnpm cap:build        # rebuild web + sync to Android
```

Then rebuild the signed AAB in Android Studio and upload a new release with an incremented `versionCode` in `android/app/build.gradle`.

---

## App details

| Field | Value |
|---|---|
| Package ID | `com.girldad.playbook` |
| Current version | 1.0 (versionCode 1) |
| Min Android | 6.0 (API 23) |
| Target Android | 14 (API 34) |
| Web dir | `dist/public` |
