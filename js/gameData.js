// js/gameData.js

// Edit these tier names and ranges if you want a different stat curve or tier language.
export const StatScales = {
    tiers: [
        { name: "Tier 1", range: "0-5%" },
        { name: "Tier 2", range: "6-15%" },
        { name: "Tier 3", range: "16-25%" },
        { name: "Tier 4", range: "26-35%" },
        { name: "Tier 5", range: "36-45%" },
        { name: "Tier 6", range: "46-55%" },
        { name: "Tier 7", range: "56-65%" },
        { name: "Tier 8", range: "66-75%" },
        { name: "Tier 9", range: "76-85%" },
        { name: "Tier 10", range: "86-93%" },
        { name: "Tier 11", range: "94-98%" },
        { name: "Tier 12", range: "99-100%" }
    ],
    labels: {
        strength: ["Weakling", "Peon", "Thug", "Brawler", "Titan-Kin", "Powerhouse", "Destroyer", "World-Shaker", "Colossus", "Star-Crusher", "God-Tier", "Omniversal"],
        durability: ["Glass-Like", "Sturdy", "Tough", "Hardened", "Armored", "Unyielding", "Iron-Clad", "Diamond-Core", "Indestructible", "Reality-Resistant", "Absolute", "Omniversal"],
        speed: ["Stationary", "Sluggish", "Brisk", "Swift", "Blur", "Sonic", "Mach-5", "Hypersonic", "Light-Speed", "Warp-Factor", "Timeless", "Omniversal"],
        iq: ["Dim", "Simple", "Ordinary", "Sharp", "Scholar", "Expert", "Strategist", "Tactician", "Genius", "Polymath", "Cosmic-Mind", "Omniversal"],
        fighting: ["Clumsy", "Scrapper", "Trained", "Fighter", "Combatant", "Martialist", "Weapon-Master", "Duelist", "Slayer", "Warmaster", "God-Fighter", "Omniversal"]
    }
};

// These are the source pools for each wheel. Add or remove entries here to change the spin content.
export const WheelPools = {
    race: [
        "Human", "Elf", "Dwarf", "Orc", "Goblin", "Vampire", "Werewolf", "Demon", "Angel", "Dragonkin",
        "Android", "Spirit", "Ent", "Beastman", "Merfolk", "Celestial", "Void-Walker", "Titan", "Slime", "Golem",
        "Shadow-Stalker", "Insectoid", "Siren", "Necromancer", "Lich", "Centaur", "Harpy", "Cyclops", "Kitsune",
        "Gorgon", "Jotun", "Dryad", "Phoenix", "Seraphim", "Godborn", "God Race", "Primordial", "Astral Warden", "Abyssal Noble"
    ],
    mutation: [
        "Symbiote", "Demon-Hybrid", "Werefolk", "Cyber-netic", "Spectral-Echo", "Feral Bloom", "Arcane Scar",
        "Moon-Tether", "Star-Quake", "Aether Coil", "Time", "Justice", "War", "Chaos", "Decay", "Wisdom",
        "Life", "Death", "Storm", "Void", "Light", "Shadow", "Blood", "Nature", "Frost", "Fire", "Love",
        "Hate", "Fate", "Dreams"
    ],
    racePower: [
        "Flight", "Regeneration", "Breath Attack", "Phasing", "Shadow Step", "Toxic Touch", "Hyper-Metabolism",
        "Hive Mind", "Gravity Control", "Sound Manipulation", "Bone Armor", "Astral Drift", "Root Grip",
        "Chronic Hiccups", "Involuntary Glow", "Sticky Skin", "Fragile Bones", "Venom Spit", "Thorn Burst",
        "Lunar Sprint"
    ],
    backstory: [
        "The Last Survivor", "Accidental God", "Cursed Scholar", "Street Rat", "Disgraced Royal",
        "Reincarnated Hero", "Failed Experiment", "The Chosen One", "The Eternal Wanderer", "Void-Born",
        "Lost Lottery", "Local Paperboy", "Temple Escapee", "Battle-Clone", "Astral Orphan"
    ],
    weapons: [
        "Sword", "Dagger", "Club", "Bow", "Gun", "Staff", "Wand", "Orb", "Grimoire", "Spear", "Axe", "Hammer",
        "Scythe", "Warhammer", "Halberd", "Whip", "Shield", "Rapier", "Katana", "Crossbow", "Pistol", "Rifle",
        "Sniper", "Claymore", "Flail", "Nunchaku", "Sai", "Bo Staff", "Blowgun", "Throwing Star", "Boomerang",
        "Slingshot", "Pickle", "Banana", "Cat", "Rubber Chicken", "Toaster", "Spoon", "Mop", "Lamp", "Bazooka",
        "Chainsaw", "Spatula", "Crescent Blade", "Meteor Pike"
    ],
    enchantments: [
        "Infinite Edge", "Self-Repairing", "Life-Steal", "Elemental Burst", "Weightless", "Vorpal", "Rust-Magnet",
        "Slippery Grip", "Broken Handle", "Heavy As Lead", "Squeaky Sound", "Dull-Blade", "Soul-Focus", "Phase Bite"
    ],
    extraPowers: [
        "Time Freeze", "Telepathy", "Pyrokinesis", "Necromancy", "Reality Anchoring", "Weather Control",
        "Density Shift", "Minor Levitating", "Invisibility only when still", "Glowing Eyes", "Mirror Step",
        "Star Sight", "Gravity Snare"
    ],
    weakness: [
        "Sunlight Sensitivity", "Water Allergy", "Iron Weakness", "Glass Cannon", "Magical Drain", "Phobia",
        "Slow Metabolism", "Fragile Psyche", "Moon Fever", "Noise Sensitivity"
    ],
    apex: [
        "Chrono-Lock", "World Eater", "Reality Weaver", "Celestial Judge", "Void Sovereign", "Entropy Master",
        "Life-Weaver", "Judgment Spiral", "Abyss Crown"
    ],
    title: [
        "The Unstoppable", "The Forgotten", "Loons of the Toons", "The Harbinger", "The Glitch", "The God-Slayer",
        "The Peacekeeper", "The Calamity", "The Wandering Soul", "The Apex Predator", "The Weakling",
        "The Legend of Void", "The Sun-Eater", "The Ever-Watching", "The Broken Mirror", "The Eternal",
        "The Silenced", "The Cosmic Joke", "The Myth-Maker", "The Shadow-Walker", "The Void-Touched",
        "The Iron-Heart", "The Star-Born", "The Silence-Breaker", "The Final Echo", "The First Flame"
    ]
};

