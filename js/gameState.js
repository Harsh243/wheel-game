// js/gameState.js
import { WheelSequence, WheelPools, StatScales, getRaceProfile } from './gameData.js';

function uniqueList(values) {
    return [...new Set(values.filter(Boolean))];
}

// This file owns the gameplay rules. Keep data edits in gameData.js when possible.
class GameEngine {
    constructor() {
        this.currentWheelIndex = 0;
        this.characterProfile = {};
        this.luckTokens = 0;
        this.raceName = null;
        this.raceProfile = getRaceProfile(null);
    }

    getCurrentWheel() {
        return WheelSequence[this.currentWheelIndex];
    }

    // Add or rename race families here if you want the adaptive wheel content to branch differently.
    getRaceFamily(raceName) {
        const raceFamilies = {
            celestial: ['Angel', 'Celestial', 'Seraphim', 'Godborn', 'God Race', 'Astral Warden'],
            void: ['Void-Walker', 'Primordial', 'Abyssal Noble'],
            draconic: ['Dragonkin', 'Phoenix'],
            brute: ['Orc', 'Titan', 'Jotun', 'Cyclops', 'Centaur', 'Beastman'],
            arcane: ['Elf', 'Kitsune', 'Dryad', 'Siren'],
            shadow: ['Vampire', 'Werewolf', 'Shadow-Stalker', 'Lich', 'Necromancer'],
            nature: ['Ent', 'Merfolk', 'Slime', 'Golem'],
            machine: ['Android'],
            infernal: ['Demon', 'Gorgon'],
            trickster: ['Goblin', 'Human'],
            aquatic: ['Merfolk', 'Siren'],
            spirit: ['Spirit']
        };

        const entries = Object.entries(raceFamilies);
        for (const [family, members] of entries) {
            if (members.includes(raceName)) {
                return family;
            }
        }

        return 'mortal';
    }

