import { CHUNK_SIZE } from "../settings";
import { Chunk, Cell } from "../types";
import { Chunk2 } from "../redux/features/apis/mapApi2";

/**
 * Generates a border chunk at the specified coordinates.
 * Border chunks are used to mark the edge of the map.
 *
 * @param x - X coordinate of the chunk (in cell coordinates)
 * @param y - Y coordinate of the chunk (in cell coordinates)
 * @returns A Chunk object marked as a border chunk
 */
export function generateBorderChunk(x: number, y: number): Chunk {
    const chunkId = `x${x}y${y}`;
    const cells: Cell[] = [];

    // Generate cells for the border chunk
    for (let i = 0; i < CHUNK_SIZE; i++) {
        for (let j = 0; j < CHUNK_SIZE; j++) {
            cells.push({
                x: j,
                y: i,
                letter: "", // Border chunks don't need letters
                chunk_id: chunkId,
            });
        }
    }

    return {
        _id: `border-${chunkId}`,
        id: chunkId,
        x,
        y,
        cells,
        nearby_words: [],
        isBorder: true,
    };
}

/**
 * Generates a border chunk at the specified coordinates for game2 (curved words).
 * Border chunks are used to mark the edge of the map.
 *
 * @param x - X coordinate of the chunk (in cell coordinates)
 * @param y - Y coordinate of the chunk (in cell coordinates)
 * @returns A Chunk2 object marked as a border chunk
 */
export function generateBorderChunk2(x: number, y: number): Chunk2 {
    const chunkId = `x${x}y${y}`;
    const cells: Cell[] = [];

    // Generate cells for the border chunk
    for (let i = 0; i < CHUNK_SIZE; i++) {
        for (let j = 0; j < CHUNK_SIZE; j++) {
            cells.push({
                x: j,
                y: i,
                letter: "", // Border chunks don't need letters
                chunk_id: chunkId,
            });
        }
    }

    return {
        _id: `border-${chunkId}`,
        id: chunkId,
        x,
        y,
        cells,
        nearby_words: [],
        isBorder: true,
    };
}

/**
 * Calculates the map chunk boundaries based on map size.
 * Map goes from -mapSize/2 to mapSize/2 in both directions.
 *
 * @param mapSize - The total map size (e.g., 200 means range from -100 to 100)
 * @returns Object containing the chunk indices for map and border boundaries
 */
export function calculateMapChunkBoundaries(mapSize: number) {
    const mapMin = -mapSize / 2;
    const mapMax = mapSize / 2;

    // Calculate the chunk indices that are inside the map
    const mapChunkXMin = Math.floor(mapMin / CHUNK_SIZE);
    const mapChunkXMax = Math.ceil(mapMax / CHUNK_SIZE) - 1;
    const mapChunkYMin = Math.floor(mapMin / CHUNK_SIZE);
    const mapChunkYMax = Math.ceil(mapMax / CHUNK_SIZE) - 1;

    // Border chunks are exactly one layer outside the map boundaries
    const borderChunkXMin = mapChunkXMin - 1;
    const borderChunkXMax = mapChunkXMax + 1;
    const borderChunkYMin = mapChunkYMin - 1;
    const borderChunkYMax = mapChunkYMax + 1;

    return {
        mapChunkXMin,
        mapChunkXMax,
        mapChunkYMin,
        mapChunkYMax,
        borderChunkXMin,
        borderChunkXMax,
        borderChunkYMin,
        borderChunkYMax,
    };
}

/**
 * Checks if a chunk at the given coordinates is a border chunk.
 *
 * @param chunkX - Chunk X index
 * @param chunkY - Chunk Y index
 * @param boundaries - Map chunk boundaries from calculateMapChunkBoundaries
 * @returns True if the chunk is a border chunk, false otherwise
 */
export function isBorderChunk(
    chunkX: number,
    chunkY: number,
    boundaries: ReturnType<typeof calculateMapChunkBoundaries>
): boolean {
    const {
        borderChunkXMin,
        borderChunkXMax,
        borderChunkYMin,
        borderChunkYMax,
    } = boundaries;

    // Border chunk if it's on the border layer (one chunk outside the map)
    const isBorderX =
        (chunkX === borderChunkXMin || chunkX === borderChunkXMax) &&
        chunkY >= borderChunkYMin &&
        chunkY <= borderChunkYMax;
    const isBorderY =
        (chunkY === borderChunkYMin || chunkY === borderChunkYMax) &&
        chunkX >= borderChunkXMin &&
        chunkX <= borderChunkXMax;

    return isBorderX || isBorderY;
}

