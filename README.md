nterm
cat > /tmp/fix_game2.js <<'EOF'
const fs=require('fs');
const {execSync}=require('child_process');
let files=execSync("find src/app/gaming -name '*Client.tsx'").toString().trim().split('\n').filter(Boolean);
for(let f of files){
  let t=fs.readFileSync(f,'utf8'); let o=t;
    t=t.replace(/\(\{\s*params,\s*roomCode\s*\}:\s*Props\)/, "({ params, roomCode: roomCodeProp }: Props)");
      if(t!==o && !t.includes('roomCodeProp ??')){
          t=t.replace(/(\{\s*params,\s*roomCode: roomCodeProp\s*\}:\s*Props\)\s*\{)/, "$1\n  const roomCode = roomCodeProp ?? (params as any)?.roomCode;");
              fs.writeFileSync(f,t); console.log('fixed',f);
                }
                }
                console.log('DONE');
                EOF
                rm -rf .next
                pwd
ls -la apphosting*.yaml apphosting*.yml 2>/dev/null || echo "No apphosting.yaml files found"
grep -n "apphosting" firebase.json || echo "No apphosting in firebase.json"
cat firebase.json
firebase apphosting:backends:list


# Jefis | Digital Lifestyle Ecosystem# Jefis | Digital Lifestyle Ecosystem# Jefis | Digital Lifestyle EcosystemOut

This is a premium Digital Lifestyle Ecosystem designed for the **GLOBAL DIGITAL COMMUNITY**.

## ⚡ Ecosystem Status: Operational
- **Architecture**: Next.js 15 + React 19 (High-Fidelity)
- **AI Gateway**: Estel (Gemini 3.1 Flash-Lite) - Cost Optimized & Secured
- **Socialize Hub**: Instagram-Style Hybrid Carousel & Weighted Search
- **Lifestyle Tools**: 8 Strategic Nodes with Centralized Protocol Manual
- **Network**: RTDB Pulse Synchronization Deployed (<20ms latency)

## 📱 Mobile Build Instructions (Capacitor APK)

To generate and locate your fresh Android installer:

1. **Build & Copy APK**:
   Run the following command in your project terminal:
   ```bash
   npm run mobile:apk:dist
   ```

2. **Download APK**:
   Once the build completes, a file named **`jefis-ecosystem-debug.apk`** will appear in the **root directory** of this project. Right-click it and select "Download" to transfer it to your Android device.

## 🚀 Mobile Expansion (React Native & FlutterFlow)

If you are expanding beyond Capacitor to native React Native or FlutterFlow, refer to our specialized migration kits:
- [Mobile Migration Protocol](./docs/MOBILE_MIGRATION_KITS.md)

---
**Verdict:** Jefis is engineered for the **GLOBAL DIGITAL COMMUNITY**. 🌿🚀🛡️✨