    // These pools are the editable content hooks for race-specific flavor and wheel entries.
    buildAdaptivePools(raceName) {
        const profile = getRaceProfile(raceName);
        const family = this.getRaceFamily(raceName);
        const signature = raceName || 'Unchosen';

        const familyPools = {
            celestial: {
                mutation: ['Halo Fusion', 'Judgment Embers', 'Choir Link'],
                racePower: ['Radiant Flight', 'Verdict Pulse', 'Sanctuary Aura'],
                backstory: ['Born in a cathedral of stars', 'Chosen by the first choir', 'Escaped from a holy vault'],
                weapons: ['Spear', 'Sword', 'Orb', 'Grimoire'],
                enchantments: ['Infinite Edge', 'Self-Repairing', 'Vorpal'],
                extraPowers: ['Light Barrier', 'Astral Dominion', 'Healing Burst'],
                weakness: ['Silence Drain', 'False Oath', 'Corruption Scar'],
                apex: ['Celestial Judge', 'Life-Weaver', 'Reality Weaver'],
                title: ['The Star-Born', 'The Ever-Watching', 'The Silence-Breaker']
            },
            void: {
                mutation: ['Null Bloom', 'Hollow Crown', 'Entropy Vein'],
                racePower: ['Void Step', 'Reality Tear', 'Black Tide'],
                backstory: ['Born after the sky broke', 'Raised by the absent horizon', 'Marked by the end of things'],
                weapons: ['Scythe', 'Spear', 'Chainsaw', 'Orb'],
                enchantments: ['Weightless', 'Rust-Magnet', 'Phase Bite'],
                extraPowers: ['Gravity Snare', 'Mirror Step', 'Reality Anchoring'],
                weakness: ['Light Overload', 'Anchoring Field', 'Memory Loss'],
                apex: ['Void Sovereign', 'World Eater', 'Chrono-Lock'],
                title: ['The Void-Touched', 'The Broken Mirror', 'The Final Echo']
            },
            brute: {
                mutation: ['War Blood', 'Stone Muscle', 'Overgrowth'],
                racePower: ['Crush Strike', 'Siege Roar', 'Mountain Grip'],
                backstory: ['Raised in a war pit', 'Forged in the arena', 'Survived a giant war'],
                weapons: ['Hammer', 'Axe', 'Warhammer', 'Claymore'],
                enchantments: ['Heavy As Lead', 'Self-Repairing', 'Elemental Burst'],
                extraPowers: ['Gravity Control', 'Density Shift', 'Shockwave Step'],
                weakness: ['Tiny Spaces', 'Precision Blades', 'Slow Start'],
                apex: ['World Eater', 'Entropy Master', 'Celestial Judge'],
                title: ['The Iron-Heart', 'The Apex Predator', 'The Unstoppable']
            },
            arcane: {
                mutation: ['Moon Thread', 'Spell Bloom', 'Mirror Horn'],
                racePower: ['Glyph Flight', 'Hex Sight', 'Chant Casting'],
                backstory: ['Apprenticed under a broken moon', 'Escaped a tower archive', 'Inherited a cursed grimoire'],
                weapons: ['Staff', 'Wand', 'Grimoire', 'Orb'],
                enchantments: ['Soul-Focus', 'Infinite Edge', 'Weightless'],
                extraPowers: ['Telepathy', 'Weather Control', 'Star Sight'],
                weakness: ['Counterspell Rot', 'Overfocus', 'Moon Fever'],
                apex: ['Reality Weaver', 'Life-Weaver', 'Chrono-Lock'],
                title: ['The Myth-Maker', 'The Glitch', 'The Wandering Soul']
            },
            shadow: {
                mutation: ['Night Vein', 'Blood Echo', 'Grave Mist'],
                racePower: ['Shadow Step', 'Predator Scent', 'Silent Bite'],
                backstory: ['Crawled out of a battlefield grave', 'Stole power from the dark', 'Served the last black moon'],
                weapons: ['Dagger', 'Whip', 'Scythe', 'Katana'],
                enchantments: ['Life-Steal', 'Rust-Magnet', 'Slippery Grip'],
                extraPowers: ['Necromancy', 'Invisibility only when still', 'Mirror Step'],
                weakness: ['Sunlight Sensitivity', 'Blood Thirst', 'Moon Fever'],
                apex: ['Entropy Master', 'Void Sovereign', 'Reality Weaver'],
                title: ['The Harbinger', 'The Shadow-Walker', 'The Silenced']
            },
            nature: {
                mutation: ['Root Crown', 'Bloom Scar', 'Tide Bark'],
                racePower: ['Regeneration', 'Root Grip', 'Thorn Burst'],
                backstory: ['Guarded an ancient grove', 'Rose from a drowned forest', 'Was shaped by living earth'],
                weapons: ['Spear', 'Bow', 'Staff', 'Whip'],
                enchantments: ['Self-Repairing', 'Weightless', 'Elemental Burst'],
                extraPowers: ['Weather Control', 'Density Shift', 'Minor Levitating'],
                weakness: ['Fire Damage', 'Urban Noise', 'Iron Weakness'],
                apex: ['Life-Weaver', 'Reality Weaver', 'Celestial Judge'],
                title: ['The Peacekeeper', 'The Eternal', 'The Myth-Maker']
            },
            machine: {
                mutation: ['Circuit Bloom', 'Core Rewrite', 'Chrome Vein'],
                racePower: ['Hyper-Metabolism', 'Gravity Control', 'Signal Hack'],
                backstory: ['Activated in a dead factory', 'Built for a war that never came', 'Rebooted after centuries asleep'],
                weapons: ['Rifle', 'Gun', 'Hammer', 'Staff'],
                enchantments: ['Self-Repairing', 'Weightless', 'Broken Handle'],
                extraPowers: ['Reality Anchoring', 'Telepathy', 'Density Shift'],
                weakness: ['EMP Shock', 'Rust', 'Magical Drain'],
                apex: ['Chrono-Lock', 'Reality Weaver', 'World Eater'],
                title: ['The Glitch', 'The Ever-Watching', 'The Final Echo']
            },
            infernal: {
                mutation: ['Ash Heart', 'Inferno Spine', 'Ruin Horn'],
                racePower: ['Breath Attack', 'Toxic Touch', 'Fear Pulse'],
                backstory: ['Signed a contract with the wrong god', 'Escaped a burning kingdom', 'Was born in the ash between worlds'],
                weapons: ['Axe', 'Scythe', 'Warhammer', 'Bazooka'],
                enchantments: ['Vorpal', 'Heavy As Lead', 'Elemental Burst'],
                extraPowers: ['Pyrokinesis', 'Necromancy', 'Reality Anchoring'],
                weakness: ['Holy Ground', 'Cold Drain', 'Binding Chains'],
                apex: ['Entropy Master', 'Void Sovereign', 'Celestial Judge'],
                title: ['The Calamity', 'The Sun-Eater', 'The Broken Mirror']
            },
            trickster: {
                mutation: ['Scam Spark', 'Lucky Scar', 'Scrap Halo'],
                racePower: ['Quick Hands', 'Pocket Portal', 'Trap Sense'],
                backstory: ['Won a kingdom by mistake', 'Stole a crown from a giant', 'Survived by outthinking everyone'],
                weapons: ['Dagger', 'Slingshot', 'Boomerang', 'Rubber Chicken'],
                enchantments: ['Slippery Grip', 'Weightless', 'Squeaky Sound'],
                extraPowers: ['Telepathy', 'Minor Levitating', 'Invisibility only when still'],
                weakness: ['Bad Luck Surge', 'Overconfidence', 'Noise Sensitivity'],
                apex: ['Reality Weaver', 'Chrono-Lock', 'Life-Weaver'],
                title: ['The Cosmic Joke', 'The Forgotten', 'The Glitch']
            },
            mortal: {
                mutation: ['Lucky Break', 'Survival Mark', 'Wild Card'],
                racePower: ['Street Sprint', 'Iron Grip', 'Cheap Trick'],
                backstory: ['Raised on bad luck and better instincts', 'Never should have survived', 'Scraped into legend by accident'],
                weapons: ['Sword', 'Club', 'Bow', 'Staff'],
                enchantments: ['Dull-Blade', 'Self-Repairing', 'Weightless'],
                extraPowers: ['Minor Levitating', 'Telepathy', 'Glowing Eyes'],
                weakness: ['Pressure Collapse', 'Self-Doubt', 'Metal Fatigue'],
                apex: ['Reality Weaver', 'Life-Weaver', 'Chrono-Lock'],
                title: ['The Weakling', 'The Wandering Soul', 'The Final Echo']
            }
        };

        const template = familyPools[family] || familyPools.mortal;

        // uniqueList keeps custom additions from repeating when pools are merged together.
        return {
            mutation: uniqueList([`${signature} Mutation`, ...template.mutation, ...WheelPools.mutation]),
            racePower: uniqueList([`${signature} Adaptation`, ...template.racePower, ...WheelPools.racePower]),
            backstory: uniqueList([`${signature} Origin`, ...template.backstory, ...WheelPools.backstory]),
            weapons: uniqueList([`${signature} Relic`, ...template.weapons, ...WheelPools.weapons]),
            enchantments: uniqueList([`${signature} Enchantment`, ...template.enchantments, ...WheelPools.enchantments]),
            extraPowers: uniqueList([`${signature} Gift`, ...template.extraPowers, ...WheelPools.extraPowers]),
            weakness: uniqueList([`${signature} Flaw`, ...template.weakness, ...WheelPools.weakness]),
            apex: uniqueList([`${signature} Apex`, ...template.apex, ...WheelPools.apex]),
            title: uniqueList([`${signature} Title`, ...template.title, ...WheelPools.title])
        };
    }

