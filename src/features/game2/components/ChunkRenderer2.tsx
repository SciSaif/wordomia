// components/ChunkRenderer2.tsx
import React, { useEffect, useRef, useState, memo } from "react";
import { CELL_SIZE, CHUNK_SIZE } from "../../../settings";
import { cn } from "@/lib/utils";
import { BorderChunkWarning } from "../../game/components/BorderChunkWarning";
import { calculateMapChunkBoundaries } from "@/utils/borderChunkUtils";
import { Chunk2 } from "@/redux/features/apis/mapApi2";

interface ChunkRenderer2Props {
    chunk: Chunk2;
    selectedCells: { x: number; y: number; chunkId: string }[];
    showAnswers?: boolean;
    showGrid?: boolean;
    mapBoundaries?: ReturnType<typeof calculateMapChunkBoundaries> | null;
}

// Custom comparison function for memo
const arePropsEqual = (
    prevProps: ChunkRenderer2Props,
    nextProps: ChunkRenderer2Props
): boolean => {
    if (prevProps.chunk.id !== nextProps.chunk.id) return false;
    if (prevProps.chunk.isBorder !== nextProps.chunk.isBorder) return false;
    if (prevProps.mapBoundaries !== nextProps.mapBoundaries) return false;
    if (prevProps.showAnswers !== nextProps.showAnswers) return false;
    if (prevProps.showGrid !== nextProps.showGrid) return false;

    const prevSelected = prevProps.selectedCells.filter(
        (cell) => cell.chunkId === prevProps.chunk.id
    );
    const nextSelected = nextProps.selectedCells.filter(
        (cell) => cell.chunkId === nextProps.chunk.id
    );

    if (prevSelected.length !== nextSelected.length) return false;

    for (let i = 0; i < prevSelected.length; i++) {
        if (
            prevSelected[i].x !== nextSelected[i].x ||
            prevSelected[i].y !== nextSelected[i].y
        ) {
            return false;
        }
    }

    return true;
};

const ChunkRenderer2Component: React.FC<ChunkRenderer2Props> = ({
    chunk,
    selectedCells,
    showAnswers = false,
    showGrid = true,
    mapBoundaries,
}) => {
    const chunkWidth = CELL_SIZE * CHUNK_SIZE;
    const chunkHeight = CELL_SIZE * CHUNK_SIZE;
    const chunkTop = chunk.y * CELL_SIZE;
    const chunkLeft = chunk.x * CELL_SIZE;

    return (
        <div
            className={`absolute ${showGrid ? "border border-white/10" : ""}`}
            style={{
                top: chunkTop,
                left: chunkLeft,
                width: chunkWidth,
                height: chunkHeight,
            }}
        >
            {showGrid && (
                <div className="absolute left-0 z-10 text-[10px] py-0 bg-white/75 dark:bg-black/10 text-black/50 dark:text-white/50 -top-[1px]">
                    {chunk.id}
                </div>
            )}

            {chunk.isBorder && mapBoundaries && (
                <BorderChunkWarning
                    chunkWidth={chunkWidth}
                    chunkX={chunk.x}
                    chunkY={chunk.y}
                    boundaries={mapBoundaries}
                />
            )}

            {chunk.cells.map((cell) => {
                const absoluteX = chunk.x + cell.x;
                const absoluteY = chunk.y + cell.y;
                const selectedIndex = selectedCells.findIndex(
                    (selectedCell) =>
                        selectedCell.x === absoluteX &&
                        selectedCell.y === absoluteY
                );
                const isSelected = selectedIndex !== -1;

                const letterColors = [
                    "#FF6B6B",
                    "#4ECDC4",
                    "#45B7D1",
                    "#FFA07A",
                    "#98D8C8",
                    "#F7DC6F",
                    "#BB8FCE",
                    "#F8B739",
                    "#52C1E8",
                    "#FF8B94",
                ];

                const letterColor = isSelected
                    ? letterColors[selectedIndex % letterColors.length]
                    : "";

                return (
                    <div
                        key={`${chunk.id}-${cell.x}-${cell.y}`}
                        className={cn(
                            "flex absolute justify-center items-center text-xl font-game font-medium capitalize pointer-events-none cell",
                            showGrid && "border border-white/5"
                        )}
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
                            className={`select-none font-game letter-cell ${
                                isSelected
                                    ? "z-50 font-bold letter-pop warp-effect"
                                    : "transition-all text-slate-600 dark:text-slate-100"
                            }`}
                            style={{
                                color: isSelected ? letterColor : "",
                            }}
                            data-letter={cell.letter}
                            aria-label={cell.letter}
                        ></div>
                    </div>
                );
            })}
        </div>
    );
};

export const ChunkRenderer2 = memo(ChunkRenderer2Component, arePropsEqual);
