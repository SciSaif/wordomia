// components/ChunkRenderer.tsx
import React, { memo, useMemo } from "react";
import { CELL_SIZE, CHUNK_SIZE } from "../../../settings";
import { Chunk } from "../../../types";
// import { BorderChunkWarning } from "./BorderChunkWarning";
import { calculateMapChunkBoundaries } from "@/utils/borderChunkUtils";

// import { WordHighlight } from "./WordHighlight";
import { GridCell } from "./GridCell";
import {
    useNewWordAnimation,
    useWordInteractions,
} from "../hooks/useChunkLogic";
import { WordHighlight } from "./WordHighlight";
import { BorderChunkWarning } from "./BorderChunkWarning";
// import {
//     useNewWordAnimation,
//     useWordInteractions,
// } from "../hooks/useChunkLogic";

interface ChunkRendererProps {
    chunk: Chunk;
    selectedCells: { x: number; y: number; chunkId: string }[];
    showAnswers?: boolean;
    showGrid?: boolean;
    onWordHover?: (
        word: string,
        user: any,
        mouseX: number,
        mouseY: number,
        visible: boolean,
        foundAt?: string | Date
    ) => void;
    onMouseMove?: (mouseX: number, mouseY: number) => void;
    mapBoundaries?: ReturnType<typeof calculateMapChunkBoundaries> | null;
}

const ChunkRendererComponent: React.FC<ChunkRendererProps> = ({
    chunk,
    selectedCells,
    showAnswers = false,
    showGrid = true,
    onWordHover,
    onMouseMove,
    mapBoundaries,
}) => {
    const newlyFoundWords = useNewWordAnimation(chunk.nearby_words);
    const interactionHandlers = useWordInteractions(onWordHover, onMouseMove);
    console.log("render chunk", chunk.id);

    // // Memoize words to display to avoid recalculating filter on every render
    const visibleWords = useMemo(() => {
        return showAnswers
            ? chunk.nearby_words
            : chunk.nearby_words.filter((word) => word.foundBy);
    }, [chunk.nearby_words, showAnswers]);

    return (
        <div
            className={`absolute ${showGrid ? "border border-white/10" : ""}`}
            style={{
                top: chunk.y * CELL_SIZE,
                left: chunk.x * CELL_SIZE,
                width: CELL_SIZE * CHUNK_SIZE,
                height: CELL_SIZE * CHUNK_SIZE,
            }}
        >
            {showGrid && (
                <div className="absolute left-0 z-10 text-[10px] py-0 bg-white/75 dark:bg-black/10 text-black/50 dark:text-white/50 -top-[1px]">
                    {chunk.id}
                </div>
            )}

            {chunk.isBorder && mapBoundaries && (
                <BorderChunkWarning
                    chunkWidth={CELL_SIZE * CHUNK_SIZE}
                    chunkX={chunk.x}
                    chunkY={chunk.y}
                    boundaries={mapBoundaries}
                />
            )}

            {visibleWords.map((word, i) => {
                const wordKey = `${word.word}-${word.startX}-${word.startY}-${word.direction}`;
                return (
                    <WordHighlight
                        key={`word-${i}`}
                        word={word}
                        showAnswers={showAnswers}
                        isNewlyFound={
                            word.foundBy ? newlyFoundWords.has(wordKey) : false
                        }
                        handlers={interactionHandlers}
                    />
                );
            })}

            {chunk.cells.map((cell) => {
                const absoluteX = chunk.x + cell.x;
                const absoluteY = chunk.y + cell.y;

                // Performance optimization: Check selection without array.filter
                const selectionIndex = selectedCells.findIndex(
                    (sc) => sc.x === absoluteX && sc.y === absoluteY
                );

                return (
                    <GridCell
                        key={`${chunk.id}-${cell.x}-${cell.y}`}
                        cell={cell}
                        chunkX={chunk.x}
                        chunkY={chunk.y}
                        chunkId={chunk.id}
                        isSelected={selectionIndex !== -1}
                        selectionIndex={selectionIndex}
                        showGrid={showGrid}
                    />
                );
            })}
        </div>
    );
};

const arePropsEqual = (
    prev: ChunkRendererProps,
    next: ChunkRendererProps
): boolean => {
    if (prev.chunk.id !== next.chunk.id) return false;
    if (prev.chunk.nearby_words !== next.chunk.nearby_words) return false;
    if (prev.chunk.isBorder !== next.chunk.isBorder) return false;
    if (prev.mapBoundaries !== next.mapBoundaries) return false;
    if (prev.showAnswers !== next.showAnswers) return false;
    if (prev.showGrid !== next.showGrid) return false;

    // Optimized selection check: Only compare lengths first, then content if this chunk is involved
    const prevRelevant = prev.selectedCells.filter(
        (c) => c.chunkId === prev.chunk.id
    );
    const nextRelevant = next.selectedCells.filter(
        (c) => c.chunkId === next.chunk.id
    );

    if (prevRelevant.length !== nextRelevant.length) return false;

    // JSON stringify is often faster for simple object arrays than manual loops in JS engines
    // assuming the order remains consistent. If order changes, use the loop.
    return JSON.stringify(prevRelevant) === JSON.stringify(nextRelevant);
};

export const ChunkRenderer = memo(ChunkRendererComponent, arePropsEqual);