// WheelSequence controls the order of the game. Change titles, insert steps, or mark new stat wheels here.
export const WheelSequence = [
    { id: 1, title: "Race", options: WheelPools.race },
    { id: 2, title: "Mutation & Divine Possession", options: WheelPools.mutation },
    { id: 3, title: "Race Takeover (%)", options: ["0%", "10%", "20%", "30%", "40%", "50%", "60%", "70%", "80%", "90%", "100%"] },
    { id: 4, title: "Race Power", options: WheelPools.racePower },
    { id: 5, title: "Character Backstory", options: WheelPools.backstory },
    { id: 6, title: "Strength", isStat: true, type: "strength" },
    { id: 7, title: "Durability", isStat: true, type: "durability" },
    { id: 8, title: "Speed", isStat: true, type: "speed" },
    { id: 9, title: "IQ", isStat: true, type: "iq" },
    { id: 10, title: "Fighting Skills", isStat: true, type: "fighting" },
    { id: 11, title: "Weapons Registry", options: WheelPools.weapons },
    { id: 12, title: "Weapon Mastery", isLinkedTo: "Fighting Skills" },
    { id: 13, title: "Enchantments", options: WheelPools.enchantments },
    { id: 14, title: "Extra Powers", options: WheelPools.extraPowers },
    { id: 15, title: "Power Mastery", isLinkedTo: "Fighting Skills" },
    { id: 16, title: "Weakness", options: WheelPools.weakness },
    { id: 17, title: "Apex Forces", options: WheelPools.apex },
    { id: 18, title: "Title", options: WheelPools.title }
];

