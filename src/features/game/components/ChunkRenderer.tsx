// components/ChunkRenderer.tsx
import React, { useEffect, useRef, useState, memo } from "react";
import { CELL_SIZE, CHUNK_SIZE } from "../../../settings";
import { Chunk, Cell } from "../../../types";
import { cn } from "@/lib/utils";
import { BorderChunkWarning } from "./BorderChunkWarning";
import { calculateMapChunkBoundaries } from "@/utils/borderChunkUtils";

// Color constants for found words (moved outside to avoid recreating on every render)
const WORD_COLORS = [
    "bg-red-400/60",
    "bg-blue-400/60",
    "bg-green-400/60",
    "bg-yellow-400/60",
    "bg-purple-400/60",
    "bg-pink-400/60",
    "bg-indigo-400/60",
    "bg-teal-400/60",
    "bg-orange-400/60",
    "bg-emerald-400/60",
] as const;

// Admin answer colors (more transparent for unfound words)
const ADMIN_WORD_COLORS = [
    "bg-red-300/30",
    "bg-blue-300/30",
    "bg-green-300/30",
    "bg-yellow-300/30",
    "bg-purple-300/30",
    "bg-pink-300/30",
    "bg-indigo-300/30",
    "bg-teal-300/30",
    "bg-orange-300/30",
    "bg-emerald-300/30",
] as const;

interface ChunkRendererProps {
    chunk: Chunk;
    selectedCells: { x: number; y: number; chunkId: string }[];
    showAnswers?: boolean;
    showGrid?: boolean;
    onWordHover?: (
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
    ) => void;
    onMouseMove?: (mouseX: number, mouseY: number) => void;
    mapBoundaries?: ReturnType<typeof calculateMapChunkBoundaries> | null;
}

