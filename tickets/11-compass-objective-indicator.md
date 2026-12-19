# Ticket 11: Minimap Compass & Off-Screen Objective Indicator

**Status:** Open

## Problem
- On the 4× expanded world map (`10400 × 6720`), the active quest objective is often far outside the minimap's zoom radius, forcing players to open the full world map repeatedly just to see which direction to walk.

## Requirements
- When the tracked `objective()` is outside the minimap's visible circle, draw a crisp **gold directional arrow** pinned to the rim of the minimap pointing toward the objective.
- Display a compact distance/direction label (e.g. `↗ 420m`) right beneath the minimap `#radar` button whenever an active objective exists, updating live as the player moves.
