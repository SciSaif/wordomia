import React from "react";
import { CELL_SIZE, HANDLE_CURSOR_OFFSET } from "../../../settings";
import { Chunk } from "../../../types";
import { ChunkRenderer } from "./ChunkRenderer";
import { useWordSelection } from "@/hooks/useWordSelection";
import { useInputHandlers } from "@/hooks/useInputHandlers";

interface GridProps {
    chunks: Chunk[];
}

const Grid: React.FC<GridProps> = ({ chunks }) => {
    const {
        selectedCells,
        startSelection,
        updateSelection,
        resetSelection,
        getSelectedLetters,
        getSelectionBarProps,
    } = useWordSelection(chunks);

    const {
        handleMouseDown,
        handleMouseMove,
        handleMouseUp,
        handleTouchStart,
        handleTouchMove,
        handleTouchEnd,
    } = useInputHandlers(
        startSelection,
        updateSelection,
        resetSelection,
        getSelectedLetters,
        chunks
    );

    const {
        handleStartPos,
        width: selectionBarWidth,
        angle,
        isVisible,
    } = getSelectionBarProps();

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
            {/* selection bar */}
            {isVisible && handleStartPos && (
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

            {chunks.map((chunk) => (
                <ChunkRenderer
                    key={chunk.id}
                    chunk={chunk}
                    selectedCells={selectedCells}
                />
            ))}
        </div>
    );
};

export default Grid;