// Custom comparison function for memo to optimize re-renders
const arePropsEqual = (
    prevProps: ChunkRendererProps,
    nextProps: ChunkRendererProps
): boolean => {
    // Check if chunk has changed (compare by id and nearby_words)
    if (prevProps.chunk.id !== nextProps.chunk.id) return false;
    if (prevProps.chunk.nearby_words !== nextProps.chunk.nearby_words)
        return false;

    // Check if isBorder flag changed
    if (prevProps.chunk.isBorder !== nextProps.chunk.isBorder) return false;

    // Check if mapBoundaries changed (needed for border chunk letter calculation)
    if (prevProps.mapBoundaries !== nextProps.mapBoundaries) return false;

    // Check if showAnswers or showGrid changed
    if (prevProps.showAnswers !== nextProps.showAnswers) return false;
    if (prevProps.showGrid !== nextProps.showGrid) return false;

    // Check if selectedCells affecting this chunk changed
    const prevSelected = prevProps.selectedCells.filter(
        (cell) => cell.chunkId === prevProps.chunk.id
    );
    const nextSelected = nextProps.selectedCells.filter(
        (cell) => cell.chunkId === nextProps.chunk.id
    );

    if (prevSelected.length !== nextSelected.length) return false;

    // Check if the actual selected cells are the same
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

const ChunkRendererComponent: React.FC<ChunkRendererProps> = ({
    chunk,
    selectedCells,
    showAnswers = false,
    showGrid = true,
    onWordHover,
    onMouseMove,
    mapBoundaries,
}) => {
    // Track newly found words for animation
    const [newlyFoundWords, setNewlyFoundWords] = useState<Set<string>>(
        new Set()
    );
    const previousFoundWordsRef = useRef<Set<string>>(new Set());
    const isInitialMount = useRef(true);
    const chunkWidth = CELL_SIZE * CHUNK_SIZE;
    const chunkHeight = CELL_SIZE * CHUNK_SIZE;
    const chunkTop = chunk.y * CELL_SIZE;
    const chunkLeft = chunk.x * CELL_SIZE;

    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Better touch device detection
    const isTouchDevice = useRef(false);
    useEffect(() => {
        const checkTouchDevice = () => {
            isTouchDevice.current =
                typeof window !== "undefined" &&
                ("ontouchstart" in window ||
                    navigator.maxTouchPoints > 0 ||
                    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                        navigator.userAgent
                    ));
        };
        checkTouchDevice();
    }, []);

    // Detect newly found words
    useEffect(() => {
        const currentFoundWords = new Set<string>(
            chunk.nearby_words
                .filter((word) => word.foundBy)
                .map(
                    (word) =>
                        `${word.word}-${word.startX}-${word.startY}-${word.direction}`
                )
        );

        // On initial mount, just set the reference without triggering animations
        if (isInitialMount.current) {
            previousFoundWordsRef.current = currentFoundWords;
            isInitialMount.current = false;
            return;
        }

        const newWords = new Set<string>();
        currentFoundWords.forEach((wordKey) => {
            if (!previousFoundWordsRef.current.has(wordKey)) {
                newWords.add(wordKey);
            }
        });

        if (newWords.size > 0) {
            setNewlyFoundWords(newWords);
            // Remove animation class after animation completes (1.4s = 0.6s bounce + 0.8s warp)
            const timer = setTimeout(() => {
                setNewlyFoundWords(new Set());
            }, 1400);

            previousFoundWordsRef.current = currentFoundWords;

            return () => clearTimeout(timer);
        } else {
            previousFoundWordsRef.current = currentFoundWords;
        }
    }, [chunk.nearby_words]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
            }
        };
    }, []);

    const handleWordMouseEnter = (
        e: React.MouseEvent,
        wordText: string,
        user: {
            _id: string;
            email: string;
            username: string;
            avatar: string;
        },
        foundAt?: string | Date
    ) => {
        if (isTouchDevice.current || !onWordHover) return;

        // Clear any existing timeout
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }

        // Set a delay before showing the popup
        hoverTimeoutRef.current = setTimeout(() => {
            onWordHover(wordText, user, e.clientX, e.clientY, true, foundAt);
        }, 300); // 300ms delay
    };

    const handleWordMouseMove = (e: React.MouseEvent) => {
        if (isTouchDevice.current || !onMouseMove) return;
        onMouseMove(e.clientX, e.clientY);
    };

    const handleWordMouseLeave = () => {
        if (isTouchDevice.current || !onWordHover) return;

        // Clear the timeout if mouse leaves before popup shows
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }

        onWordHover(
            "",
            { _id: "", email: "", username: "", avatar: "" },
            0,
            0,
            false
        );
    };

    const handleWordClick = (
        e: React.MouseEvent | React.TouchEvent,
        wordText: string,
        user: {
            _id: string;
            email: string;
            username: string;
            avatar: string;
        },
        foundAt?: string | Date
    ) => {
        // Only handle clicks on touch devices
        if (!isTouchDevice.current || !onWordHover) return;

        e.stopPropagation();

        // Get position from touch or mouse event
        let x: number, y: number;
        if ("touches" in e && e.touches.length > 0) {
            x = e.touches[0].clientX;
            y = e.touches[0].clientY;
        } else if ("clientX" in e) {
            x = e.clientX;
            y = e.clientY;
        } else {
            return;
        }

        onWordHover(wordText, user, x, y, true, foundAt);
    };

    const renderFoundWords = () => {
        // If showAnswers is true, show all words; otherwise show only found words
        const wordsToShow = showAnswers
            ? chunk.nearby_words
            : chunk.nearby_words.filter((word) => word.foundBy);

        return wordsToShow.map((word, index) => {
            const { direction, startX, startY, word: wordText } = word;

            const wordLength = wordText.length;

            // Get the color based on the word (using constants defined at file level)
            const colorIndex =
                wordText
                    .split("")
                    .reduce((acc, char) => acc + char.charCodeAt(0), 0) % 10;

            // Use different colors and opacity based on whether it's found or admin view
            const bgColor =
                showAnswers && !word.foundBy
                    ? ADMIN_WORD_COLORS[colorIndex]
                    : WORD_COLORS[colorIndex];

            // Calculate the center of the starting cell
            const startCellCenterX = startX * CELL_SIZE + CELL_SIZE / 2;
            const startCellCenterY = startY * CELL_SIZE + CELL_SIZE / 2;

            // Set position and transform properties based on direction
            let angle, barWidth, top, left, transformOrigin, transform;

            switch (direction) {
                case "across":
                    angle = 0;
                    barWidth = wordLength * CELL_SIZE - 5;
                    top = startCellCenterY;
                    left = startCellCenterX - CELL_SIZE / 2 + 2;
                    transformOrigin = "0 50%";
                    transform = `translate(0, -50%) rotate(${angle}deg)`;
                    break;
                case "down":
                    angle = 90;
                    barWidth = wordLength * CELL_SIZE - 5;
                    top = startCellCenterY - CELL_SIZE + 5;
                    left = startCellCenterX;
                    // transformOrigin = "0 0";
                    transform = `translate(-50%, ${
                        (wordLength * CELL_SIZE) / 2
                    }px ) rotate(${angle}deg)`;
                    break;
                case "diag1": // SE (down-right)
                    angle = 45;
                    barWidth =
                        wordLength * Math.sqrt(2) * CELL_SIZE -
                        CELL_SIZE / 2 -
                        5;
                    top = startCellCenterY - CELL_SIZE / 2;
                    left = startCellCenterX;
                    transformOrigin = "0 0";
                    transform = `rotate(${angle}deg)`;
                    break;
                case "diag2": // SW (down-left)
                    angle = 135;
                    barWidth =
                        wordLength * Math.sqrt(2) * CELL_SIZE -
                        CELL_SIZE / 2 -
                        5;
                    top = startCellCenterY;
                    left = startCellCenterX + CELL_SIZE / 2;
                    transformOrigin = "0 0";
                    transform = `rotate(${angle}deg)`;
                    break;
                case "diag3": // NE (up-right)
                    angle = -45;
                    barWidth =
                        wordLength * Math.sqrt(2) * CELL_SIZE -
                        CELL_SIZE / 2 -
                        5;
                    top = startCellCenterY;
                    left = startCellCenterX - CELL_SIZE / 2;
                    transformOrigin = "0 0";
                    transform = `rotate(${angle}deg)`;
                    break;
                case "diag4": // NW (up-left)
                    angle = -135;
                    barWidth =
                        wordLength * Math.sqrt(2) * CELL_SIZE -
                        CELL_SIZE / 2 -
                        5;
                    top = startCellCenterY + CELL_SIZE / 2 - 1;
                    left = startCellCenterX - 2 + 1;
                    transformOrigin = "0 0";
                    transform = `rotate(${angle}deg)`;
                    break;
            }

            // Check if this word is newly found
            const wordKey = `${wordText}-${startX}-${startY}-${direction}`;
            const isNewlyFound = word.foundBy && newlyFoundWords.has(wordKey);

            // Only show popup for actually found words (not admin preview words)
            const shouldShowPopup = word.foundBy && !showAnswers;

            return (
                <div
                    key={`found-word-${index}`}
                    className={`absolute z-10 ${
                        shouldShowPopup ? "cursor-pointer found-word-bar" : ""}`}
                    style={{
                        top,
                        left,
                        width: barWidth,
                        height: CELL_SIZE * 0.7,
                        transformOrigin,
                        transform,
                    }}
                    title={
                        showAnswers && !word.foundBy
                            ? `Answer: ${wordText} (Not found yet)`
                            : undefined
                    }
                    onMouseEnter={
                        shouldShowPopup && word.foundBy
                            ? (e) =>
                                  handleWordMouseEnter(
                                      e,
                                      wordText,
                                      word.foundBy!,
                                      word.foundAt
                                  )
                            : undefined
                    }
                    onMouseMove={
                        shouldShowPopup ? handleWordMouseMove : undefined
                    }
                    onMouseLeave={
                        shouldShowPopup ? handleWordMouseLeave : undefined
                    }
                    onClick={
                        shouldShowPopup && word.foundBy
                            ? (e) =>
                                  handleWordClick(
                                      e,
                                      wordText,
                                      word.foundBy!,
                                      word.foundAt
                                  )
                            : undefined
                    }
                >
                    <div
                        className={`w-full h-full rounded-full ${bgColor} ${
                            isNewlyFound ? "word-found-animation" : ""}`}
                        style={{
                            transformOrigin: "center center",
                        }}
                    />
                </div>
            );
        });
    };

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

            {/* Border warning text for border chunks */}
            {chunk.isBorder && mapBoundaries && (
                <BorderChunkWarning
                    chunkWidth={chunkWidth}
                    chunkX={chunk.x}
                    chunkY={chunk.y}
                    boundaries={mapBoundaries}
                />
            )}

            {/* Render the found words highlights */}
            {renderFoundWords()}

            {chunk.cells.map((cell) => {
                const absoluteX = chunk.x + cell.x;
                const absoluteY = chunk.y + cell.y;
                const selectedIndex = selectedCells.findIndex(
                    (selectedCell) =>
                        selectedCell.x === absoluteX &&
                        selectedCell.y === absoluteY
                );
                const isSelected = selectedIndex !== -1;

                // Vibrant colors for each letter
                const letterColors = [
                    "#FF6B6B", // Vibrant red
                    "#4ECDC4", // Turquoise
                    "#45B7D1", // Sky blue
                    "#FFA07A", // Light salmon
                    "#98D8C8", // Mint
                    "#F7DC6F", // Yellow
                    "#BB8FCE", // Purple
                    "#F8B739", // Orange
                    "#52C1E8", // Cyan
                    "#FF8B94", // Pink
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
                                // animationDelay: isSelected
                                //     ? `${selectedIndex * 0.1}s`
                                //     : "",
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

// Export memoized version for better performance
export const ChunkRenderer = memo(ChunkRendererComponent, arePropsEqual);
