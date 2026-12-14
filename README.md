# Kara-Okeyyy

**[Download the Android APK](https://github.com/Suturobery/KaraOkeyy/releases/latest/download/Kara-Okeyyy-v1.0.1.apk)** · [Release notes](https://github.com/Suturobery/KaraOkeyy/releases/tag/v1.0.1)

Android 7.0 or later. This is a debug-signed build. The APK includes the offline media. Online videos require an internet connection and may be unavailable for some songs. Microphone access is optional for voice activity scoring.

## Running from a source checkout

Download the APK above into the project root. The large media files are distributed inside the APK to avoid duplicating them in Git. Run the following with Python 3.11 or newer before desktop playback or a rebuild.

```sh
python scripts/restore-media.py Kara-Okeyyy-v1.0.1.apk
```

The script verifies the APK checksum and restores missing tracks and the stage video. Existing files are preserved.

Karaoke app with 28 catalog entries and local playback fallback.

## Windows playback

Double-click `Start Online.cmd` with Node.js installed. Keep the window open while singing. The launcher serves only the app and its media on a loopback address. Online playback uses the YouTube iframe player and the lyrics inside each video. Availability and arrangements vary by source. The existing display shows LOCAL when the app switches to a local recording. A switch mid-song uses the approximate percentage played, so timing can differ.

Open `index.html` directly for offline playback. The Android package must be rebuilt to include web changes.

## Tech stack

| Part | Technology |
| --- | --- |
| Interface and song catalog | HTML, CSS, and plain JavaScript in `index.html` |
| Music and microphone scoring | YouTube IFrame API, local media, Web Audio API, and `getUserMedia` |
| Android wrapper | Capacitor 8.6.3 and a small Java `BridgeActivity` |
| Android build | Gradle 8.14.3, Android SDK 36, and JDK 21 |
| Package manager | npm and `package-lock.json` |
| Offline assets | Local MP3 files, a WebM stage video, and a JPEG logo |

## Files to keep

| Path | Purpose |
| --- | --- |
| `index.html` | App UI, JavaScript, embedded 28-song catalog, and timed lyrics |
| `music/` | MP3 source library. Only the 28 tracks named by `audioSrc` in `index.html` are packaged. |
| `sky-stage.webm` | Stage background video |
| `1793094671818.jpg` | Logo used in the app |
| `package.json`, `package-lock.json` | Pinned Capacitor dependencies and build commands |
| `capacitor.config.json` | Android app identity and Capacitor configuration |
| `scripts/` | Copies the required offline assets and runs the Android build |
| `android/` | Native Android source, app permissions, Gradle wrapper, and launcher icons |
| `android/app/build/outputs/apk/debug/app-debug.apk` | Current installable APK |

## Generated files

`node_modules/` comes from `npm ci`. `www/` and `android/app/src/main/assets/public/` are copies made by `npm run android:sync`. Gradle generates `android/.gradle/`, `android/build/`, and the `build/` directories inside Android modules. The APK in `android/app/build/outputs/apk/debug/` must be saved before deleting that output directory.

The Android project also includes Capacitor's generated `capacitor-cordova-android-plugins/` module. Keep its source files and Gradle files. Its `build/` folder is generated.

## MP3 files outside the current catalog

The following nine files are currently unused by the app. They stay in the source library as alternate recordings or possible future songs. They are not included in the APK.

- `music/A Very Special Love Sarah Geronimo Karaoke Version.mp3`
- `music/Bakit Ba Ikaw Michael Pangilinan.mp3`
- `music/KAHIT MAPUTI NA ANG BUHOK KO.mp3`
- `music/Mahal Magmahal Esremborak Karaoke Version.mp3`
- `music/Multo Cup of Joe.mp3`
- `music/Nandito Ako Rob Deniel.mp3`
- `music/NOTHING S GONNA STOP US NOW Starship HD Karaoke.mp3`
- `music/Saksi Ang Langit December Avenue Karaoke.mp3`
- `music/SHE S GONE Steelheart .mp3`

## Rebuild the APK

Install Node.js 22 or newer, JDK 21, and Android SDK 36. Set `JAVA_HOME` to JDK 21 and `ANDROID_HOME` to the Android SDK. Then run:

```sh
npm ci
npm run android:build
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.