// RaceProfiles controls the stat floor, stat bias, archetype text, and flavor text for each race.
export const RaceProfiles = {
    Human: { floorTierIndex: 0, statBiases: {}, archetype: "Baseline Mortal", flavor: "Balanced but fragile." },
    Elf: { floorTierIndex: 2, statBiases: { iq: 1, speed: 1 }, archetype: "Arcane Noble", flavor: "Fast mind, elegant body." },
    Dwarf: { floorTierIndex: 2, statBiases: { durability: 1, fighting: 1 }, archetype: "Forge-Blooded", flavor: "Built to endure and outlast." },
    Orc: { floorTierIndex: 3, statBiases: { strength: 2, fighting: 1 }, archetype: "War-Brute", flavor: "Explosive physical pressure." },
    Goblin: { floorTierIndex: 1, statBiases: { iq: 1, speed: 1 }, archetype: "Scrap Trickster", flavor: "Low floor, high opportunism." },
    Vampire: { floorTierIndex: 4, statBiases: { speed: 1, iq: 1 }, archetype: "Night Aristocrat", flavor: "Predatory and refined." },
    Werewolf: { floorTierIndex: 3, statBiases: { strength: 1, fighting: 2 }, archetype: "Moon Beast", flavor: "Savage combat rhythm." },
    Demon: { floorTierIndex: 5, statBiases: { strength: 1, fighting: 1, iq: 1 }, archetype: "Infernal Sovereign", flavor: "Powerhouse baseline with menace." },
    Angel: { floorTierIndex: 5, statBiases: { durability: 1, iq: 1, speed: 1 }, archetype: "Radiant Judge", flavor: "Clean power and precision." },
    Dragonkin: { floorTierIndex: 6, statBiases: { strength: 2, durability: 1 }, archetype: "Scaled Apex", flavor: "Mythic force from the start." },
    Android: { floorTierIndex: 4, statBiases: { durability: 1, iq: 1 }, archetype: "Synthetic Frame", flavor: "Stability and computation." },
    Spirit: { floorTierIndex: 4, statBiases: { speed: 1, iq: 1 }, archetype: "Ethereal Echo", flavor: "Hard to pin down, hard to stop." },
    Ent: { floorTierIndex: 4, statBiases: { durability: 2 }, archetype: "Living Bastion", flavor: "Huge defensive core." },
    Beastman: { floorTierIndex: 3, statBiases: { strength: 1, speed: 1 }, archetype: "Wild Hybrid", flavor: "Predatory agility." },
    Merfolk: { floorTierIndex: 2, statBiases: { speed: 1, iq: 1 }, archetype: "Tide-Born", flavor: "Fluid and responsive." },
    Celestial: { floorTierIndex: 6, statBiases: { durability: 1, iq: 1, fighting: 1 }, archetype: "Star-Blooded", flavor: "Already above the common mortal line." },
    "Void-Walker": { floorTierIndex: 7, statBiases: { speed: 1, iq: 1 }, archetype: "Null Nomad", flavor: "Reality bends around it." },
    Titan: { floorTierIndex: 7, statBiases: { strength: 2, durability: 2 }, archetype: "Colossal Bloodline", flavor: "Massively elevated baseline." },
    Slime: { floorTierIndex: 2, statBiases: { durability: 1 }, archetype: "Adaptive Mass", flavor: "Resilient but strange." },
    Golem: { floorTierIndex: 4, statBiases: { durability: 2 }, archetype: "Construct Core", flavor: "Slow, solid, and built to absorb punishment." },
    "Shadow-Stalker": { floorTierIndex: 5, statBiases: { speed: 2, fighting: 1 }, archetype: "Umbral Hunter", flavor: "Strikes from the blind spot." },
    Insectoid: { floorTierIndex: 3, statBiases: { speed: 1, iq: 1 }, archetype: "Hive Adaptive", flavor: "Small frame, sharp efficiency." },
    Siren: { floorTierIndex: 3, statBiases: { speed: 1, iq: 1 }, archetype: "Abyss Voice", flavor: "Control through presence." },
    Necromancer: { floorTierIndex: 5, statBiases: { iq: 2, fighting: 1 }, archetype: "Grave Strategist", flavor: "Commanding power through knowledge." },
    Lich: { floorTierIndex: 5, statBiases: { iq: 2, durability: 1 }, archetype: "Undying Mind", flavor: "Deathless control and durability." },
    Centaur: { floorTierIndex: 3, statBiases: { speed: 1, strength: 1 }, archetype: "Mounted Predator", flavor: "Built for movement and impact." },
    Harpy: { floorTierIndex: 3, statBiases: { speed: 2 }, archetype: "Sky Raptor", flavor: "Fast, fierce, and evasive." },
    Cyclops: { floorTierIndex: 4, statBiases: { strength: 2, durability: 1 }, archetype: "Single-Eye Giant", flavor: "Focused brute force." },
    Kitsune: { floorTierIndex: 4, statBiases: { iq: 1, speed: 1 }, archetype: "Fox Arcana", flavor: "Trickster spellcraft." },
    Gorgon: { floorTierIndex: 5, statBiases: { durability: 1, fighting: 1 }, archetype: "Petrified Monarch", flavor: "Dangerous even while still." },
    Jotun: { floorTierIndex: 6, statBiases: { strength: 2, durability: 1 }, archetype: "Frost Giant", flavor: "Huge natural stat floor." },
    Dryad: { floorTierIndex: 4, statBiases: { durability: 1, speed: 1 }, archetype: "Rooted Spirit", flavor: "Nature-anchored resilience." },
    Phoenix: { floorTierIndex: 6, statBiases: { speed: 1, fighting: 1, durability: 1 }, archetype: "Rebirth Flame", flavor: "High baseline with comeback logic." },
    Seraphim: { floorTierIndex: 8, statBiases: { durability: 1, speed: 1, fighting: 1 }, archetype: "Choir Apex", flavor: "True god-race territory." },
    Godborn: { floorTierIndex: 8, statBiases: { strength: 1, iq: 1, fighting: 1 }, archetype: "Divine Seed", flavor: "Starts in the upper mythology band." },
    "God Race": { floorTierIndex: 8, statBiases: { strength: 1, durability: 1, speed: 1, iq: 1, fighting: 1 }, archetype: "God Race", flavor: "All core stats start at the top end of the chart." },
    Primordial: { floorTierIndex: 7, statBiases: { strength: 1, durability: 1, iq: 1 }, archetype: "First Age Entity", flavor: "Ancient, foundational, oppressive." },
    "Astral Warden": { floorTierIndex: 6, statBiases: { iq: 2, speed: 1 }, archetype: "Star Sentinel", flavor: "Commanding through cosmic structure." },
    "Abyssal Noble": { floorTierIndex: 6, statBiases: { fighting: 1, iq: 1, durability: 1 }, archetype: "Deep Court", flavor: "Elegant menace from below." }
};

// Use this helper to define a new race profile without touching the game loop.
export function getRaceProfile(raceName) {
    return RaceProfiles[raceName] || {
        floorTierIndex: 0,
        statBiases: {},
        archetype: "Unknown",
        flavor: "No profile found."
    };
}