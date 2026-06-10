# Holy Wars

Holy Wars is a static browser incremental game about building a kingdom, raising holy armies, recovering relics, and defeating the Evil One. The active game has been rebuilt as a single vanilla HTML/CSS/JS app with no build step and no external runtime dependency.

## Play

Open `index.html` in a browser.

The game autosaves to `localStorage` every 20 seconds. Use **Save / Export** from the top bar or Command page to copy a portable save string. Importing that string restores the same run in another browser.

## Current Game Loop

- Gather gold and wood manually, then automate income with workers.
- Build structures to unlock mines, barracks, faith, paper, steel, relics, quests, magic, spirit units, unicorns, and prestige.
- Promote units through Pages, Squires, Knights, Paladins, Master Paladins, spirit summons, Angels, Seraphim, and Divine Archons.
- Fight a sequential campaign of enemies and bosses with battle power, spirit power, relic requirements, rewards, and casualties.
- Send Master Paladins on relic hunts for fragments, artifact progress, and unicorn discoveries.
- Craft the Curious Map, elemental pendants, Enchanted Saddle, and Tome of Benediction.
- Use the Archmage Tower for mana, Time Warp, Fireball, Transmutation, Imbued Weapons, Rapture, and Winged Blessing.
- Defeat the Evil One to earn Purified Essence and unlock prestige upgrades.

## Project Layout

- `index.html` - active app shell.
- `dist/css/holywars.css` - rebuilt responsive UI.
- `scripts/game.js` - active game engine, renderer, save system, economy, combat, quests, relics, magic, and prestige.
- `images/` - reused icon assets from the original project.
- `Archived/`, `Descriptions.txt`, and `Incremental Ideas.txt` are retained as historical source material.

## Development Notes

This project intentionally avoids a package manager and build pipeline. Changes can be tested by refreshing `index.html`.

Useful checks:

```bash
node --check scripts/game.js
google-chrome --headless=new --disable-gpu --no-sandbox --dump-dom file://$PWD/index.html
```

The save schema is versioned under the `holyWars.rebuiltSave.v2` localStorage key.
