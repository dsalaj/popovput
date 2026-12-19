# Ticket 10: Deathvetak Fast-Travel Route

**Status:** Done

## Problem
- Deathvetak sits in the far southwest corner of the 4× map (`1550, 5650`), requiring a long walk back and forth from Donji Lug and Lukavac.

## Requirements
- After completing the *Pozdrav iz Deathvetka* quest (`player.deathvetakQuest >= 3`), unlock a **Deathvetak fast-travel wagon stop** (`deathvetakWagon`) right at Deathvetak village.
- Update the existing Donji Lug (`wagon`) and Lukavac (`returnWagon`) carriage dialogs to offer Deathvetak as a destination once unlocked, using the animated wagon ride system along the western/southern highways!
- Show the Deathvetak travel option in the Journal (`journal()`) and on the world map (`availableSites()`).
