
/**
 * @fileOverview Ecosystem Build Integrity Guard.
 * Executed as a 'prebuild' hook to ensure critical module coordinates are reachable.
 * This prevents cryptic compiler errors mid-build by catching resolution failures early.
 */

const requiredNodes = [
  { id: '@livekit/components-styles', type: 'style' },
  { id: '@livekit/components-react', type: 'module' },
  { id: 'framer-motion', type: 'module' },
  { id: 'lucide-react', type: 'module' }
];

console.log('🌿 Jefis Build System: Auditing Ecosystem Coordinates...');

let failures = 0;

requiredNodes.forEach(node => {
  try {
    require.resolve(node.id);
    console.log(`  ✓ Node Synced: ${node.id}`);
  } catch (error) {
    console.error(`  ❌ Coordinate Missing: ${node.id}`);
    failures++;
  }
});

if (failures > 0) {
  console.warn(`\n⚠️  Integrity Alert: ${failures} coordinates are missing from the build map.`);
  console.warn('The build will proceed but may fail during the compilation phase.\n');
} else {
  console.log('\n✨ Build System Verified. Initiating Next.js Compilation node.\n');
}
