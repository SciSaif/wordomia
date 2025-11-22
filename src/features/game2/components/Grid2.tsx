import React, { useEffect, useRef, useState, useCallback } from "react";
import { CELL_SIZE } from "../../../settings";
import { ChunkRenderer2 } from "./ChunkRenderer2";
import { useWordSelection2 } from "@/hooks/useWordSelection2";
import { useInputHandlers2 } from "@/hooks/useInputHandlers2";
import { useControls, ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { useKeyboardControls } from "@/hooks/useKeyboardControls";
import { useAppSelector } from "@/redux/hooks";
import { useAutoPan } from "@/hooks/useAutoPan";
import { FoundWordPopup } from "../../game/components/FoundWordPopup";
import { calculateMapChunkBoundaries } from "@/utils/borderChunkUtils";
import { NearbyWord2, PathPoint, Chunk2 } from "@/redux/features/apis/mapApi2";
import { WORD_COLORS_RGBA, ADMIN_WORD_COLORS_RGBA } from "../../game/constants";
import { cn } from "@/lib/utils";

interface Grid2Props {
    chunks: Chunk2[];
    onViewChange: (ref: ReactZoomPanPinchRef) => void;
    onWordFound?: (chunkId: string, word: string) => void;
    onWordFoundNotLoggedIn?: (word: string) => void;
    onSelectionStateChange?: (isSelecting: boolean) => void;
    showAnswers?: boolean;
    showGrid?: boolean;
    mapBoundaries?: ReturnType<typeof calculateMapChunkBoundaries> | null;
}

const Grid2: React.FC<Grid2Props> = ({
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

    const FOOTER_HEIGHT = nearbyWordsExpanded ? 200 : 75;

    const gridContainerRef = useRef<HTMLDivElement>(null);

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

    useEffect(() => {
        if (!isTouchDevice.current || !showPopup) return;

        const handleClickOutside = (e: Event) => {
            const target = e.target as HTMLElement;
            if (!target.closest(".found-word-bar")) {
                setShowPopup(false);
                setHoveredWord(null);
            }
        };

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
        endSelection,
        getSelectionPath,
    } = useWordSelection2(chunks, () => {
        const positionX = instance?.transformState?.positionX || 0;
        const positionY = instance?.transformState?.positionY || 0;
        const scale = instance?.transformState?.scale || 1;

        return {
            x: positionX / scale,
            y: positionY / scale,
            scale,
        };
    });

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

    useEffect(() => {
        if (wordSelectMode || isSelecting) {
            setShowPopup(false);
            setHoveredWord(null);
        }
    }, [wordSelectMode, isSelecting]);

    useEffect(() => {
        if (onSelectionStateChange) {
            onSelectionStateChange(isSelecting);
        }
    }, [isSelecting, onSelectionStateChange]);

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
    } = useInputHandlers2(
        startSelection,
        updateSelection,
        endSelection,
        chunks,
        onWordFound,
        onWordFoundNotLoggedIn,
        updateCursorPosition,
        stopAutoPan
    );

    useKeyboardControls({
        setTransform,
        zoomIn,
        zoomOut,
        instance,
        onViewChange,
        disabled: wordSelectMode,
    });

    // Convert selected cells to SVG path
    const selectionPathToSVG = (cells: typeof selectedCells): string => {
        if (cells.length === 0) return "";

        const startX = cells[0].x * CELL_SIZE + CELL_SIZE / 2;
        const startY = cells[0].y * CELL_SIZE + CELL_SIZE / 2;

        let pathString = `M ${startX} ${startY}`;

        for (let i = 1; i < cells.length; i++) {
            const x = cells[i].x * CELL_SIZE + CELL_SIZE / 2;
            const y = cells[i].y * CELL_SIZE + CELL_SIZE / 2;
            pathString += ` L ${x} ${y}`;
        }

        return pathString;
    };

    const selectionPath = getSelectionPath();
    const svgPath = selectionPathToSVG(selectionPath);

    // Track newly found words for animation
    const [newlyFoundWords, setNewlyFoundWords] = useState<Set<string>>(
        new Set()
    );
    const animatedWordsRef = useRef<Set<string>>(new Set());
    const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
        null
    );
    const isInitialMountRef = useRef(true);
    const pathLengthsRef = useRef<Map<string, number>>(new Map());

    // Detect newly found words across all chunks
    useEffect(() => {
        const foundWordKeys = new Set<string>();

        chunks.forEach((chunk) => {
            chunk.nearby_words
                .filter(
                    (word): word is NearbyWord2 =>
                        word.path !== undefined && word.foundBy !== undefined
                )
                .forEach((word) => {
                    const wordKey = `${word.word}-${JSON.stringify(
                        word.path
                    )}-${chunk.id}`;
                    foundWordKeys.add(wordKey);
                });
        });

        if (isInitialMountRef.current) {
            foundWordKeys.forEach((wordKey) =>
                animatedWordsRef.current.add(wordKey)
            );
            isInitialMountRef.current = false;
            return;
        }

        const newWords = Array.from(foundWordKeys).filter(
            (wordKey) => !animatedWordsRef.current.has(wordKey)
        );

        if (newWords.length === 0) {
            return;
        }

        const newWordSet = new Set(newWords);
        setNewlyFoundWords(newWordSet);
        newWords.forEach((wordKey) => animatedWordsRef.current.add(wordKey));

        if (animationTimerRef.current) {
            clearTimeout(animationTimerRef.current);
        }

        animationTimerRef.current = setTimeout(() => {
            setNewlyFoundWords(new Set());
            animationTimerRef.current = null;
        }, 1200);
    }, [chunks]);

    useEffect(() => {
        return () => {
            if (animationTimerRef.current) {
                clearTimeout(animationTimerRef.current);
            }
        };
    }, []);

    // Convert path points to absolute SVG path string
    const pathToAbsoluteSVG = (
        path: PathPoint[],
        chunkX: number,
        chunkY: number
    ): string => {
        if (path.length === 0) return "";

        // Convert relative coordinates to absolute
        const startX = (chunkX + path[0].x) * CELL_SIZE + CELL_SIZE / 2;
        const startY = (chunkY + path[0].y) * CELL_SIZE + CELL_SIZE / 2;

        let pathString = `M ${startX} ${startY}`;

        for (let i = 1; i < path.length; i++) {
            const x = (chunkX + path[i].x) * CELL_SIZE + CELL_SIZE / 2;
            const y = (chunkY + path[i].y) * CELL_SIZE + CELL_SIZE / 2;
            pathString += ` L ${x} ${y}`;
        }

        return pathString;
    };

    // Collect all words from all chunks for rendering
    const allWordsToRender = chunks.flatMap((chunk) => {
        const wordsToShow = showAnswers
            ? chunk.nearby_words
            : chunk.nearby_words.filter((word) => word.foundBy);

        return wordsToShow
            .filter(
                (word): word is NearbyWord2 =>
                    word.path !== undefined && word.path.length > 0
            )
            .map((word) => {
                const svgPath = pathToAbsoluteSVG(word.path, chunk.x, chunk.y);
                return {
                    ...word,
                    chunk,
                    svgPath,
                    wordKey: `${word.word}-${JSON.stringify(word.path)}-${
                        chunk.id
                    }`,
                };
            });
    });

    // Helper function to create path ref callback
    const createPathRef = useCallback(
        (wordKey: string) => (pathElement: SVGPathElement | null) => {
            if (pathElement && !pathLengthsRef.current.has(wordKey)) {
                const length = pathElement.getTotalLength();
                pathLengthsRef.current.set(wordKey, length);
            }
        },
        []
    );

    // Handle word path mouse events
    const handlePathMouseEnter = useCallback(
        (
            e: React.MouseEvent<SVGPathElement>,
            wordText: string,
            user: {
                _id: string;
                email: string;
                username: string;
                avatar: string;
            },
            foundAt?: string | Date
        ) => {
            if (isTouchDevice.current) return;

            handleWordHover(
                wordText,
                user,
                e.clientX,
                e.clientY,
                true,
                foundAt
            );
        },
        [handleWordHover]
    );

    const handlePathMouseMove = useCallback(
        (e: React.MouseEvent<SVGPathElement>) => {
            if (isTouchDevice.current) return;
            handlePopupMouseMove(e.clientX, e.clientY);
        },
        [handlePopupMouseMove]
    );

    const handlePathMouseLeave = useCallback(() => {
        if (isTouchDevice.current) return;
        handleWordHover(
            "",
            { _id: "", email: "", username: "", avatar: "" },
            0,
            0,
            false
        );
    }, [handleWordHover]);

    const handlePathClick = useCallback(
        (
            e: React.MouseEvent<SVGPathElement> | React.TouchEvent<SVGPathElement>,
            wordText: string,
            user: {
                _id: string;
                email: string;
                username: string;
                avatar: string;
            },
            foundAt?: string | Date
        ) => {
            if (!isTouchDevice.current) return;
            e.stopPropagation();
            e.preventDefault();

            let x = 0,
                y = 0;
            if ("touches" in e && e.touches.length > 0) {
                x = e.touches[0].clientX;
                y = e.touches[0].clientY;
            } else if ("changedTouches" in e && e.changedTouches.length > 0) {
                x = e.changedTouches[0].clientX;
                y = e.changedTouches[0].clientY;
            } else if ("clientX" in e) {
                x = (e as React.MouseEvent<SVGPathElement>).clientX;
                y = (e as React.MouseEvent<SVGPathElement>).clientY;
            }

            handleWordHover(wordText, user, x, y, true, foundAt);
        },
        [handleWordHover]
    );

    useEffect(() => {
        const element = gridContainerRef.current;
        if (!element) return;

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
            {/* Word paths - rendered absolutely to span across chunks */}
            <svg
                className="absolute z-10"
                style={{
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    overflow: "visible",
                }}
            >
                {/* Selection path visualization */}
                {isSelecting && svgPath && (
                    <path
                        d={svgPath}
                        stroke="rgba(59, 130, 246, 0.5)"
                        strokeWidth={CELL_SIZE * 0.7}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        style={{ pointerEvents: "none" }}
                    />
                )}

                {/* Word paths */}
                {allWordsToRender
                    .filter(
                        (wordData) =>
                            wordData.svgPath && wordData.svgPath.length > 0
                    )
                    .map((wordData, index) => {
                        const {
                            word: wordText,
                            foundBy,
                            svgPath,
                            wordKey,
                            chunk,
                            foundAt,
                        } = wordData;

                        const colorIndex =
                            wordText
                                .split("")
                                .reduce(
                                    (acc, char) => acc + char.charCodeAt(0),
                                    0
                                ) % 10;

                        const strokeColor =
                            showAnswers && !foundBy
                                ? ADMIN_WORD_COLORS_RGBA[colorIndex]
                                : WORD_COLORS_RGBA[colorIndex];

                        const isNewlyFound =
                            foundBy && newlyFoundWords.has(wordKey);
                        const shouldShowPopup = foundBy && !showAnswers;
                        const pathLength = pathLengthsRef.current.get(wordKey);

                        return (
                            <path
                                ref={createPathRef(wordKey)}
                                key={`word-path-${index}-${wordKey}`}
                                d={svgPath}
                                stroke={strokeColor}
                                strokeWidth={CELL_SIZE * 0.7}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                fill="none"
                                className={cn(
                                    isNewlyFound ? "word-found-animation" : "",
                                    shouldShowPopup ? "found-word-bar" : ""
                                )}
                                style={
                                    {
                                        color: strokeColor,
                                        ...(isNewlyFound && pathLength
                                            ? {
                                                  strokeDasharray: pathLength,
                                                  "--path-length": `${pathLength}px`,
                                              }
                                            : {}),
                                        pointerEvents: shouldShowPopup
                                            ? "auto"
                                            : "none",
                                        cursor: shouldShowPopup
                                            ? "pointer"
                                            : "default",
                                    } as React.CSSProperties
                                }
                                onMouseEnter={
                                    shouldShowPopup && foundBy
                                        ? (e) =>
                                              handlePathMouseEnter(
                                                  e,
                                                  wordText,
                                                  foundBy,
                                                  foundAt
                                              )
                                        : undefined
                                }
                                onMouseMove={
                                    shouldShowPopup
                                        ? handlePathMouseMove
                                        : undefined
                                }
                                onMouseLeave={
                                    shouldShowPopup
                                        ? handlePathMouseLeave
                                        : undefined
                                }
                                onClick={
                                    shouldShowPopup && foundBy
                                        ? (e) =>
                                              handlePathClick(
                                                  e,
                                                  wordText,
                                                  foundBy,
                                                  foundAt
                                              )
                                        : undefined
                                }
                                onTouchEnd={
                                    shouldShowPopup && foundBy
                                        ? (e) => {
                                              e.stopPropagation();
                                              handlePathClick(
                                                  e,
                                                  wordText,
                                                  foundBy,
                                                  foundAt
                                              );
                                          }
                                        : undefined
                                }
                            />
                        );
                    })}
            </svg>

            {chunks.map((chunk) => (
                <ChunkRenderer2
                    key={chunk.id}
                    chunk={chunk}
                    selectedCells={selectedCells}
                    showAnswers={showAnswers}
                    showGrid={showGrid}
                    mapBoundaries={mapBoundaries}
                />
            ))}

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

export default Grid2;
