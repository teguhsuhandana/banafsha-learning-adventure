# BANAFSHA Android

This is an isolated Android wrapper. It does not replace or restructure the Next.js
application and does not create or modify Supabase tables, policies, users, or data.

## Production target

The Android WebView loads the verified production application at
`https://banafsha-learning-adventure.vercel.app`. The separate
`banafsha-online.vercel.app` project is not used by this Android release.

Android reuses the web application's Supabase authentication and database. Each parent
must sign in with their own account. Supabase Auth identifies the signed-in user, while
database Row Level Security must isolate that user's records. Internet access is
required; offline lessons are not implemented.

## Debug testing

The **Build BANAFSHA Android APK** workflow creates a debug APK for internal testing.
It is not the permanent release package.

## Signed release

The **BANAFSHA Signed Android Release** workflow builds a signed Release APK and AAB,
verifies their signatures, and publishes them with SHA-256 checksums as a GitHub Release.
It requires four GitHub Actions repository secrets:

- `ANDROID_KEYSTORE_BASE64`: base64-encoded JKS/PKCS12 keystore file.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: release key alias.
- `ANDROID_KEY_PASSWORD`: private-key password.

Use the same keystore and alias for every future update. Never commit or share the raw
keystore or its passwords.

## Release verification

Before distributing a new APK, verify the production URL, sign-in, sign-out, account
switching, and that one parent's records are not visible to another parent. A successful
APK build and signature check do not by themselves prove multi-account data isolation.

## Scope and data

The Android shell uses the existing web application and Supabase project. It does not
migrate or duplicate database data.
