# Ticket 06: Active Combat Skill (Power Strike / Kroca Strike)

**Status:** Open

## Problem
- Stamina (`SP`) is currently only spent on `Odbrana` (3 SP). Outside enemy special-attack turns, SP sits capped with no offensive outlet.

## Requirements
- Add an active offensive combat skill queued for the next turn (`power` action, costing 3 SP):
  - Standard weapons: **Snažan udar** — deals 1.65× damage and ignores enemy toughness (`tough`).
  - With `KROCA` equipped: **Žar Kroce** — deals 1.8× damage, ignores toughness, and restores extra HP (`+6`).
- Add a dedicated HUD action button (`#power`) with its own icon/visual feedback, keyboard shortcut (`4` / `F`), and distinct hit effect + sound.
- Cannot be combined with `Odbrana` or `Napitak` on the same turn (mutually exclusive queued action).
