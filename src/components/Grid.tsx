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
    const { wordSelectMode } = useAppSelector(state => state.main)

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
    };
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
        const target = event.target as HTMLElement;

        // Ensure the event is from a cell
        if (!target.classList.contains('cell')) {
            return null;
        }

        const x = parseInt(target.getAttribute('data-absolute-x') || '', 10);
        const y = parseInt(target.getAttribute('data-absolute-y') || '', 10);
        const chunkId = target.getAttribute('data-chunk-id') || '';

        if (isNaN(x) || isNaN(y) || !chunkId) {
            return null;
        }

        return { x, y, chunkId };
    };

    const handleMouseDown = (event: React.MouseEvent) => {
        console.log('e2');
        event.preventDefault(); // Prevent default behavior

        const cellData = getCellDataFromEvent(event);
        if (!cellData) return;

        setIsSelecting(true);
        setStartCell({ x: cellData.x, y: cellData.y });
        setSelectedCells([{ x: cellData.x, y: cellData.y, chunkId: cellData.chunkId }]);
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
    };



    const handleTouchStart = useCallback(
        (event: React.TouchEvent) => {
            console.log('Touch start');
            if (!wordSelectMode) return; // Only proceed if wordSelectMode is true
            event.preventDefault();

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
        },
        [wordSelectMode]
    );

    const handleTouchMove = useCallback(
        (event: React.TouchEvent) => {
            if (!wordSelectMode || !isSelecting || !startCell) return;
            event.preventDefault();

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
    return (

        <div
            className="relative w-screen h-screen grid-container "

            onContextMenu={handleContextMenu}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {chunks.map((chunk) => {


                const chunkWidth = CELL_SIZE * CHUNK_SIZE;
                const chunkHeight = CELL_SIZE * CHUNK_SIZE
                const chunkTop = chunk.y * CELL_SIZE;
                const chunkLeft = chunk.x * CELL_SIZE;
                // check if there is no edge above the current chunk
                // for a chunk to be above current chunk, its x should be same as current chunk 
                // and y should be less than current chunk
                // const isChunkAbove = chunks.some((c) => c.x === chunk.x && c.y < chunk.y);
                // const isChunkBelow = chunks.some((c) => c.x === chunk.x && c.y > chunk.y);
                // const isChunkOnLeft = chunks.some((c) => c.y === chunk.y && c.x < chunk.x);
                // const isChunkOnRight = chunks.some((c) => c.y === chunk.y && c.x > chunk.x);


                return <div className="absolute border border-red-500 "
                    key={chunk.id}
                    style={{
                        top: chunkTop,
                        left: chunkLeft,
                        width: chunkWidth,
                        height: chunkHeight
                    }}
                >
                    {/* {
                        !isChunkAbove &&
                        <div className="absolute h-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                top: -10,
                                left: 0,
                                width: chunkWidth,
                            }}
                        >

                        </div>
                    }
                    {
                        !isChunkBelow &&
                        <div className="absolute h-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                bottom: -10,
                                left: 0,
                                width: chunkWidth,
                            }}
                        >

                        </div>
                    }
                    {
                        !isChunkOnLeft &&
                        <div className="absolute w-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                top: 0,
                                left: -10,
                                height: chunkHeight,
                            }}
                        >

                        </div>
                    }
                    {
                        !isChunkOnRight &&
                        <div className="absolute w-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                top: 0,
                                right: -10,
                                height: chunkHeight,
                            }}
                        >

                        </div>
                    } */}

                    <div className="absolute left-0 z-10 bg-white/75 top-10 ">
                        CHUNK: {chunk.id}
                    </div>
                    {
                        chunk.cells.map((cell) => {
                            const absoluteX = chunk.x + cell.x;
                            const absoluteY = chunk.y + cell.y;
                            const isSelected = selectedCells.some(
                                (selectedCell) => selectedCell.x === absoluteX && selectedCell.y === absoluteY
                            );
                            return (
                                <div
                                    key={`${chunk.id}-${cell.x}-${cell.y}`}
                                    className={`cell absolute flex items-center justify-center border border-gray-200 text-sm ${isSelected ? 'bg-yellow-300' : ''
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
                        })
                    }
                </div>
            }
            )}
        </div>
    );
};

export default Grid;

