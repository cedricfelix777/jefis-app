# 10 | Animation Rebuild Recipes

## 1. REACTION PULSE
- **Physics**: `Curves.elasticOut`
- **Logic**: Scale 0.1 -> 1.8 -> 0.0 (Duration: 800ms).

## 2. TICKER TAPE
- **Physics**: `Linear`
- **Logic**: Continuous translation on X-axis. Pause when `is_reel_playing == true`.

## 3. PAGE TRANSITION
- **Mode**: `SharedAxisTransition` (Horizontal)
- **Duration**: 300ms.

## 4. ESTEL FAB
- **Physics**: `Pulse` (Opacity 0.4 to 1.0)
- **Trigger**: Idle State.