# 21 | Build Requirements & Environment Rules

## 1. PLATFORM TARGETS
- **Android**: API 34+ (Android 14). 
- **iOS**: Target 16.0+ (iOS 16).

## 2. HARDWARE PERMISSIONS (Manifest/Info.plist)
### Android (AndroidManifest.xml)
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```
### iOS (Info.plist)
- `NSCameraUsageDescription`: Required for Reels capture and Product photos.
- `NSMicrophoneUsageDescription`: Required for Live Talk and Video Auctions.
- `NSLocationWhenInUseUsageDescription`: Required for local Marketplace GIS discovery.
- `NSPhotoLibraryUsageDescription`: Required for uploading from gallery nodes.

## 3. BUILD PROTOCOLS
- **Minification**: `minifyEnabled true`. Essential for reducing APK size on mobile hardware.
- **Obfuscation**: `shrinkResources true`. Protects Jefis intellectual property and Dart logic.
- **Asset Integrity**: 100% vector (SVG) for icons/branding. Images must be compressed to < 1MB on client-side before ingestion.

## 4. DESIGN & STYLING RULES
- **No Inline Styles**: All UI values MUST pull from `08_STYLING_THEME_TOKENS.json`.
- **Radius Protocol**: 3rem (48px) for primary containers; 999px (Full Pill) for CTAs.
- **Performance Barrier**: No more than 3 nested animations per viewport to maintain 60FPS.

## 5. CODEMAGIC / CI-CD SETUP
- **Workflow**: Trigger on `main` branch merge.
- **Environment**: Inject `GEMINI_API_KEY`, `VAPID_KEY`, and `AGORA_APP_ID`.
- **Artifacts**: Generate `.aab` for Android Play Store and `.ipa` for iOS App Store.
