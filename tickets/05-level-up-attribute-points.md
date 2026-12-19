# Ticket 05: Level-Up Attribute Points

**Status:** Done

## Problem
- Leveling up (`gain()` in `game.js`) increases HP and damage automatically, but `Snaga`, `Spretnost`, and `Mudrost` remain frozen at their starting values for the entire game.

## Requirements
- Track unspent attribute points on `player.statPoints` (initial `0`; grant `+1` on every level-up in `gain()`).
- Show a glowing `+N` indicator on the hero HUD portrait when `player.statPoints > 0`.
- Inside `inventory()`, allow spending unspent points via `+` buttons next to `Snaga`, `Spretnost`, and `Mudrost`, immediately updating derived stats (`maxHP`, `maxSP`, `damage`, `speed`, `healing`), HUD, and save state.
- For existing saves at level > 1 without `statPoints` previously granted, initialize `statPoints` cleanly without breaking saves.
