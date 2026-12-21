# BANAFSHA Android release signing — owner checklist

The release key is the permanent identity of package `id.banafsha.learning`.
Keep it private and preserve it for every future app update.

## 1. Generate the key on your own trusted computer

Install a Java JDK (Java 21 is suitable), open Terminal or PowerShell in a private
folder, and run:

```bash
keytool -genkeypair -v -keystore banafsha-release.jks -alias banafsha-release -keyalg RSA -keysize 4096 -validity 10000 -storetype JKS
```

Keytool prompts for passwords and certificate details. Use a strong, unique password.
Do not put passwords directly in the command line. Store the keystore and passwords
in a password manager / encrypted backup. Keep two offline backups in separate safe
locations. Never commit the keystore to Git.

## 2. Encode the keystore for GitHub Actions

Linux:
```bash
base64 -w 0 banafsha-release.jks
```

macOS:
```bash
base64 < banafsha-release.jks | tr -d '\n'
```

PowerShell:
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("banafsha-release.jks")) | Set-Clipboard
```

Copy the encoded value directly into the GitHub secret form. Do not paste it into
a chat, issue, commit, or workflow log.

## 3. Add four repository Actions secrets

Open repository Settings → Secrets and variables → Actions → New repository secret.
Create exactly these names:

- `ANDROID_KEYSTORE_BASE64` — the complete one-line base64 output.
- `ANDROID_KEYSTORE_PASSWORD` — the keystore password.
- `ANDROID_KEY_ALIAS` — `banafsha-release`.
- `ANDROID_KEY_PASSWORD` — the private-key password.

If keytool used the same password for the key and keystore, the last two password
secrets contain the same value. Do not send the values to anyone.

## 4. Run the release

Open Actions → **BANAFSHA Android Release** → Run workflow. For the first release,
use version name `1.0.0`, version code `1`, and tag `android-v1.0.0`.
The workflow builds and verifies a signed APK and AAB, then publishes both plus
SHA-256 checksums to the GitHub Release.

For every subsequent update, increase the version code and use the exact same
keystore and alias. Never regenerate or replace the key for an existing install.

## Important

The Android app currently points at `https://banafsha-online.vercel.app`. The Vercel
connection available to this workspace cannot verify that hostname's project mapping
or production deployment. The signed package should not be described as fully
production-validated until that URL is confirmed to serve the intended BANAFSHA
application without an interactive deployment-protection screen, and the installed
app is tested on the phone.
