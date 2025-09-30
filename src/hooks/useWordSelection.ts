// hooks/useWordSelection.ts
import { ViewPort } from "@/redux/features/slices/mainSlice";
import { useAppSelector } from "@/redux/hooks";
import { CELL_SIZE, CHUNK_SIZE } from "@/settings";
import { Chunk } from "@/types";
import { useState } from "react";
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

export const useWordSelection = (chunks: Chunk[]) => {
    const [isSelecting, setIsSelecting] = useState<boolean>(false);
    const [startCell, setStartCell] = useState<Position | null>(null);
    const [selectedCells, setSelectedCells] = useState<CellData[]>([]);
    const [currentPosition, setCurrentPosition] = useState<Position | null>(
        null
    );
    const { viewport } = useAppSelector((state) => state.main);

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

    const getCellDataAtPoint = (
        clientX: number,
        clientY: number
    ): CellData | null => {
        const elements = document.elementsFromPoint(clientX, clientY);
        const cellElement = elements.find(
            (element) =>
                element instanceof HTMLElement &&
                element.classList.contains("cell")
        ) as HTMLElement | undefined;

        if (!cellElement) {
            return null;
        }

        const x = parseInt(
            cellElement.getAttribute("data-absolute-x") || "",
            10
        );
        const y = parseInt(
            cellElement.getAttribute("data-absolute-y") || "",
            10
        );
        const chunkId = cellElement.getAttribute("data-chunk-id") || "";

        if (isNaN(x) || isNaN(y) || !chunkId) {
            return null;
        }

        return { x, y, chunkId };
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
    };

    const startSelection = (clientX: number, clientY: number): boolean => {
        const cellData = getCellDataAtPoint(clientX, clientY);
        if (!cellData) return false;

        // Play click sound when starting selection
        audioManager.playClickSound();

        setIsSelecting(true);
        setStartCell({ x: cellData.x, y: cellData.y });
        setSelectedCells([
            { x: cellData.x, y: cellData.y, chunkId: cellData.chunkId },
        ]);

        setCurrentPosition({
            x: clientX / viewport.scale - viewport.x,
            y: clientY / viewport.scale - viewport.y,
        });

        return true;
    };

    const updateSelection = (clientX: number, clientY: number): boolean => {
        if (!isSelecting || !startCell) return false;

        const cellData = getCellDataAtPoint(clientX, clientY);
        if (!cellData) return false;

        const newSelectedCells = calculateSelection(startCell, {
            x: cellData.x,
            y: cellData.y,
        });

        // Only play sound if the selection actually changed (new cells were added)
        if (newSelectedCells.length > selectedCells.length) {
            audioManager.playClickSound();
        }

        setSelectedCells(newSelectedCells);
        setCurrentPosition({
            x: clientX / viewport.scale - viewport.x,
            y: clientY / viewport.scale - viewport.y,
        });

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
