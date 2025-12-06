// hooks/useWordSelection2.ts
import { ViewPort } from "@/redux/features/slices/mainSlice";
import { CELL_SIZE, CHUNK_SIZE } from "@/settings";
import { useState, useRef, useCallback } from "react";
import { audioManager } from "@/utils/audioManager";
import { PathPoint, NearbyWord2, Chunk2 } from "@/redux/features/apis/mapApi2";

interface Position {
    x: number;
    y: number;
}

interface CellData {
    x: number;
    y: number;
    chunkId: string;
}

// Minimum time between audio plays (in milliseconds)
const AUDIO_THROTTLE_MS = 50;

// Tolerance for path matching (allow slight variations)
const PATH_MATCH_TOLERANCE = 0.8; // 80% of cells must match
const PATH_LENGTH_TOLERANCE = 0.3; // Selected path length must be within 30% of word path length

export const useWordSelection2 = (
    chunks: Chunk2[],
    getTransformState: () => ViewPort
) => {
    const [isSelecting, setIsSelecting] = useState<boolean>(false);
    const [selectedCells, setSelectedCells] = useState<CellData[]>([]);
    const [currentPosition, setCurrentPosition] = useState<Position | null>(
        null
    );
    const mousePathRef = useRef<CellData[]>([]);
    const lastCellRef = useRef<CellData | null>(null);

    // Ref to track last audio play time for throttling
    const lastAudioPlayTimeRef = useRef<number>(0);

    /**
     * Play click sound with throttling
     */
    const playThrottledClickSound = (): void => {
        const now = Date.now();
        const timeSinceLastPlay = now - lastAudioPlayTimeRef.current;

        if (timeSinceLastPlay >= AUDIO_THROTTLE_MS) {
            audioManager.playClickSound();
            lastAudioPlayTimeRef.current = now;
        }
    };

    const getChunkIdFromCoordinates = (x: number, y: number): string => {
        const chunkX = Math.floor(x / CHUNK_SIZE) * CHUNK_SIZE;
        const chunkY = Math.floor(y / CHUNK_SIZE) * CHUNK_SIZE;
        return `x${chunkX}y${chunkY}`;
    };

    // Get cell data at a point
    const getCellDataAtPoint = (
        clientX: number,
        clientY: number
    ): CellData | null => {
        const viewport = getTransformState();

        // Convert client coordinates to grid coordinates
        const gridX = clientX / viewport.scale - viewport.x;
        const gridY = clientY / viewport.scale - viewport.y;

        // Calculate cell coordinates
        const cellX = Math.floor(gridX / CELL_SIZE);
        const cellY = Math.floor(gridY / CELL_SIZE);

        // Get chunk ID
        const chunkId = getChunkIdFromCoordinates(cellX, cellY);

        // Verify that this chunk exists
        const chunk = chunks.find((ch) => ch.id === chunkId);
        if (!chunk) {
            return null;
        }

        // Verify the cell exists within the chunk
        const relativeX = cellX - chunk.x;
        const relativeY = cellY - chunk.y;

        const cellExists = chunk.cells.some(
            (c) => c.x === relativeX && c.y === relativeY
        );

        if (!cellExists) {
            return null;
        }

        return { x: cellX, y: cellY, chunkId };
    };

    // Get selected letters from path
    const getSelectedLetters = (): string[] => {
        return selectedCells.map((cell) => {
            const chunk = chunks.find((ch) => ch.id === cell.chunkId);
            if (!chunk) return "";
            const relativeX = cell.x - chunk.x;
            const relativeY = cell.y - chunk.y;
            const cellData = chunk.cells.find(
                (c) => c.x === relativeX && c.y === relativeY
            );
            return cellData ? cellData.letter : "";
        });
    };

    // Match selected path to word paths
    const matchPathToWord = (
        selectedPath: CellData[],
        wordPath: PathPoint[],
        chunkX: number,
        chunkY: number
    ): boolean => {
        if (selectedPath.length === 0 || wordPath.length === 0) {
            return false;
        }

        // Check path length tolerance - selected path should be similar length to word path
        // This prevents long random selections from matching shorter words
        const lengthRatio = selectedPath.length / wordPath.length;
        const minRatio = 1 - PATH_LENGTH_TOLERANCE;
        const maxRatio = 1 + PATH_LENGTH_TOLERANCE;
        if (lengthRatio < minRatio || lengthRatio > maxRatio) {
            return false;
        }

        // Convert word path to absolute coordinates
        const absoluteWordPath = wordPath.map((point) => ({
            x: chunkX + point.x,
            y: chunkY + point.y,
        }));

        // Check if paths match (allowing for forward or reverse)
        // We need to match the selected path to the word path
        // The selected path might have more cells if user selected adjacent cells
        // So we check if the word path is a subsequence of the selected path

        // Try forward match
        let forwardMatch = 0;
        let selectedIndex = 0;
        for (
            let i = 0;
            i < absoluteWordPath.length && selectedIndex < selectedPath.length;
            i++
        ) {
            const wordPoint = absoluteWordPath[i];
            // Find matching point in selected path (allowing for some cells in between)
            while (selectedIndex < selectedPath.length) {
                const selected = selectedPath[selectedIndex];
                if (selected.x === wordPoint.x && selected.y === wordPoint.y) {
                    forwardMatch++;
                    selectedIndex++;
                    break;
                }
                selectedIndex++;
            }
        }

        // Try reverse match
        let reverseMatch = 0;
        selectedIndex = 0;
        for (
            let i = absoluteWordPath.length - 1;
            i >= 0 && selectedIndex < selectedPath.length;
            i--
        ) {
            const wordPoint = absoluteWordPath[i];
            while (selectedIndex < selectedPath.length) {
                const selected = selectedPath[selectedIndex];
                if (selected.x === wordPoint.x && selected.y === wordPoint.y) {
                    reverseMatch++;
                    selectedIndex++;
                    break;
                }
                selectedIndex++;
            }
        }

        const forwardRatio = forwardMatch / absoluteWordPath.length;
        const reverseRatio = reverseMatch / absoluteWordPath.length;

        return (
            forwardRatio >= PATH_MATCH_TOLERANCE ||
            reverseRatio >= PATH_MATCH_TOLERANCE
        );
    };

    // Find matching word by text in all loaded chunks
    const findWordByText = (
        wordText: string
    ): {
        chunk: Chunk2;
        word: NearbyWord2;
        chunkId: string;
    } | null => {
        const normalizedWord = wordText.toLowerCase();
        
        // Search through ALL loaded chunks, not just ones in the path
        for (const chunk of chunks) {
            for (const word of chunk.nearby_words) {
                if (word.word.toLowerCase() === normalizedWord) {
                    return { chunk, word, chunkId: chunk.id };
                }
            }
        }
        
        return null;
    };

    // Find matching word in chunks
    const findMatchingWord = (
        selectedPath: CellData[]
    ): {
        chunk: Chunk2;
        word: NearbyWord2;
        chunkId: string;
    } | null => {
        if (selectedPath.length === 0) return null;

        // Get unique chunks from path
        const chunkIds = new Set(selectedPath.map((cell) => cell.chunkId));

        // First, try to match by path (original behavior)
        for (const chunkId of chunkIds) {
            const chunk = chunks.find((ch) => ch.id === chunkId);
            if (!chunk) continue;

            // Check each word in the chunk
            for (const word of chunk.nearby_words) {
                if (
                    word.path &&
                    matchPathToWord(selectedPath, word.path, chunk.x, chunk.y)
                ) {
                    return { chunk, word, chunkId };
                }
            }
        }

        // If no path match found, try to match by the spelled-out word
        // This handles cases where:
        // 1. User draws a valid word but the path doesn't exactly match the stored path
        // 2. The word is stored in a nearby chunk that the path doesn't touch
        const letters = selectedPath.map((cell) => {
            const chunk = chunks.find((ch) => ch.id === cell.chunkId);
            if (!chunk) return "";
            const relativeX = cell.x - chunk.x;
            const relativeY = cell.y - chunk.y;
            const cellData = chunk.cells.find(
                (c) => c.x === relativeX && c.y === relativeY
            );
            return cellData ? cellData.letter : "";
        });
        
        const spelledWord = letters.join("");
        if (spelledWord.length >= 3) { // Only check if we have at least 3 letters
            const wordMatch = findWordByText(spelledWord);
            if (wordMatch) {
                return wordMatch;
            }
        }

        return null;
    };

    const resetSelection = (): void => {
        setSelectedCells([]);
        setCurrentPosition(null);
        setIsSelecting(false);
        mousePathRef.current = [];
        lastCellRef.current = null;
        lastAudioPlayTimeRef.current = 0;
    };

    const startSelection = (clientX: number, clientY: number): boolean => {
        const cellData = getCellDataAtPoint(clientX, clientY);
        if (!cellData) return false;

        playThrottledClickSound();

        setIsSelecting(true);
        setSelectedCells([cellData]);
        mousePathRef.current = [cellData];
        lastCellRef.current = cellData;

        const viewport = getTransformState();
        setCurrentPosition({
            x: clientX / viewport.scale - viewport.x,
            y: clientY / viewport.scale - viewport.y,
        });

        return true;
    };

    const updateSelection = (clientX: number, clientY: number): boolean => {
        if (!isSelecting) return false;

        const cellData = getCellDataAtPoint(clientX, clientY);
        if (!cellData) return false;

        // Check if this is a new cell (not the same as last)
        if (
            lastCellRef.current &&
            lastCellRef.current.x === cellData.x &&
            lastCellRef.current.y === cellData.y
        ) {
            return true; // Same cell, no update needed
        }

        // Check if cell is already in the path (backtracking)
        const existingIndex = mousePathRef.current.findIndex(
            (cell) => cell.x === cellData.x && cell.y === cellData.y
        );

        if (existingIndex !== -1) {
            // User is backtracking - remove all cells after this point
            const newPath = mousePathRef.current.slice(0, existingIndex + 1);
            mousePathRef.current = newPath;
            setSelectedCells([...newPath]);
            lastCellRef.current = cellData;

            // Play sound when backtracking
            playThrottledClickSound();

            const viewport = getTransformState();
            setCurrentPosition({
                x: clientX / viewport.scale - viewport.x,
                y: clientY / viewport.scale - viewport.y,
            });

            return true;
        }

        // Check if cell is adjacent to last cell (to prevent jumping)
        if (lastCellRef.current) {
            const dx = Math.abs(cellData.x - lastCellRef.current.x);
            const dy = Math.abs(cellData.y - lastCellRef.current.y);
            const distance = Math.max(dx, dy);

            // Only allow adjacent cells (including diagonals for smoother selection)
            if (distance > 1) {
                return true; // Skip non-adjacent cells
            }
        }

        // Add cell to path (new cell, not a duplicate)
        mousePathRef.current.push(cellData);
        setSelectedCells([...mousePathRef.current]);

        // Play sound when adding new cell
        playThrottledClickSound();

        lastCellRef.current = cellData;

        const viewport = getTransformState();
        setCurrentPosition({
            x: clientX / viewport.scale - viewport.x,
            y: clientY / viewport.scale - viewport.y,
        });

        return true;
    };

    const endSelection = (): {
        matchedWord: {
            chunk: Chunk2;
            word: NearbyWord2;
            chunkId: string;
        } | null;
        selectedLetters: string[];
    } => {
        const matchedWord = findMatchingWord(mousePathRef.current);
        const selectedLetters = getSelectedLetters();

        // Reset after a short delay to allow word matching
        setTimeout(() => {
            resetSelection();
        }, 100);

        return { matchedWord, selectedLetters };
    };

    // Get selection path for rendering
    const getSelectionPath = (): CellData[] => {
        return selectedCells;
    };

    return {
        isSelecting,
        selectedCells,
        startSelection,
        updateSelection,
        endSelection,
        resetSelection,
        getSelectedLetters,
        getSelectionPath,
        findMatchingWord,
    };
};
