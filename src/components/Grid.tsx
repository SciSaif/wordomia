import React, { useCallback, useState } from "react";
import { Chunk } from "../types";
import { CELL_SIZE, CHUNK_SIZE } from "../settings";
import { useAppSelector } from "@/redux/hooks";

interface GridProps {
    chunks: Chunk[];
}

const Grid: React.FC<GridProps> = ({ chunks }) => {
    const [isSelecting, setIsSelecting] = useState(false);
    const [startCell, setStartCell] = useState<{ x: number; y: number } | null>(null);
    const [selectedCells, setSelectedCells] = useState<
        { x: number; y: number; chunkId: string }[]
    >([]);
    const { wordSelectMode, viewport } = useAppSelector(state => state.main);

    // New state variables for mouse/touch positions
    const [startPosition, setStartPosition] = useState<{ x: number; y: number } | null>(null);
    const [currentPosition, setCurrentPosition] = useState<{ x: number; y: number } | null>(null);

    const getChunkIdFromCoordinates = (x: number, y: number): string => {
        const chunkX = Math.floor(x / CHUNK_SIZE) * CHUNK_SIZE;
        const chunkY = Math.floor(y / CHUNK_SIZE) * CHUNK_SIZE;
        return `x${chunkX}y${chunkY}`;
    };

    const calculateSelection = (
        start: { x: number; y: number },
        end: { x: number; y: number },
        chunks: Chunk[]
    ): { x: number; y: number; chunkId: string }[] => {
        const deltaX = end.x - start.x;
        const deltaY = end.y - start.y;

        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);

        let stepX = 0;
        let stepY = 0;

        if (deltaX === 0 && deltaY === 0) {
            // Single cell selected
            return [{ x: start.x, y: start.y, chunkId: getChunkIdFromCoordinates(start.x, start.y) }];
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
            selectedCells.push({ x, y, chunkId: getChunkIdFromCoordinates(x, y) });
        }

        return selectedCells;
    };

    const getCellDataFromEvent = (event: React.MouseEvent): {
        x: number;
        y: number;
        chunkId: string;
    } | null => {
        // Get all elements at the current mouse position
        const elements = document.elementsFromPoint(event.clientX, event.clientY);

        // Find the first element with the 'cell' class
        const cellElement = elements.find(element =>
            element instanceof HTMLElement && element.classList.contains('cell')
        ) as HTMLElement | undefined;

        if (!cellElement) {
            return null;
        }

        const x = parseInt(cellElement.getAttribute('data-absolute-x') || '', 10);
        const y = parseInt(cellElement.getAttribute('data-absolute-y') || '', 10);
        const chunkId = cellElement.getAttribute('data-chunk-id') || '';

        if (isNaN(x) || isNaN(y) || !chunkId) {
            return null;
        }

        return { x, y, chunkId };
    };


    const handleMouseDown = (event: React.MouseEvent) => {
        if (event.button !== 0) return;
        event.preventDefault(); // Prevent default behavior

        const cellData = getCellDataFromEvent(event);
        if (!cellData) return;

        setIsSelecting(true);
        setStartCell({ x: cellData.x, y: cellData.y });
        setSelectedCells([{ x: cellData.x, y: cellData.y, chunkId: cellData.chunkId }]);

        // Record the initial mouse position
        setStartPosition({ x: event.clientX, y: event.clientY });
        setCurrentPosition({ x: (event.clientX / viewport.scale) - viewport.x, y: (event.clientY / viewport.scale) - viewport.y });
    };

    const handleMouseMove = (event: React.MouseEvent) => {
        if (!isSelecting || !startCell) return;

        const cellData = getCellDataFromEvent(event);
        if (!cellData) return;
        const newSelectedCells = calculateSelection(
            startCell,
            { x: cellData.x, y: cellData.y },
            chunks
        );

        setSelectedCells(newSelectedCells);

        // Update the current mouse position
        setCurrentPosition({ x: (event.clientX / viewport.scale) - viewport.x, y: (event.clientY / viewport.scale) - viewport.y });
    };

    const handleMouseUp = (event: React.MouseEvent) => {
        if (!isSelecting) return;

        setIsSelecting(false);

        // Process selectedCells as before
        const selectedLetters = selectedCells.map((cell) => {
            const chunk = chunks.find((ch) => ch.id === cell.chunkId);
            if (!chunk) return '';
            const relativeX = cell.x - chunk.x;
            const relativeY = cell.y - chunk.y;
            const cellData = chunk.cells.find(
                (c) => c.x === relativeX && c.y === relativeY
            );
            return cellData ? cellData.letter : '';
        });

        const word = selectedLetters.join('').toUpperCase();
        console.log('Selected word:', word);

        // Reset selection
        setSelectedCells([]);
        setStartPosition(null);
        setCurrentPosition(null);
    };

    const handleTouchStart = useCallback(
        (event: React.TouchEvent) => {
            if (!wordSelectMode) return; // Only proceed if wordSelectMode is true

            const touch = event.touches[0];
            if (!touch) return;

            const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement;
            const cellData = getCellDataFromElement(target);
            if (!cellData) return;

            setIsSelecting(true);
            setStartCell({ x: cellData.x, y: cellData.y });
            setSelectedCells([
                { x: cellData.x, y: cellData.y, chunkId: cellData.chunkId },
            ]);

            // Record the initial touch position
            setStartPosition({ x: touch.clientX, y: touch.clientY });
            setCurrentPosition({ x: touch.clientX, y: touch.clientY });
        },
        [wordSelectMode]
    );

    const handleTouchMove = useCallback(
        (event: React.TouchEvent) => {
            if (!wordSelectMode || !isSelecting || !startCell) return;

            const touch = event.touches[0];
            if (!touch) return;

            const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement;
            const cellData = getCellDataFromElement(target);
            if (!cellData) return;

            const newSelectedCells = calculateSelection(
                startCell,
                { x: cellData.x, y: cellData.y },
                chunks
            );

            setSelectedCells(newSelectedCells);

            // Update the current touch position
            setCurrentPosition({ x: touch.clientX, y: touch.clientY });
        },
        [wordSelectMode, isSelecting, startCell, chunks]
    );

    const handleTouchEnd = useCallback(
        (event: React.TouchEvent) => {
            if (!wordSelectMode) return;

            if (isSelecting) {
                setIsSelecting(false);

                // Process selectedCells as before
                const selectedLetters = getSelectedLetters(selectedCells, chunks);
                console.log('Selected word:', selectedLetters.join(''));

                // Reset selection
                setSelectedCells([]);
                setStartPosition(null);
                setCurrentPosition(null);
            }
        },
        [wordSelectMode, isSelecting, selectedCells, chunks]
    );

    const getCellDataFromElement = (element: HTMLElement): {
        x: number;
        y: number;
        chunkId: string;
    } | null => {
        // Ensure the element is a cell
        if (!element.classList.contains('cell')) {
            // If the element is a child of the cell, traverse up the DOM tree
            element = element.closest('.cell') as HTMLElement;
            if (!element) return null;
        }

        const x = parseInt(element.getAttribute('data-absolute-x') || '', 10);
        const y = parseInt(element.getAttribute('data-absolute-y') || '', 10);
        const chunkId = element.getAttribute('data-chunk-id') || '';

        if (isNaN(x) || isNaN(y) || !chunkId) {
            return null;
        }

        return { x, y, chunkId };
    };

    const getSelectedLetters = (
        selectedCells: { x: number; y: number; chunkId: string }[],
        chunks: Chunk[]
    ) => {
        return selectedCells.map((cell) => {
            const chunk = chunks.find((ch) => ch.id === cell.chunkId);
            if (!chunk) return '';
            const relativeX = cell.x - chunk.x;
            const relativeY = cell.y - chunk.y;
            const cellData = chunk.cells.find(
                (c) => c.x === relativeX && c.y === relativeY
            );
            return cellData ? cellData.letter : '';
        });
    };

    // console.log('chunk', chunks)
    // console.log('current position: ', currentPosition)
    const handleStartPos = startCell && { x: (CELL_SIZE * startCell?.x) + CELL_SIZE / 2, y: (CELL_SIZE * startCell?.y) + CELL_SIZE / 2 }
    const handleEndPos = currentPosition && { x: currentPosition.x, y: currentPosition.y }

    // calculate the width of the handle based on the current position and the startCell
    const selectionBarWidth = handleStartPos && handleEndPos && startCell ? Math.sqrt(Math.pow(handleEndPos.x - handleStartPos.x, 2) + Math.pow(handleEndPos.y - handleStartPos.y, 2)) : 0;

    // find the angle of the selection bar with the vertical axis
    const angle = handleEndPos && handleStartPos ?
        (Math.atan2(handleEndPos.x - handleStartPos.x, handleStartPos.y - handleEndPos.y) * 180 / Math.PI) - 180 : 0;

    console.log('handleStartPos: ', handleStartPos)
    console.log('handleEndPos: ', handleEndPos)

    return (
        <div
            className="relative w-screen h-screen grid-container"
            style={{ touchAction: 'none', position: 'relative' }} // Ensure position: relative
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStartCapture={handleTouchStart}
            onTouchMoveCapture={handleTouchMove}
            onTouchEndCapture={handleTouchEnd}
        >
            {
                isSelecting && currentPosition && handleStartPos &&
                <>

                    <div className="absolute z-10 rounded-b-full bg-blue-500/30 backdrop:sm"
                        style={{
                            top: handleStartPos.y + 1,
                            left: handleStartPos.x - CELL_SIZE / 2 + 5 - 2,
                            width: CELL_SIZE - 5,
                            height: selectionBarWidth,
                            transformOrigin: "50% 0%",
                            transform: `rotate(${angle}deg)`
                        }}
                    >
                        <div className="absolute rounded-t-full bg-blue-500/30 "
                            style={{
                                top: - (CELL_SIZE - 5) / 2,
                                left: 0,
                                width: CELL_SIZE - 5,
                                height: (CELL_SIZE - 5) / 2,
                            }}
                        ></div>
                    </div>
                    <div className="absolute z-10 -translate-x-1/2 -translate-y-1/2 bg-transparent rounded-full"
                        style={{
                            top: handleStartPos.y + 1,
                            left: handleStartPos.x + 1,
                            width: CELL_SIZE - 5,
                            height: CELL_SIZE - 5,
                        }}
                    ></div>
                </>
            }

            {
                chunks.map((chunk) => {
                    const chunkWidth = CELL_SIZE * CHUNK_SIZE;
                    const chunkHeight = CELL_SIZE * CHUNK_SIZE;
                    const chunkTop = chunk.y * CELL_SIZE;
                    const chunkLeft = chunk.x * CELL_SIZE;

                    return (
                        <div
                            className="absolute border border-red-500"
                            key={chunk.id}
                            style={{
                                top: chunkTop,
                                left: chunkLeft,
                                width: chunkWidth,
                                height: chunkHeight,
                            }}
                        >
                            <div className="absolute left-0 z-10 bg-white/75 top-10">
                                CHUNK: {chunk.id}
                            </div>
                            {chunk.cells.map((cell) => {
                                const absoluteX = chunk.x + cell.x;
                                const absoluteY = chunk.y + cell.y;
                                const isSelected = selectedCells.some(
                                    (selectedCell) => selectedCell.x === absoluteX && selectedCell.y === absoluteY
                                );
                                return (
                                    <div
                                        key={`${chunk.id}-${cell.x}-${cell.y}`}
                                        className={`cell absolute flex items-center capitalize font-semibold  justify-center border text-lg ${isSelected ? 'bg-yellow-300' : ''
                                            }`}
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
                                        {cell.letter}
                                    </div>
                                );
                            })}
                        </div>
                    );
                })
            }
        </div >
    );
};

export default Grid;