import React, { useState } from "react";
import { Chunk } from "../../../types";
import { CELL_SIZE, CHUNK_SIZE, HANDLE_CURSOR_OFFSET } from "../../../settings";
import { useAppSelector } from "@/redux/hooks";

interface GridProps {
    chunks: Chunk[];
}

const Grid: React.FC<GridProps> = ({ chunks }) => {
    const [isSelecting, setIsSelecting] = useState(false);
    const [startCell, setStartCell] = useState<{ x: number; y: number } | null>(
        null
    );
    const [selectedCells, setSelectedCells] = useState<
        { x: number; y: number; chunkId: string }[]
    >([]);

    const { wordSelectMode, viewport } = useAppSelector((state) => state.main);

    // State variables for mouse/touch positions
    const [currentPosition, setCurrentPosition] = useState<{
        x: number;
        y: number;
    } | null>(null);

    const getChunkIdFromCoordinates = (x: number, y: number): string => {
        const chunkX = Math.floor(x / CHUNK_SIZE) * CHUNK_SIZE;
        const chunkY = Math.floor(y / CHUNK_SIZE) * CHUNK_SIZE;
        return `x${chunkX}y${chunkY}`;
    };

    const calculateSelection = (
        start: { x: number; y: number },
        end: { x: number; y: number }
    ): { x: number; y: number; chunkId: string }[] => {
        const deltaX = end.x - start.x;
        const deltaY = end.y - start.y;

        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);

        let stepX = 0;
        let stepY = 0;

        if (deltaX === 0 && deltaY === 0) {
            // Single cell selected
            return [
                {
                    x: start.x,
                    y: start.y,
                    chunkId: getChunkIdFromCoordinates(start.x, start.y),
                },
            ];
        } else if (deltaX === 0) {
            // Vertical line
            stepY = deltaY > 0 ? 1 : -1;
        } else if (deltaY === 0) {
            // Horizontal line
            stepX = deltaX > 0 ? 1 : -1;
        } else if (absDeltaX === absDeltaY) {
            // Diagonal line
            stepX = deltaX > 0 ? 1 : -1;
            stepY = deltaY > 0 ? 1 : -1;
        } else {
            // Not a valid selection (not straight line)
            return [];
        }

        const length = Math.max(absDeltaX, absDeltaY);
        const selectedCells = [];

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
    ): { x: number; y: number; chunkId: string } | null => {
        // Get all elements at the given point
        const elements = document.elementsFromPoint(clientX, clientY);

        // Find the first element with the 'cell' class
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

    const getSelectedLetters = (
        selectedCells: { x: number; y: number; chunkId: string }[]
    ) => {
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

    const handleMouseDown = (event: React.MouseEvent) => {
        if (event.button !== 0) return;
        event.preventDefault(); // Prevent default behavior

        const cellData = getCellDataAtPoint(event.clientX, event.clientY);
        if (!cellData) return;

        setIsSelecting(true);
        setStartCell({ x: cellData.x, y: cellData.y });
        setSelectedCells([
            { x: cellData.x, y: cellData.y, chunkId: cellData.chunkId },
        ]);

        setCurrentPosition({
            x: event.clientX / viewport.scale - viewport.x,
            y: event.clientY / viewport.scale - viewport.y,
        });
    };

    const handleMouseMove = (event: React.MouseEvent) => {
        if (!isSelecting || !startCell) return;

        event.preventDefault(); // Prevent default behavior
        const cellData = getCellDataAtPoint(event.clientX, event.clientY);

        if (!cellData) return;

        const newSelectedCells = calculateSelection(startCell, {
            x: cellData.x,
            y: cellData.y,
        });

        setSelectedCells(newSelectedCells);

        // Update the current mouse position adjusted for viewport
        setCurrentPosition({
            x: event.clientX / viewport.scale - viewport.x,
            y: event.clientY / viewport.scale - viewport.y,
        });
    };

    const handleMouseUp = () => {
        if (!isSelecting) return;

        setIsSelecting(false);

        // Process selectedCells
        const selectedLetters = getSelectedLetters(selectedCells);
        const word = selectedLetters.join("").toUpperCase();
        console.log("Selected word:", word);

        // Reset selection
        setSelectedCells([]);
        setCurrentPosition(null);
    };

    const handleTouchStart = (event: React.TouchEvent) => {
        if (!wordSelectMode) return; // Only proceed if wordSelectMode is true

        const touch = event.touches[0];
        if (!touch) return;

        // event.preventDefault(); // Prevent default scrolling

        const cellData = getCellDataAtPoint(touch.clientX, touch.clientY);
        if (!cellData) return;

        setIsSelecting(true);
        setStartCell({ x: cellData.x, y: cellData.y });
        setSelectedCells([
            { x: cellData.x, y: cellData.y, chunkId: cellData.chunkId },
        ]);

        setCurrentPosition({
            x: touch.clientX / viewport.scale - viewport.x,
            y: touch.clientY / viewport.scale - viewport.y,
        });
    };

    const handleTouchMove = (event: React.TouchEvent) => {
        if (!wordSelectMode || !isSelecting || !startCell) return;

        const touch = event.touches[0];
        if (!touch) return;

        // event.preventDefault(); // Prevent default scrolling

        const cellData = getCellDataAtPoint(touch.clientX, touch.clientY);
        if (!cellData) return;

        const newSelectedCells = calculateSelection(startCell, {
            x: cellData.x,
            y: cellData.y,
        });

        setSelectedCells(newSelectedCells);

        // Update the current touch position adjusted for viewport
        setCurrentPosition({
            x: touch.clientX / viewport.scale - viewport.x,
            y: touch.clientY / viewport.scale - viewport.y,
        });
    };

    const handleTouchEnd = () => {
        if (!wordSelectMode) return;
        if (!isSelecting) return;

        setIsSelecting(false);

        // Process selectedCells
        const selectedLetters = getSelectedLetters(selectedCells);
        const word = selectedLetters.join("").toUpperCase();
        console.log("Selected word:", word);

        // Reset selection
        setSelectedCells([]);
        setCurrentPosition(null);
    };

    // Compute handle positions for selection bar
    const handleStartPos = startCell && {
        x: CELL_SIZE * startCell.x + CELL_SIZE / 2,
        y: CELL_SIZE * startCell.y + CELL_SIZE / 2,
    };
    const handleEndPos = currentPosition && {
        x: currentPosition.x,
        y: currentPosition.y,
    };

    // Calculate the width and angle of the selection bar
    const selectionBarWidth =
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

    return (
        <div
            className="relative w-screen h-screen grid-container"
            style={{ touchAction: "none", position: "relative" }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStartCapture={handleTouchStart}
            onTouchMoveCapture={handleTouchMove}
            onTouchEndCapture={handleTouchEnd}
        >
            {isSelecting && currentPosition && handleStartPos && (
                <div
                    className="absolute z-10 rounded-b-full bg-blue-500/30"
                    style={{
                        top: handleStartPos.y + 1,
                        left: handleStartPos.x - CELL_SIZE / 2 + 3,
                        width: CELL_SIZE - 5,
                        height: selectionBarWidth + HANDLE_CURSOR_OFFSET,
                        transformOrigin: "50% 0%",
                        transform: `rotate(${angle}deg)`,
                    }}
                >
                    <div
                        className="absolute rounded-t-full bg-blue-500/30"
                        style={{
                            top: -(CELL_SIZE - 5) / 2,
                            left: 0,
                            width: CELL_SIZE - 5,
                            height: (CELL_SIZE - 5) / 2,
                        }}
                    ></div>
                </div>
            )}

            {chunks.map((chunk) => {
                const chunkWidth = CELL_SIZE * CHUNK_SIZE;
                const chunkHeight = CELL_SIZE * CHUNK_SIZE;
                const chunkTop = chunk.y * CELL_SIZE;
                const chunkLeft = chunk.x * CELL_SIZE;

                return (
                    <div
                        className="absolute border border-accent/75"
                        key={chunk.id}
                        style={{
                            top: chunkTop,
                            left: chunkLeft,
                            width: chunkWidth,
                            height: chunkHeight,
                        }}
                    >
                        <div className="absolute left-0 z-10 text-[10px] py-0 bg-white/75 dark:bg-black/75 text-black/50 dark:text-white/50 -top-[1px]">
                            {chunk.id}
                        </div>
                        {chunk.cells.map((cell) => {
                            const absoluteX = chunk.x + cell.x;
                            const absoluteY = chunk.y + cell.y;
                            const isSelected = selectedCells.some(
                                (selectedCell) =>
                                    selectedCell.x === absoluteX &&
                                    selectedCell.y === absoluteY
                            );
                            return (
                                <div
                                    key={`${chunk.id}-${cell.x}-${cell.y}`}
                                    className={`cell absolute flex items-center capitalize font-semibold justify-center  border text-lg `}
                                    style={{
                                        top: cell.y * CELL_SIZE,
                                        left: cell.x * CELL_SIZE,
                                        width: CELL_SIZE,
                                        height: CELL_SIZE,
                                    }}
                                    data-absolute-x={absoluteX}
                                    data-absolute-y={absoluteY}
                                    data-chunk-id={chunk.id}
                                >
                                    <div
                                        className={`transition-all select-none ${
                                            isSelected
                                                ? "scale-125 text-blue-800"
                                                : ""
                                        }`}
                                    >
                                        {cell.letter}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
};

export default Grid;
