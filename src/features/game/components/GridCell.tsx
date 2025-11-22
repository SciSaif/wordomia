import React from "react";
import { CELL_SIZE } from "../../../settings";
import { LETTER_COLORS } from "../constants";
import { cn } from "@/lib/utils";

interface GridCellProps {
    cell: any;
    chunkX: number;
    chunkY: number;
    chunkId: string;
    isSelected: boolean;
    selectionIndex: number;
    showGrid: boolean;
}

export const GridCell: React.FC<GridCellProps> = ({
    cell,
    chunkX,
    chunkY,
    chunkId,
    isSelected,
    selectionIndex,
    showGrid,
}) => {
    const absoluteX = chunkX + cell.x;
    const absoluteY = chunkY + cell.y;

    const letterColor = isSelected
        ? LETTER_COLORS[selectionIndex % LETTER_COLORS.length]
        : "";

    return (
        <div
            className={cn(
                "flex absolute justify-center items-center text-xl font-game font-medium capitalize pointer-events-none cell select-none letter-cell",
                showGrid && "border border-white/5",
                isSelected
                    ? "z-50 font-bold letter-pop warp-effect"
                    : "transition-all text-slate-600 dark:text-slate-100"
            )}
            style={{
                top: cell.y * CELL_SIZE,
                left: cell.x * CELL_SIZE,
                width: CELL_SIZE,
                height: CELL_SIZE,
                color: letterColor,
            }}
            data-absolute-x={absoluteX}
            data-absolute-y={absoluteY}
            data-chunk-id={chunkId}
            data-letter={cell.letter}
            aria-label={cell.letter}
        />
    );
};
