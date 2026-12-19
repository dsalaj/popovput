# Ticket 13: Multiple Save Slots & Save Export/Import

**Status:** Done

## Problem
- Progress is stored in a single `localStorage` key (`popovput-v1`), so starting a new character permanently overwrites the existing save with no way to keep multiple runs or back up a save.

## Requirements
- Support **3 save slots** (`popovput-slot-1`, `popovput-slot-2`, `popovput-slot-3`), automatically migrating any existing `popovput-v1` save into Slot 1 without data loss.
- Display the 3 slots on the landing screen so the player can resume any existing hero, start a new hero in an empty/chosen slot, or delete a slot with confirmation.
- Add **Izvezi snimak (JSON)** and **Uvezi snimak (JSON)** buttons in the Pause menu so players can back up, transfer, or share saves safely.