    // This decides what each wheel actually spins through.
    getAdaptiveWheelOptions(wheel) {
        const raceName = this.raceName || this.characterProfile.Race || 'Human';
        const scenario = this.buildAdaptivePools(raceName);

        if (wheel.isStat) {
            return StatScales.labels[wheel.type];
        }

        if (wheel.title === 'Race') {
            return WheelPools.race;
        }

        if (wheel.title === 'Mutation & Divine Possession') {
            return scenario.mutation;
        }

        if (wheel.title === 'Race Power') {
            return scenario.racePower;
        }

        if (wheel.title === 'Character Backstory') {
            return scenario.backstory;
        }

        if (wheel.title === 'Weapons Registry') {
            return scenario.weapons;
        }

        if (wheel.title === 'Enchantments') {
            return scenario.enchantments;
        }

        if (wheel.title === 'Extra Powers') {
            return scenario.extraPowers;
        }

        if (wheel.title === 'Weakness') {
            return scenario.weakness;
        }

        if (wheel.title === 'Apex Forces') {
            return scenario.apex;
        }

        if (wheel.title === 'Title') {
            return scenario.title;
        }

        if (wheel.isLinkedTo) {
            return ['Initiate', 'Rising', 'Battle-Ready', 'Veteran', 'Champion', 'Mythic', 'Unbound', 'Apex'];
        }

        return wheel.options || ['Unknown'];
    }

