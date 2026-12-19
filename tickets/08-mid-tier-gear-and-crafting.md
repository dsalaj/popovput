# Ticket 08: Mid-Tier Gear & Monster-Drop Crafting

**Status:** Open

## Problem
- There is a steep equipment gap between Donji Lug starter gear (9–15 coins) and Lukavac steel gear (65–115 coins).
- Rare monster drops (`bearPelt`, `woodHeart`, `baukHorn`, `coalOre`, `coalCore`, `tusk`, `wereFang`) can currently only be sold for coins.

## Requirements
- Add mid-tier craftable/purchasable gear bridging Donji Lug and Lukavac, each with its own icon and hero visual treatment in `sprites.js`:
  - **Medvjeđi ogrtač** (`bearArmor`, body slot): `+4 odbrane · +10 zdravlja` — crafted from `2× Medvjeđe krzno + 1× Srce šume + 18 novčića`.
  - **Lovački nož / Šumska sjekira** (`hunterAxe`, weapon slot): `+5 napada` — crafted from `2× Veprova kljova + 1× Ugljena ruda + 20 novčića` (or bought from Lovac Jovan / blacksmith crafting).
  - **Rogati šljem** (`hornHelm`, head slot): `+3 odbrane · +6 zdravlja` — crafted from `1× Rog bauka + 1× Medvjeđe krzno + 22 novčića`.
  - **Šumski napitak snage** (or **Eliksir od ugljenog jezgra**): crafted consumable/tonic from `1× Srce šume + 1× Napitak` (restores full HP + SP, or grants battle buff) and crafting `Napitak zdravlja` from herbs/drops.
- Expose a **Radionica / Izrada** section in `shop()` (blacksmiths) and/or `inventory()` showing available crafting recipes with ingredient counts and one-click crafting.
