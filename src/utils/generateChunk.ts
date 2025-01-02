import { CHUNK_SIZE } from "../settings";
import { Chunk } from "../types";

export function generateChunk(x: number, y: number, letter?: string): Chunk {
    // const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const chunk: Chunk = {
        id: `x${x}y${y}`,
        x,
        y,
        cells: [],
    };

    for (let i = 0; i < CHUNK_SIZE; i++) {
        for (let j = 0; j < CHUNK_SIZE; j++) {
            chunk.cells.push({
                x: i,
                y: j,
                letter: letter || "A",
                chunk_id: chunk.id,
            });
        }
    }

    return chunk;
}
