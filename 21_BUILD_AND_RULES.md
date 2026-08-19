# 21 | Build & Environment Rules

## 1. HARDWARE PERMISSIONS (Mobile)
- `CAMERA`: Required for Product photos, Reels.
- `RECORD_AUDIO`: Required for Live Talk, Video Auctions.
- `ACCESS_FINE_LOCATION`: Required for Spatial Discovery.

## 2. RELEASE PROTOCOL
- **Obfuscation**: Active for intellectual property protection.
- **Minification**: Active for binary size optimization.
- **Assets**: 100% Vector (SVG).
- **Manifest**: Enforce `hardwareAccelerated="true"` in AndroidManifest.xml.