// src/utils/grid.ts

import { PlacedWord, Direction, Chunk } from "../types";
import { CHUNK_SIZE } from "../settings";

// Map to store letters at their grid positions (absolute coordinates)
const gridMap: Map<string, string> = new Map();

// Array to store placed words (optional, if you need to reference them later)
const placedWords: PlacedWord[] = [];

export function generateGrid() {
    const words = [
        "APPLE",
        "BANANA",
        "ORANGE",
        "GRAPE",
        "MELON",
        "KIWI",
        "STRAWBERRY",
        "BLUEBERRY",
        "PEACH",
        "PLUM",
        // Add more words as needed
    ];

    // duplicate the content of the words array 100 times
    const words100 = Array.from({ length: 100 }, () => words).flat();

    const GRID_SIZE_X = 200; // Adjust as needed
    const GRID_SIZE_Y = 200; // Adjust as needed

    // Place each word on the grid
    for (const word of words100) {
        placeWord(word, GRID_SIZE_X, GRID_SIZE_Y);
    }
    console.log("gridMap generated", gridMap);
}

function getNextPosition(
    x: number,
    y: number,
    direction: Direction
): { x: number; y: number } {
    switch (direction) {
        case "across":
            return { x: x + 1, y };
        case "down":
            return { x, y: y + 1 };
        case "diag1": // Down-right (\)
            return { x: x + 1, y: y + 1 };
        case "diag2": // Down-left (/)
            return { x: x - 1, y: y + 1 };
        default:
            return { x, y };
    }
}

function canPlaceWord(
    word: string,
    startX: number,
    startY: number,
    direction: Direction,
    GRID_SIZE_X: number,
    GRID_SIZE_Y: number
): boolean {
    let x = startX;
    let y = startY;

    for (let i = 0; i < word.length; i++) {
        // Check boundaries
        if (x < 0 || x >= GRID_SIZE_X || y < 0 || y >= GRID_SIZE_Y) {
            return false;
        }

        const posKey = `${x},${y}`;
        const existingLetter = gridMap.get(posKey);

        const letter = word[i];

        // If position is occupied by a conflicting letter, return false
        if (existingLetter && existingLetter !== letter) {
            return false;
        }

        // Move to next position
        ({ x, y } = getNextPosition(x, y, direction));
    }

    return true;
}

function doPlaceWord(
    word: string,
    startX: number,
    startY: number,
    direction: Direction
): void {
    let x = startX;
    let y = startY;

    for (let i = 0; i < word.length; i++) {
        const letter = word[i];
        const posKey = `${x},${y}`;

        gridMap.set(posKey, letter);

        // Move to next position
        ({ x, y } = getNextPosition(x, y, direction));
    }
}

function placeWord(
    word: string,
    GRID_SIZE_X: number,
    GRID_SIZE_Y: number
): boolean {
    const maxAttempts = 100; // Adjust as needed

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const startX = Math.floor(Math.random() * GRID_SIZE_X);
        const startY = Math.floor(Math.random() * GRID_SIZE_Y);

        const directions: Direction[] = ["across", "down", "diag1", "diag2"];
        const direction =
            directions[Math.floor(Math.random() * directions.length)];

        if (
            canPlaceWord(
                word,
                startX,
                startY,
                direction,
                GRID_SIZE_X,
                GRID_SIZE_Y
            )
        ) {
            console.log(`Placed word: ${word}`);
            doPlaceWord(word, startX, startY, direction);
            placedWords.push({
                word,
                startX,
                startY,
                direction,
                foundBy: undefined,
            });
            return true;
        }
    }

    // Could not place the word
    console.warn(`Could not place word: ${word}`);
    return false;
}

function getRandomLetter(): string {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    return letters.charAt(Math.floor(Math.random() * letters.length));
}

// Function to extract a chunk from the grid
export function getChunk(chunkX: number, chunkY: number): Chunk {
    const chunkId = `x${chunkX}y${chunkY}`;
    console.log("chunkId", chunkId, gridMap);
    const chunk: Chunk = {
        id: chunkId,
        x: chunkX,
        y: chunkY,
        cells: [],
    };

    for (let i = 0; i < CHUNK_SIZE; i++) {
        for (let j = 0; j < CHUNK_SIZE; j++) {
            // Absolute positions in the grid
            const cellGridX = chunkX + i;
            const cellGridY = chunkY + j;
            const posKey = `${cellGridX},${cellGridY}`;
            // console.log("posKey", posKey, gridMap, gridMap.get(posKey));
            // const letter = gridMap.get(posKey) || getRandomLetter();
            const letter = gridMap.get(posKey) || "A";

            chunk.cells.push({
                x: i, // x position relative to chunk (0 to CHUNK_SIZE - 1)
                y: j, // y position relative to chunk (0 to CHUNK_SIZE - 1)
                letter,
                chunk_id: chunkId,
            });
        }
    }

    return chunk;
}
