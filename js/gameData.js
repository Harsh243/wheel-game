// js/gameData.js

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

export const WheelSequence = [
    { id: 1, title: "Race", options: ["Human", "Elf", "Dwarf", "Orc", "Goblin", "Vampire", "Werewolf", "Demon", "Angel", "Dragonkin", "Android", "Spirit", "Ent", "Beastman", "Merfolk", "Celestial", "Void-Walker", "Titan", "Slime", "Golem", "Shadow-Stalker", "Insectoid", "Siren", "Necromancer", "Lich", "Centaur", "Harpy", "Cyclops", "Kitsune", "Gorgon", "Jotun", "Dryad", "Phoenix", "Seraphim"] },
    { id: 2, title: "Mutation & Divine Possession", options: ["Symbiote", "Demon-Hybrid", "Werefolk", "Cyber-netic", "Spectral-Echo", "Time", "Justice", "War", "Chaos", "Decay", "Wisdom", "Life", "Death", "Storm", "Void", "Light", "Shadow", "Blood", "Nature", "Frost", "Fire", "Love", "Hate", "Fate", "Dreams"] },
    { id: 3, title: "Race Takeover (%)", options: ["0%", "10%", "20%", "30%", "40%", "50%", "60%", "70%", "80%", "90%", "100%"] },
    { id: 4, title: "Race Power", options: ["Flight", "Regeneration", "Breath Attack", "Phasing", "Shadow Step", "Toxic Touch", "Hyper-Metabolism", "Hive Mind", "Gravity Control", "Sound Manipulation", "Chronic Hiccups", "Involuntary Glow", "Sticky Skin", "Fragile Bones"] },
    { id: 5, title: "Character Backstory", options: ["The Last Survivor", "Accidental God", "Cursed Scholar", "Street Rat", "Disgraced Royal", "Reincarnated Hero", "Failed Experiment", "The Chosen One", "The Eternal Wanderer", "Void-Born", "Lost Lottery", "Local Paperboy"] },
    { id: 6, title: "Strength", isStat: true, type: "strength" },
    { id: 7, title: "Durability", isStat: true, type: "durability" },
    { id: 8, title: "Speed", isStat: true, type: "speed" },
    { id: 9, title: "IQ", isStat: true, type: "iq" },
    { id: 10, title: "Fighting Skills", isStat: true, type: "fighting" },
    { id: 11, title: "Weapons Registry", options: ["Sword", "Dagger", "Club", "Bow", "Gun", "Staff", "Wand", "Orb", "Grimoire", "Spear", "Axe", "Hammer", "Scythe", "Warhammer", "Halberd", "Whip", "Shield", "Rapier", "Katana", "Crossbow", "Pistol", "Rifle", "Sniper", "Claymore", "Flail", "Nunchaku", "Sai", "Bo Staff", "Blowgun", "Throwing Star", "Boomerang", "Slingshot", "Pickle", "Banana", "Cat", "Rubber Chicken", "Toaster", "Spoon", "Mop", "Lamp", "Bazooka", "Chainsaw", "Spatula"] },
    { id: 12, title: "Weapon Mastery", isLinkedTo: "Fighting Skills" },
    { id: 13, title: "Enchantments", options: ["Infinite Edge", "Self-Repairing", "Life-Steal", "Elemental Burst", "Weightless", "Vorpal", "Rust-Magnet", "Slippery Grip", "Broken Handle", "Heavy As Lead", "Squeaky Sound", "Dull-Blade"] },
    { id: 14, title: "Extra Powers", options: ["Time Freeze", "Telepathy", "Pyrokinesis", "Necromancy", "Reality Anchoring", "Weather Control", "Density Shift", "Minor Levitating", "Invisibility only when still", "Glowing Eyes"] },
    { id: 15, title: "Power Mastery", isLinkedTo: "Fighting Skills" },
    { id: 16, title: "Weakness", options: ["Sunlight Sensitivity", "Water Allergy", "Iron Weakness", "Glass Cannon", "Magical Drain", "Phobia", "Slow Metabolism", "Fragile Psyche"] },
    { id: 17, title: "Apex Forces", options: ["Chrono-Lock", "World Eater", "Reality Weaver", "Celestial Judge", "Void Sovereign", "Entropy Master", "Life-Weaver"] },
    { id: 18, title: "Title", options: ["The Unstoppable", "The Forgotten", "Loons of the Toons", "The Harbinger", "The Glitch", "The God-Slayer", "The Peacekeeper", "The Calamity", "The Wandering Soul", "The Apex Predator", "The Weakling", "The Legend of Void", "The Sun-Eater", "The Ever-Watching", "The Broken Mirror", "The Eternal", "The Silenced", "The Cosmic Joke", "The Myth-Maker", "The Shadow-Walker", "The Void-Touched", "The Iron-Heart", "The Star-Born", "The Silence-Breaker", "The Final Echo"] }
];