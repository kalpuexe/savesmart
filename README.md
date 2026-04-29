# SaveSmart — APK Build Instructions

## What's in this folder

```
savesmart-project/
├── package.json           ← Dependencies + scripts
├── capacitor.config.json  ← Android app config
├── public/
│   ├── index.html         ← HTML shell (dark theme)
│   └── manifest.json      ← PWA manifest
├── src/
│   ├── index.js           ← React entry point
│   └── App.js             ← Full SaveSmart app (all screens)
└── README.md              ← This file
```

## Build the APK (5 commands)

### Prerequisites
- Node.js 18+ → https://nodejs.org
- Android Studio → https://developer.android.com/studio
- After installing Android Studio, open it once and let it download the Android SDK

### Step 1: Install dependencies
```bash
cd savesmart-project
npm install
```

### Step 2: Build the React app
```bash
npm run build
```

### Step 3: Add Android platform
```bash
npx cap add android
npx cap sync
```

### Step 4: Fix the dark theme (important!)

Open `android/app/src/main/res/values/styles.xml` and replace with:

```xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.NoActionBar">
        <item name="android:statusBarColor">#080810</item>
        <item name="android:navigationBarColor">#080810</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowBackground">#080810</item>
    </style>
    <style name="AppTheme.NoActionBar" parent="AppTheme">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
    </style>
</resources>
```

### Step 5: Build APK

**Option A — From terminal:**
```bash
cd android
./gradlew assembleDebug
```
APK location: `android/app/build/outputs/apk/debug/app-debug.apk`

**Option B — From Android Studio:**
```bash
npx cap open android
```
This opens the project in Android Studio. Then:
1. Wait for Gradle sync to finish
2. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
3. Click the notification link to find the APK

### Quick one-liner (after initial setup)
```bash
npm run build && npx cap sync && cd android && ./gradlew assembleDebug
```

## Share the APK

The debug APK at `android/app/build/outputs/apk/debug/app-debug.apk` can be:
- Shared via WhatsApp/Telegram/Drive
- Installed on any Android phone (enable "Install from unknown sources")
- Uploaded to the hackathon submission

## For the hackathon demo

If you need to run it quickly without building an APK:
```bash
npm start
```
This opens it at `http://localhost:3000` in the browser — works great for screen sharing demos.
