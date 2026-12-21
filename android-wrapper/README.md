# BANAFSHA Android

This is an isolated Android wrapper. It does not replace or restructure the Next.js
web application and does not create or modify Supabase tables, policies, users, or data.

## Production target

The Android WebView is configured to load:

`https://banafsha-online.vercel.app`

The app therefore uses the existing web authentication and backend. An internet
connection is required. This first edition does not provide offline lessons or
offline progress synchronization.

## Build a debug APK

The repository workflow **Build BANAFSHA Android APK** creates the native
Capacitor Android project in the CI runner and builds a debug APK. It does not
commit generated Android/Gradle files into the web app source tree.

Run the workflow manually from GitHub Actions, then download the
`banafsha-android-debug-apk` artifact. A debug APK is for installation/testing;
a distributable signed release requires a separately managed Android signing key.

## Important deployment prerequisite

Before the APK can be considered usable, the production URL must resolve to the
BANAFSHA app and allow an Android WebView to access it without an interactive
Vercel deployment-protection gate. The connected Vercel project currently does
not list `banafsha-online.vercel.app` as one of its project domains, and the
connected team's deployment lookup did not find that hostname. Do not disable
deployment protection or change Supabase security as a workaround. Verify the
URL's ownership/project mapping and access policy first.
