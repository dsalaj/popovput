# Ticket 01: Dynamic Bag Grid, Equipped HUD Icons & Active Buff Badge

**Status:** Done

## Problem
- The inventory bag grid in `menus.js` hardcodes 24 slots (`for(let i=0;i<24;i++)`), even though late-game players can hold more than 24 distinct items (unequipped gear + consumables + quest items + 15 trade wares).
- The HUD `Napad` and `Odbrana` buttons always show `steelSword` and `shield` instead of matching the player's currently equipped weapon and shield.
- Active combat buffs (`player.buffTurns` from `Ljuta šljivovica` or Gatara Senija) are only readable inside the inventory dialog rather than on the main HUD.

## Requirements
- Expand the inventory bag grid dynamically to fit all items (at least 24 slots, rounded up to full rows of 6).
- Update the HUD `Napad` and `Odbrana` button icons in `dress()`/`hud()` to reflect the currently equipped weapon (`Drveni štap`, `Lukavačka sablja`, `KROCA`, etc.) and shield (`Glogov štit`, `Okovani štit`, etc.).
- Display a compact active-buff badge on the main HUD showing remaining turns and bonuses whenever `player.buffTurns > 0`.
