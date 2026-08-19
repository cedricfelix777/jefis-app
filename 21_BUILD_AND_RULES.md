# 21 | Build Requirements & Environment Rules

## 1. PLATFORM TARGETS
- **Android**: API 34+ (Android 14). Manifest: `CAMERA`, `LOCATION`, `STORAGE`.
- **iOS**: Target 16.0+. Info.plist: `NSCamera`, `NSMicrophone`, `NSLocation`.

## 2. BUILD PROTCOLS
- **Minification**: Enabled for release APK.
- **Obfuscation**: Required for Dart code integrity.
- **Assets**: 100% vector (SVG) except for branding logo and level backgrounds.

## 3. RULES
- **No Inline Styles**: All values must pull from `08_STYLING_THEME_TOKENS.json`.
- **No Hardcoded Strings**: All text must pull from `messages/`.