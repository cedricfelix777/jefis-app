# 10 | Animation Rebuild Recipes

## 1. REACTION PULSE
- **Physics**: `Curves.elasticOut`
- **Logic**: Scale 0.1 -> 1.8 -> 0.0 (Duration: 800ms).
- **Trigger**: Double-tap signal.

## 2. TICKER TAPE
- **Physics**: `Linear`
- **Logic**: Continuous translation on X-axis. Pause when `is_reel_playing == true`.
- **Velocity**: 40px/sec.

## 3. PAGE TRANSITION (LEVEL 1)
- **Mode**: `SharedAxisTransition` (Horizontal)
- **Duration**: 300ms.
- **Hardware**: Dispose of off-screen nodes instantly.

## 4. ESTEL FAB PULSE
- **Physics**: `Pulse` (Opacity 0.4 to 1.0)
- **Trigger**: Idle State (> 5s).

## 5. REEL SLIDING WINDOW
- **Physics**: `Curves.easeInOut`
- **Logic**: Active node ± 2 hydrated. Total unmount for distant nodes.