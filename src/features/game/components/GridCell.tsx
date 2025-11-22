import React, { memo } from "react";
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

const GridCellComponent: React.FC<GridCellProps> = ({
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
    console.log("render grid cell", cell.letter);
    return (
        <div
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
            data-chunk-id={chunkId}
        >
            <div
                className={cn(
                    "select-none font-game letter-cell",
                    isSelected
                        ? "z-50 font-bold letter-pop warp-effect"
                        : "transition-all text-slate-600 dark:text-slate-100"
                )}
                style={{ color: letterColor }}
                data-letter={cell.letter}
                aria-label={cell.letter}
            />
        </div>
    );
};

export const GridCell = memo(GridCellComponent, (prev, next) => {
    return (
        prev.cell.letter === next.cell.letter &&
        prev.cell.x === next.cell.x &&
        prev.cell.y === next.cell.y &&
        prev.isSelected === next.isSelected &&
        prev.selectionIndex === next.selectionIndex &&
        prev.showGrid === next.showGrid &&
        prev.chunkX === next.chunkX &&
        prev.chunkY === next.chunkY
    );
});
