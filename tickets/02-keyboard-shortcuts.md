# Ticket 02: Keyboard Shortcuts

**Status:** Open

## Problem
- All combat actions, menus, and dialogs currently require mouse clicks; there are no keyboard shortcuts.

## Requirements
- Add a global `keydown` handler in `game.js` (disabled while typing inside text inputs or on the character creation screen).
- Support intuitive hotkeys:
  - `1` / `A` — Attack nearest enemy
  - `2` / `D` / `Space` — Toggle Guard (`Odbrana`)
  - `3` / `Q` — Queue Health Potion (`Napitak`)
  - `I` / `B` — Toggle Inventory (`Torba`)
  - `J` — Toggle Journal (`Dnevnik`)
  - `M` — Toggle World Map (`Karta`)
  - `P` / `Escape` — Pause / Close open dialog
  - `E` / `Enter` — Talk to NPC when indoors, or Cast/Pull when fishing
- Show hotkey hints in HUD button tooltips (`title` attributes).
