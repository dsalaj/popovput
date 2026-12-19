# Ticket 09: Dungeon Exploration Objects & Persistence

**Status:** Open

## Problem
- Coal mine dungeons (`PK Šikulje` and `PK Lukavačka Rijeka`) currently only contain enemies, an entrance NPC, and a shrine—side corridors have no interactive loot or rest points.
- Re-entering a dungeon always resets all enemies and bosses without tracking cleared status, and there is no fast-return from the shrine after defeating the boss.

## Requirements
- Add interactive dungeon objects in both `PK Šikulje` and `PK Lukavačka Rijeka`:
  - **Ugljena žila** (Coal ore veins): mineable once per run for `Ugljena ruda` (`coalOre`) and coins.
  - **Rudarski sanduk** (Supply crates): lootable for coins and a `Napitak zdravlja` or `Ljuta šljivovica`.
  - **Rudarski žar** (Warming brazier / rest camp): once-per-run rest point restoring HP and SP midway through the dungeon.
- Track cleared dungeon bosses (`player.clearedMines`) so re-entry acknowledges prior victory and offers an optional rematch or peaceful exploration, and let the Jute Shrine offer a one-click **Povratak na površinu** shortcut once the mine boss is defeated.
