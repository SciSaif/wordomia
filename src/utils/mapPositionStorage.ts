/**
 * Utility functions for storing and retrieving user's map position in localStorage
 */

export type MapPosition = {
    x: number;
    y: number;
    timestamp: number;
};

const STORAGE_KEY_PREFIX = "wordomia_map_position_";

/**
 * Save the user's current map position to localStorage
 * @param mapId - The map ID
 * @param x - X coordinate (in cell coordinates)
 * @param y - Y coordinate (in cell coordinates)
 */
export const saveMapPosition = (mapId: string, x: number, y: number): void => {
    try {
        const position: MapPosition = {
            x,
            y,
            timestamp: Date.now(),
        };
        localStorage.setItem(
            `${STORAGE_KEY_PREFIX}${mapId}`,
            JSON.stringify(position)
        );
    } catch (error) {
        console.error("Error saving map position to localStorage:", error);
    }
};

/**
 * Load the user's saved map position from localStorage
 * @param mapId - The map ID
 * @returns The saved position or null if not found
 */
export const loadMapPosition = (mapId: string): MapPosition | null => {
    try {
        const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${mapId}`);
        if (!stored) return null;

        const position: MapPosition = JSON.parse(stored);
        return position;
    } catch (error) {
        console.error("Error loading map position from localStorage:", error);
        return null;
    }
};

/**
 * Clear the saved map position for a specific map
 * @param mapId - The map ID
 */
export const clearMapPosition = (mapId: string): void => {
    try {
        localStorage.removeItem(`${STORAGE_KEY_PREFIX}${mapId}`);
    } catch (error) {
        console.error("Error clearing map position from localStorage:", error);
    }
};

