# Ticket 03: Audio Controls & SFX Mute Toggle

**Status:** Done

## Problem
- Players can toggle background music (`#music`) and voice narration (`#toggleVoice`), but there is no way to mute sound effects (SFX) or manage audio settings from one place.

## Requirements
- Add `sfxMuted` state persisted in `player` (and respected by `sound()`, `uiSound()`, `noiseBurst()`, `chime()`, `woodKnock()`, and procedural SFX).
- Add an Audio Controls section inside the Pause dialog (`pause()`) to toggle Music, SFX, and Voices independently with live status labels.
