# Ticket 07: Quick-Use Consumables (Smuđ & Ljuta šljivovica)

**Status:** Open

## Problem
- Only `Napitak zdravlja` is accessible from the main HUD action bar. Eating `Smuđ` (`fish`) or drinking `Ljuta šljivovica` (`rakija`) requires opening the Bag mid-combat.

## Requirements
- Add a secondary quick-consumable button (`#consumable`) on the HUD action bar (or cycleable slot) for `Smuđ` and `Ljuta šljivovica` with live item count and icon.
- Clicking uses/queues the active consumable (`fish` queues healing for the next turn; `rakija` drinks immediately for `+3 napada, +1 odbrane` for 12 turns), and right-clicking (or a small cycle button / hotkey `R`) switches between `Smuđ` and `Ljuta šljivovica` when the player carries both.
- Support keyboard shortcut (`5` / `E` when outside or `R` for quick consumable).
