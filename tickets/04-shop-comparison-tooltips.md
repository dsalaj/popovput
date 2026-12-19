# Ticket 04: Shop Stat-Comparison Tooltips

**Status:** Done

## Problem
- In blacksmith shops (`shop()` in `menus.js`), items list their raw stats, but players have to remember or manually check what they currently wear in that slot to see whether an item is an upgrade.

## Requirements
- In `shop()`, compare each listed piece of gear against the player's currently equipped item in the same slot (`equippedItem(item.slot)`).
- Display a clear stat-delta line (e.g. `+3 odbrane · +12 zdravlja u odnosu na Kožna kapa`, or `Prazan slot`) with positive deltas highlighted in green and negative deltas in coral/red.
