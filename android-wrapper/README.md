# BANAFSHA Android

This is an isolated Android wrapper. It does not replace or restructure the Next.js web
application and does not create or modify Supabase tables, policies, users, or data.

## Production target

The Android WebView loads `https://banafsha-online.vercel.app`, using the existing web
authentication and backend. Internet access is required; offline learning is not yet
implemented.

## Debug testing

The **Build BANAFSHA Android APK** workflow creates a debug APK for internal testing.
It is not the permanent release package.

## Signed release

The **BANAFSHA Android Release** workflow builds a signed Release APK and AAB, verifies
their signatures, and publishes them with SHA-256 checksums as a GitHub Release. It
requires four GitHub Actions repository secrets:

- `ANDROID_KEYSTORE_BASE64`: base64-encoded JKS/PKCS12 keystore file.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: release key alias.
- `ANDROID_KEY_PASSWORD`: private-key password.

Generate the keystore once on a trusted computer, keep at least two secure offline
backups, and never commit or upload the raw keystore. Configure these values in GitHub
repository Settings → Secrets and variables → Actions. Never share passwords or
keystore contents in chat. Use the same keystore and alias for every future update.

Run the workflow manually with a version name and an increasing version code. The
GitHub Release is the durable distribution record; short-lived Actions artifacts are
not used as the long-term release location.

## Production URL prerequisite

The app loads `https://banafsha-online.vercel.app`. The connected Vercel team currently
exposes only the `banafsha-learning-adventure` project, and project/deployment lookup
cannot verify ownership or deployment mapping for `banafsha-online.vercel.app`.
Do not change the app URL, disable deployment protection, or alter Supabase security
as a workaround. Confirm this URL serves BANAFSHA without an interactive Vercel
protection/login gate before treating the Android build as production-ready.

## Scope and data

The Android shell uses existing web authentication and Supabase. It does not add or
migrate database tables. Internet access is required; offline lessons and progress
synchronization are not implemented.
