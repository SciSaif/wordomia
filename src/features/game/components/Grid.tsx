import React, { useEffect, useRef, useState, useCallback } from "react";
import { CELL_SIZE, HANDLE_CURSOR_OFFSET } from "../../../settings";
import { Chunk } from "../../../types";
import { ChunkRenderer } from "./ChunkRenderer";
import { useWordSelection } from "@/hooks/useWordSelection";
import { useInputHandlers } from "@/hooks/useInputHandlers";
import { useControls, ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { useKeyboardControls } from "@/hooks/useKeyboardControls";
import { useAppSelector } from "@/redux/hooks";
import { useAutoPan } from "@/hooks/useAutoPan";
import { FoundWordPopup } from "./FoundWordPopup";
import { calculateMapChunkBoundaries } from "@/utils/borderChunkUtils";

interface GridProps {
    chunks: Chunk[];
    onViewChange: (ref: ReactZoomPanPinchRef) => void;
    onWordFound?: (chunkId: string, word: string) => void;
    onWordFoundNotLoggedIn?: (word: string) => void;
    onSelectionStateChange?: (isSelecting: boolean) => void;
    showAnswers?: boolean;
    showGrid?: boolean;
    mapBoundaries?: ReturnType<typeof calculateMapChunkBoundaries> | null;
}

const Grid: React.FC<GridProps> = ({
    chunks,
    onViewChange,
    onWordFound,
    onWordFoundNotLoggedIn,
    onSelectionStateChange,
    showAnswers = false,
    showGrid = true,
    mapBoundaries,
}) => {
    const { wordSelectMode, nearbyWordsExpanded } = useAppSelector(
        (state) => state.main
    );

    // Footer height changes based on nearbyWords expansion
    const FOOTER_HEIGHT = nearbyWordsExpanded ? 200 : 75;

    // Ref for the grid container to add passive event listeners
    const gridContainerRef = useRef<HTMLDivElement>(null);

    // Popup state for found words
    const [hoveredWord, setHoveredWord] = useState<{
        word: string;
        user: {
            _id: string;
            email: string;
            username: string;
            avatar: string;
        };
        foundAt?: string | Date;
    } | null>(null);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [showPopup, setShowPopup] = useState(false);

    // Touch device detection
    const isTouchDevice = useRef(false);
    useEffect(() => {
        isTouchDevice.current =
            typeof window !== "undefined" &&
            ("ontouchstart" in window ||
                navigator.maxTouchPoints > 0 ||
                /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                    navigator.userAgent
                ));
    }, []);

    // Click outside handler for touch devices
    useEffect(() => {
        if (!isTouchDevice.current || !showPopup) return;

        const handleClickOutside = (e: Event) => {
            const target = e.target as HTMLElement;
            // Check if the click is outside the found word bar
            if (!target.closest(".found-word-bar")) {
                setShowPopup(false);
                setHoveredWord(null);
            }
        };

        // Use a slight delay to avoid immediately closing when opened
        const timeoutId = setTimeout(() => {
            document.addEventListener("click", handleClickOutside, true);
            document.addEventListener("touchend", handleClickOutside, true);
        }, 100);

        return () => {
            clearTimeout(timeoutId);
            document.removeEventListener("click", handleClickOutside, true);
            document.removeEventListener("touchend", handleClickOutside, true);
        };
    }, [showPopup]);

    const { instance, zoomIn, zoomOut, setTransform } = useControls();

    // Convert viewport coordinates to board coordinates considering transform
    const viewportToBoard = useCallback(
        (viewportX: number, viewportY: number) => {
            if (!instance?.transformState) {
                return { x: viewportX, y: viewportY };
            }
            const { positionX, positionY, scale } = instance.transformState;
            return {
                x: (viewportX - positionX) / scale,
                y: (viewportY - positionY) / scale,
            };
        },
        [instance]
    );

    const handlePopupMouseMove = useCallback(
        (mouseX: number, mouseY: number) => {
            const boardCoords = viewportToBoard(mouseX, mouseY);
            setMousePosition(boardCoords);
        },
        [viewportToBoard]
    );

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

    // Handlers for word hover
    const handleWordHover = useCallback(
        (
            word: string,
            user: {
                _id: string;
                email: string;
                username: string;
                avatar: string;
            },
            mouseX: number,
            mouseY: number,
            visible: boolean,
            foundAt?: string | Date
        ) => {
            // Don't show popup if word select mode is on or we're currently selecting
            if (wordSelectMode || isSelecting) {
                setShowPopup(false);
                setHoveredWord(null);
                return;
            }

            if (visible) {
                const boardCoords = viewportToBoard(mouseX, mouseY);
                setHoveredWord({ word, user, foundAt });
                setMousePosition(boardCoords);
                setShowPopup(true);
            } else {
                setShowPopup(false);
                setHoveredWord(null);
            }
        },
        [viewportToBoard, wordSelectMode, isSelecting]
    );

    // Hide popup when word select mode is on or when selecting
    useEffect(() => {
        if (wordSelectMode || isSelecting) {
            setShowPopup(false);
            setHoveredWord(null);
        }
    }, [wordSelectMode, isSelecting]);

    // Notify parent component of selection state changes
    useEffect(() => {
        if (onSelectionStateChange) {
            onSelectionStateChange(isSelecting);
        }
    }, [isSelecting, onSelectionStateChange]);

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
                    onWordHover={handleWordHover}
                    onMouseMove={handlePopupMouseMove}
                    mapBoundaries={mapBoundaries}
                />
            ))}

            {/* Popup for found word information */}
            {hoveredWord && (
                <FoundWordPopup
                    user={hoveredWord.user}
                    word={hoveredWord.word}
                    mouseX={mousePosition.x}
                    mouseY={mousePosition.y}
                    visible={showPopup}
                    foundAt={hoveredWord.foundAt}
                />
            )}
        </div>
    );
};

export default Grid;
