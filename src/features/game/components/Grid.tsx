import React, { useEffect, useRef } from "react";
import { CELL_SIZE, HANDLE_CURSOR_OFFSET } from "../../../settings";
import { Chunk } from "../../../types";
import { ChunkRenderer } from "./ChunkRenderer";
import { useWordSelection } from "@/hooks/useWordSelection";
import { useInputHandlers } from "@/hooks/useInputHandlers";
import { useControls, ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import {
    useKeyboardControls,
    KeyboardControlsOptions,
} from "@/hooks/useKeyboardControls";
import { useAppSelector } from "@/redux/hooks";
import { useAutoPan } from "@/hooks/useAutoPan";

interface GridProps {
    chunks: Chunk[];
    onViewChange: (ref: ReactZoomPanPinchRef) => void;
    onWordFound?: (chunkId: string, word: string) => void;
    onWordFoundNotLoggedIn?: (word: string) => void;
    showAnswers?: boolean;
    showGrid?: boolean;
}

const Grid: React.FC<GridProps> = ({
    chunks,
    onViewChange,
    onWordFound,
    onWordFoundNotLoggedIn,
    showAnswers = false,
    showGrid = true,
}) => {
    const { wordSelectMode, nearbyWordsExpanded } = useAppSelector(
        (state) => state.main
    );

    // Footer height changes based on nearbyWords expansion
    const FOOTER_HEIGHT = nearbyWordsExpanded ? 200 : 75;

    // Ref for the grid container to add passive event listeners
    const gridContainerRef = useRef<HTMLDivElement>(null);

    const { instance, zoomIn, zoomOut, setTransform, ...rest } = useControls();

    const {
        isSelecting,
        selectedCells,
        startSelection,
        updateSelection,
        resetSelection,
        getSelectedLetters,
        getSelectionBarProps,
    } = useWordSelection(chunks, () => {
        const positionX = instance?.transformState?.positionX || 0;
        const positionY = instance?.transformState?.positionY || 0;
        const scale = instance?.transformState?.scale || 1;

        return {
            x: positionX / scale,
            y: positionY / scale,
            scale,
        };
    });

    // Auto-pan hook for edge panning during word selection
    const { updateCursorPosition, stopAutoPan } = useAutoPan({
        isActive: isSelecting,
        edgeThreshold: 40,
        panSpeed: 5,
        footerHeight: FOOTER_HEIGHT,
        getTransformState: () => ({
            positionX: instance?.transformState?.positionX || 0,
            positionY: instance?.transformState?.positionY || 0,
            scale: instance?.transformState?.scale || 1,
        }),
        setTransform,
        onViewChange: () => {
            if (instance) {
                // Create a mock ref object with the current state for chunk fetching
                const mockRef: ReactZoomPanPinchRef = {
                    state: {
                        positionX: instance.transformState.positionX,
                        positionY: instance.transformState.positionY,
                        scale: instance.transformState.scale,
                        previousScale:
                            instance.transformState.previousScale ||
                            instance.transformState.scale,
                    },
                } as ReactZoomPanPinchRef;
                onViewChange(mockRef);
            }
        },
        onPanUpdate: (clientX: number, clientY: number) => {
            // Update selection with current cursor position during auto-panning
            updateSelection(clientX, clientY);
        },
    });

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
        chunks,
        onWordFound,
        onWordFoundNotLoggedIn,
        updateCursorPosition,
        stopAutoPan
    );

    // Enable keyboard controls - disabled when in word selection mode
    useKeyboardControls({
        setTransform,
        zoomIn,
        zoomOut,
        instance,
        onViewChange,
        disabled: wordSelectMode,
    });

    const {
        handleStartPos,
        width: selectionBarWidth,
        angle,
        isVisible,
    } = getSelectionBarProps();

    // Add passive event listeners for better touch performance
    useEffect(() => {
        const element = gridContainerRef.current;
        if (!element) return;

        // Create wrapper functions that convert native events to React synthetic events
        const handleNativeTouchStart = (e: TouchEvent) => {
            const reactEvent = {
                touches: e.touches,
                preventDefault: () => e.preventDefault(),
            } as any;
            handleTouchStart(reactEvent);
        };

        const handleNativeTouchMove = (e: TouchEvent) => {
            const reactEvent = {
                touches: e.touches,
                preventDefault: () => e.preventDefault(),
            } as any;
            handleTouchMove(reactEvent);
        };

        const handleNativeTouchEnd = (e: TouchEvent) => {
            handleTouchEnd();
        };

        // Add passive event listeners for touch events
        element.addEventListener("touchstart", handleNativeTouchStart, {
            passive: false,
        });
        element.addEventListener("touchmove", handleNativeTouchMove, {
            passive: false,
        });
        element.addEventListener("touchend", handleNativeTouchEnd, {
            passive: false,
        });

        return () => {
            element.removeEventListener("touchstart", handleNativeTouchStart);
            element.removeEventListener("touchmove", handleNativeTouchMove);
            element.removeEventListener("touchend", handleNativeTouchEnd);
        };
    }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

    return (
        <div
            ref={gridContainerRef}
            className="relative w-screen h-screen grid-container"
            style={{ touchAction: "none", position: "relative" }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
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
                    showAnswers={showAnswers}
                    showGrid={showGrid}
                />
            ))}
        </div>
    );
};

export default Grid;
