// hooks/useWordSelection.ts
import { ViewPort } from "@/redux/features/slices/mainSlice";
import { CELL_SIZE, CHUNK_SIZE } from "@/settings";
import { Chunk } from "@/types";
import { useState, useRef } from "react";
import { audioManager } from "@/utils/audioManager";

interface Position {
    x: number;
    y: number;
}

interface CellData {
    x: number;
    y: number;
    chunkId: string;
}

interface SelectionBarProps {
    handleStartPos: Position | null;
    width: number;
    angle: number;
    isVisible: boolean;
}

// Minimum time between audio plays (in milliseconds)
const AUDIO_THROTTLE_MS = 50;

export const useWordSelection = (
    chunks: Chunk[],
    getTransformState: () => ViewPort
) => {
    const [isSelecting, setIsSelecting] = useState<boolean>(false);
    const [startCell, setStartCell] = useState<Position | null>(null);
    const [selectedCells, setSelectedCells] = useState<CellData[]>([]);
    const [currentPosition, setCurrentPosition] = useState<Position | null>(
        null
    );

    // Ref to track last audio play time for throttling
    const lastAudioPlayTimeRef = useRef<number>(0);

    /**
     * Play click sound with throttling to prevent rapid audio playback
     * during auto-panning or fast selection changes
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

    const calculateSelection = (start: Position, end: Position): CellData[] => {
        const deltaX = end.x - start.x;
        const deltaY = end.y - start.y;
        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);

        let stepX = 0;
        let stepY = 0;

        if (deltaX === 0 && deltaY === 0) {
            return [
                {
                    x: start.x,
                    y: start.y,
                    chunkId: getChunkIdFromCoordinates(start.x, start.y),
                },
            ];
        } else if (deltaX === 0) {
            stepY = deltaY > 0 ? 1 : -1;
        } else if (deltaY === 0) {
            stepX = deltaX > 0 ? 1 : -1;
        } else if (absDeltaX === absDeltaY) {
            stepX = deltaX > 0 ? 1 : -1;
            stepY = deltaY > 0 ? 1 : -1;
        } else {
            return [];
        }

        const length = Math.max(absDeltaX, absDeltaY);
        const selectedCells: CellData[] = [];

        for (let i = 0; i <= length; i++) {
            const x = start.x + i * stepX;
            const y = start.y + i * stepY;
            selectedCells.push({
                x,
                y,
                chunkId: getChunkIdFromCoordinates(x, y),
            });
        }

        return selectedCells;
    };

    // Optimized version using direct coordinate calculation instead of elementsFromPoint
    const getCellDataAtPoint = (
        clientX: number,
        clientY: number
    ): CellData | null => {
        // Get real-time transform state instead of stale Redux state
        const viewport = getTransformState();

        // Convert client coordinates to grid coordinates
        const gridX = clientX / viewport.scale - viewport.x;
        const gridY = clientY / viewport.scale - viewport.y;

        // Calculate cell coordinates
        const cellX = Math.floor(gridX / CELL_SIZE);
        const cellY = Math.floor(gridY / CELL_SIZE);

        // Get chunk ID
        const chunkId = getChunkIdFromCoordinates(cellX, cellY);

        // Verify that this chunk exists in our loaded chunks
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

    const resetSelection = (): void => {
        setSelectedCells([]);
        setCurrentPosition(null);
        setIsSelecting(false);
        // Reset audio throttle timer for clean state on next selection
        lastAudioPlayTimeRef.current = 0;
    };

    const startSelection = (clientX: number, clientY: number): boolean => {
        const cellData = getCellDataAtPoint(clientX, clientY);
        if (!cellData) return false;

        // Play click sound when starting selection (with throttling)
        playThrottledClickSound();

        setIsSelecting(true);
        setStartCell({ x: cellData.x, y: cellData.y });
        setSelectedCells([
            { x: cellData.x, y: cellData.y, chunkId: cellData.chunkId },
        ]);

        // Get real-time viewport for position calculation
        const viewport = getTransformState();

        setCurrentPosition({
            x: clientX / viewport.scale - viewport.x,
            y: clientY / viewport.scale - viewport.y,
        });

        return true;
    };

    // Snap-to-line utility function
    const snapToLine = (startPos: Position, endPos: Position): Position => {
        const deltaX = endPos.x - startPos.x;
        const deltaY = endPos.y - startPos.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        // If distance is too small, don't snap
        if (distance < 2) return endPos;

        // Calculate angle in degrees
        const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
        const normalizedAngle = ((angle % 360) + 360) % 360;

        // Define snap zones for different directions
        const snapThreshold = 15; // degrees

        let snappedAngle = angle;

        // Check for horizontal lines (0° and 180°)
        if (
            normalizedAngle <= snapThreshold ||
            normalizedAngle >= 360 - snapThreshold ||
            (normalizedAngle >= 180 - snapThreshold &&
                normalizedAngle <= 180 + snapThreshold)
        ) {
            snappedAngle = deltaX >= 0 ? 0 : 180;
        }
        // Check for vertical lines (90° and 270°)
        else if (
            (normalizedAngle >= 90 - snapThreshold &&
                normalizedAngle <= 90 + snapThreshold) ||
            (normalizedAngle >= 270 - snapThreshold &&
                normalizedAngle <= 270 + snapThreshold)
        ) {
            snappedAngle = deltaY >= 0 ? 90 : 270;
        }
        // Check for diagonal lines (45°, 135°, 225°, 315°)
        else if (
            normalizedAngle >= 45 - snapThreshold &&
            normalizedAngle <= 45 + snapThreshold
        ) {
            snappedAngle = 45;
        } else if (
            normalizedAngle >= 135 - snapThreshold &&
            normalizedAngle <= 135 + snapThreshold
        ) {
            snappedAngle = 135;
        } else if (
            normalizedAngle >= 225 - snapThreshold &&
            normalizedAngle <= 225 + snapThreshold
        ) {
            snappedAngle = 225;
        } else if (
            normalizedAngle >= 315 - snapThreshold &&
            normalizedAngle <= 315 + snapThreshold
        ) {
            snappedAngle = 315;
        }

        // Calculate snapped end position
        const snappedRadians = snappedAngle * (Math.PI / 180);
        const snappedEndX = startPos.x + Math.cos(snappedRadians) * distance;
        const snappedEndY = startPos.y + Math.sin(snappedRadians) * distance;

        return { x: snappedEndX, y: snappedEndY };
    };

    const updateSelection = (clientX: number, clientY: number): boolean => {
        if (!isSelecting || !startCell) return false;

        const cellData = getCellDataAtPoint(clientX, clientY);
        if (!cellData) return false;

        // Get real-time viewport
        const viewport = getTransformState();

        // Get the raw mouse position in grid coordinates
        const rawMousePos = {
            x: clientX / viewport.scale - viewport.x,
            y: clientY / viewport.scale - viewport.y,
        };

        // Get the start position in grid coordinates
        const startPos = {
            x: CELL_SIZE * startCell.x + CELL_SIZE / 2,
            y: CELL_SIZE * startCell.y + CELL_SIZE / 2,
        };

        // Snap the mouse position to the nearest line
        const snappedPos = snapToLine(startPos, rawMousePos);

        // Convert snapped position back to cell coordinates
        const snappedCellX = Math.round(
            (snappedPos.x - CELL_SIZE / 2) / CELL_SIZE
        );
        const snappedCellY = Math.round(
            (snappedPos.y - CELL_SIZE / 2) / CELL_SIZE
        );

        const newSelectedCells = calculateSelection(startCell, {
            x: snappedCellX,
            y: snappedCellY,
        });

        // Play sound if the selection changed (cells added OR removed)
        // Using throttled playback to prevent rapid audio during auto-panning
        if (newSelectedCells.length !== selectedCells.length) {
            playThrottledClickSound();
        }

        setSelectedCells(newSelectedCells);
        setCurrentPosition(snappedPos);

        return true;
    };

    // Compute bar properties
    const getSelectionBarProps = (): SelectionBarProps => {
        const handleStartPos = startCell
            ? {
                  x: CELL_SIZE * startCell.x + CELL_SIZE / 2,
                  y: CELL_SIZE * startCell.y + CELL_SIZE / 2,
              }
            : null;

        const handleEndPos = currentPosition || null;

        const width =
            handleStartPos && handleEndPos
                ? Math.hypot(
                      handleEndPos.x - handleStartPos.x,
                      handleEndPos.y - handleStartPos.y
                  )
                : 0;

        const angle =
            handleStartPos && handleEndPos
                ? (Math.atan2(
                      handleEndPos.x - handleStartPos.x,
                      handleStartPos.y - handleEndPos.y
                  ) *
                      180) /
                      Math.PI -
                  180
                : 0;

        return {
            handleStartPos,
            width,
            angle,
            isVisible: isSelecting && !!currentPosition && !!handleStartPos,
        };
    };

    return {
        isSelecting,
        selectedCells,
        startSelection,
        updateSelection,
        resetSelection,
        getSelectedLetters,
        getSelectionBarProps,
    };
};
