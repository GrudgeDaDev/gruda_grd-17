// The Grudge Lords player learning module: what a new player (or the game's AI teaching them) needs, taken
// from the game's own source at the commit below. Every section names the file it was read from.
export const SOURCE = { world: "@racalvin/grudge-lords", commit: "37497105", read: "2026-12-15" };

export const MODULE = {
  id: "grudge-lords.player-learning",
  version: "1.1.0",
  game: "Grudge Lords",
  world: SOURCE.world,
  sourceCommit: SOURCE.commit,
  audience: "new players, and the in-game AI that teaches them",
  lessons: [
    {
      id: "opener",
      title: "Escape the brig",
      source: "escape.js, intro.js",
      steps: [
        "You wake a prisoner in the brig of a pirate galleon in a storm. Skip the film if you want.",
        "Step 1 of 3: pick a race (Human, Barbarian, Dwarf, Elf, Orc, or Undead). The body in the cell changes with it.",
        "Step 2 of 3: pick a class and the kit it starts with.",
        "Step 3 of 3: name yourself. The sea offers names, or type your own. Place leftover points with + on the right.",
        "Press BREAK YOUR CHAINS. That leaves the cell.",
        "Then read the arms card (YOUR CLASS: TAKE UP YOUR ARMS) and press E or click TO ARMS.",
        "The kraken has the ship. The card teaches the hands: LMB to attack, C to block, double-tap a direction to dodge, E to grab.",
      ],
    },
    {
      id: "combat",
      title: "Your hands in a fight",
      source: "escape.js (class card)",
      keys: [
        ["LMB", "attack with your weapon; hold to charge"],
        ["C", "block"],
        ["AA / DD / SS", "double-tap a direction to dodge"],
        ["RMB", "focus: look down your sights"],
        ["MMB", "battle jump (ranger and thief: grapple; mage and priest: blink)"],
        ["E", "grab, use, hold on"],
        ["1-5", "skills; hold to charge"],
        ["R", "class item skill"],
        ["F", "class skill"],
        ["I", "Main Panel: skills, class tree and crafting"],
      ],
    },
    {
      id: "landing",
      title: "Heroes Island",
      source: "tester/welcome.js, design.md 2026-12-11",
      steps: [
        "You wash up on Heroes Island, the shared beta island where testers and builders live.",
        "If your crew member is down in the surf: hold RMB beside them and tap E to bring them back.",
        "Gather at your faction banner, then hold the signal fire against the next scout.",
        "Your tester book is the scroll at the left edge: send notes, and vote once in the Heroes Council on what gets tuned next.",
      ],
    },
    {
      id: "harvest",
      title: "Gathering",
      source: "design.md 2026-12-13 and 2026-12-14",
      keys: [
        ["Z", "switch between harvest and combat"],
        ["1 / 2 / 3 / 4 / 5", "axe, pick, nearby farming, rod, knife (in harvest)"],
        ["hold E", "gather what you aim at"],
        ["Q", "toggle tool and unarmed in harvest; swap weapons in combat"],
      ],
      facts: [
        "Aim before the swing; yield lands on contact.",
        "Three strikes clear a stone node, five a tree.",
        "Leaving or taking a hit interrupts gathering.",
        "Berry bushes give fibre, wild fruit and wood; fruit feeds first aid.",
        "Soft plants bend as you pass; trees and rocks block.",
      ],
    },
    {
      id: "camp",
      title: "Stake your camp",
      source: "recipes.js, design.md 2026-11-30 and 2026-12-14",
      steps: [
        "Start with a Level 1 Camp Deployment in your bag; use it with E at the claim altar.",
        "Placing a camp makes a claim ring: building only stands inside it.",
        "Craft at a Camp Bench (Quick Craft): Wood, Cloth, Bone, Food, First Aid, Weapons, Armour, Camping and Defense.",
        "A deployment costs 100 Driftwood Logs to craft again; salvage wrecks and gather to stock up.",
      ],
    },
    {
      id: "build",
      title: "Build mode",
      source: "buildkeys.js, buildtabs.js, builder.js",
      keys: [
        ["B", "open and close build mode (the build hammer)"],
        ["H / J", "previous / next piece"],
        ["Y", "tier"],
        ["L", "turn the piece"],
        ["LMB", "place it"],
        ["U", "upgrade the piece at your crosshair"],
        ["K", "take it down for half its materials back"],
      ],
      tabs: ["Camp & Claim", "Foundations & Floors", "Walls & Gates", "Roofs & Stairs", "Houses", "Benches & Stations", "RTS Production", "Defense & Towers", "Farming", "Storage", "Decor & Lights"],
      facts: [
        "Pieces snap to a 3 m grid and to their neighbours; the ghost turns red where a piece can't stand.",
        "Placing spends materials from your bag; a placed piece rises over a few seconds, faster with crew hammering.",
        "Roofs sit on wall tops; a Sloped Wall fills one roof side and matches the roof pitch (L mirrors it).",
        "Residential doors are at least 2.2 m clear.",
      ],
    },
    {
      id: "world",
      title: "Who's who",
      source: "lore.js, hero.js, design.md 2026-12-14",
      factions: ["Crusade", "Fabled", "Legion"],
      classes: ["warrior", "raider", "ranger", "thief", "mage", "priest", "worge", "verduror"],
      professions: ["Miner", "Forester", "Mystic", "Chef", "Engineer"],
      facts: [
        "Attributes: 20 plus 7 per level, counting the first.",
        "Party crew within 5 m can revive a downed teammate at half health.",
        "Accepted Spawn parties can cross factions; team heals cover your faction and your own crew.",
      ],
    },
  ],
};
