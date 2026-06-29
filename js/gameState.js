// js/gameState.js
import { WheelSequence, StatScales } from './gameData.js';

class GameEngine {
    constructor() {
        this.currentWheelIndex = 0;
        this.characterProfile = {};
        this.luckTokens = 0;
    }

    getCurrentWheel() {
        return WheelSequence[this.currentWheelIndex];
    }

    generateStat(statType) {
        // Generates a random percentage 0-100 and matches it to a tier
        const percentage = Math.floor(Math.random() * 101);
        let tierIndex = 0;
        
        if (percentage > 5 && percentage <= 15) tierIndex = 1;
        else if (percentage > 15 && percentage <= 25) tierIndex = 2;
        else if (percentage > 25 && percentage <= 35) tierIndex = 3;
        else if (percentage > 35 && percentage <= 45) tierIndex = 4;
        else if (percentage > 45 && percentage <= 55) tierIndex = 5;
        else if (percentage > 55 && percentage <= 65) tierIndex = 6;
        else if (percentage > 65 && percentage <= 75) tierIndex = 7;
        else if (percentage > 75 && percentage <= 85) tierIndex = 8;
        else if (percentage > 85 && percentage <= 93) tierIndex = 9;
        else if (percentage > 93 && percentage <= 98) tierIndex = 10;
        else if (percentage > 98) tierIndex = 11;

        const rankLabel = StatScales.labels[statType][tierIndex];
        
        // Award Luck Tokens for high rolls (Tiers 9, 10, 11, 12)
        if (tierIndex >= 8) this.luckTokens += (tierIndex - 7); 

        return `${rankLabel} (${percentage}%)`;
    }

    saveResult(result) {
        const wheel = this.getCurrentWheel();
        this.characterProfile[wheel.title] = result;
    }

    advanceWheel() {
        if (this.currentWheelIndex < WheelSequence.length - 1) {
            this.currentWheelIndex++;
            return true; // Game continues
        }
        return false; // Game over, profile complete
    }

    useLuckToken() {
        if (this.luckTokens > 0) {
            this.luckTokens--;
            return true;
        }
        return false;
    }
}

export const Game = new GameEngine();