    // Change these thresholds if you want different stat tier cutoffs.
    getStatTierIndex(percentage) {
        if (percentage <= 5) return 0;
        if (percentage <= 15) return 1;
        if (percentage <= 25) return 2;
        if (percentage <= 35) return 3;
        if (percentage <= 45) return 4;
        if (percentage <= 55) return 5;
        if (percentage <= 65) return 6;
        if (percentage <= 75) return 7;
        if (percentage <= 85) return 8;
        if (percentage <= 93) return 9;
        if (percentage <= 98) return 10;
        return 11;
    }

    // Set the race once the race wheel resolves. This changes later stat floors and flavor.
    setRaceProfile(raceName) {
        this.raceName = raceName;
        this.raceProfile = getRaceProfile(raceName);
    }

    // Floors and biases come from the selected race profile.
    getStatFloorIndex(statType) {
        const baseFloor = this.raceProfile?.floorTierIndex ?? 0;
        const statBias = this.raceProfile?.statBiases?.[statType] ?? 0;
        return Math.min(11, Math.max(0, baseFloor + statBias));
    }

    // Used when you want to preview what tiers are possible before rolling.
    getStatRollRange(statType) {
        const floorIndex = this.getStatFloorIndex(statType);
        return StatScales.tiers.slice(floorIndex).map((tier) => tier.range);
    }

    // This is the actual stat roll resolver. Adjust it if you want different luck or tier logic.
    generateStat(statType, percentage = Math.floor(Math.random() * 101)) {
        const floorIndex = this.getStatFloorIndex(statType);
        const tierIndex = Math.max(this.getStatTierIndex(percentage), floorIndex);
        const allowedMax = 100;
        const floorMinimum = floorIndex === 0 ? 0 : Number(StatScales.tiers[floorIndex].range.split('-')[0]);
        const adjustedPercentage = Math.max(floorMinimum, Math.min(allowedMax, percentage));

        const rankLabel = StatScales.labels[statType][tierIndex];
        
        // Award Luck Tokens for high rolls (Tiers 9, 10, 11, 12)
        if (tierIndex >= 8) this.luckTokens += (tierIndex - 7); 

        return {
            label: rankLabel,
            percentage: adjustedPercentage,
            tierIndex,
            floorIndex
        };
    }

    // Every wheel result gets written here. Add extra stored fields if you want a richer saved profile.
    saveResult(result) {
        const wheel = this.getCurrentWheel();
        this.characterProfile[wheel.title] = result;
    }

    // The wheel order is defined in gameData.js; this just advances through it.
    advanceWheel() {
        if (this.currentWheelIndex < WheelSequence.length - 1) {
            this.currentWheelIndex++;
            return true; // Game continues
        }
        return false; // Game over, profile complete
    }

    // Luck tokens are a simple shared resource; change this if you want a different token mechanic.
    useLuckToken() {
        if (this.luckTokens > 0) {
            this.luckTokens--;
            return true;
        }
        return false;
    }
}

export const Game = new GameEngine();