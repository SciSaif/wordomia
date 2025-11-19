// hooks/useInputHandlers2.ts
import {
    useMarkWordFound2Mutation,
    Chunk2,
    NearbyWord2,
} from "@/redux/features/apis/mapApi2";
import { useAppSelector } from "@/redux/hooks";
import { useRef, useCallback } from "react";

type StartSelectionFn = (clientX: number, clientY: number) => boolean;
type UpdateSelectionFn = (clientX: number, clientY: number) => boolean;
type EndSelectionFn = () => {
    matchedWord: { chunk: Chunk2; word: NearbyWord2; chunkId: string } | null;
    selectedLetters: string[];
};
type UpdateCursorPositionFn = (clientX: number, clientY: number) => void;
type StopAutoPanFn = () => void;

// Throttle time for touch move events (ms)
const TOUCH_MOVE_THROTTLE = 16; // ~60fps

export const useInputHandlers2 = (
    startSelection: StartSelectionFn,
    updateSelection: UpdateSelectionFn,
    endSelection: EndSelectionFn,
    chunks: Chunk2[],
    onWordFound?: (chunkId: string, word: string) => void,
    onWordFoundNotLoggedIn?: (word: string) => void,
    updateCursorPosition?: UpdateCursorPositionFn,
    stopAutoPan?: StopAutoPanFn
) => {
    const { wordSelectMode } = useAppSelector((state) => state.main);
    const { user } = useAppSelector((state) => state.user);
    const [markWordFound2] = useMarkWordFound2Mutation();

    // Refs for throttling touch move events
    const lastTouchMoveTime = useRef(0);
    const touchMoveRafId = useRef<number | null>(null);

    const handleMouseDown = useCallback(
        (event: React.MouseEvent): void => {
            if (event.button !== 0) return;
            event.preventDefault();
            startSelection(event.clientX, event.clientY);
        },
        [startSelection]
    );

    const handleMouseMove = useCallback(
        (event: React.MouseEvent): void => {
            event.preventDefault();
            const clientX = event.clientX;
            const clientY = event.clientY;

            updateSelection(clientX, clientY);

            // Update cursor position for auto-panning
            if (updateCursorPosition) {
                updateCursorPosition(clientX, clientY);
            }
        },
        [updateSelection, updateCursorPosition]
    );

    const handleMouseUp = useCallback((): void => {
        // Stop auto-panning when mouse is released
        if (stopAutoPan) {
            stopAutoPan();
        }

        const { matchedWord, selectedLetters } = endSelection();
        const word = selectedLetters.join("").toUpperCase();

        if (matchedWord && word.length > 0) {
            console.log("Matched word:", word);

            // Check if word is already found
            if (matchedWord.word.foundBy) {
                console.log("Word already found!");
                return;
            }

            // Check if user is logged in
            if (!user) {
                // User is not logged in, show popup
                if (onWordFoundNotLoggedIn) {
                    onWordFoundNotLoggedIn(word);
                }
                return;
            }

            // User is logged in, proceed with normal flow
            // Optimistically update local state first
            if (onWordFound) {
                onWordFound(matchedWord.chunk._id, word);
            }

            // Then update backend
            markWordFound2({
                chunk_id: matchedWord.chunk._id,
                word,
            }).catch((error) => {
                console.error("Failed to mark word as found:", error);
            });
        } else {
            console.log("Word not found or path doesn't match!");
        }
    }, [
        stopAutoPan,
        endSelection,
        chunks,
        user,
        onWordFoundNotLoggedIn,
        onWordFound,
        markWordFound2,
    ]);

    const handleTouchStart = useCallback(
        (event: React.TouchEvent): void => {
            if (!wordSelectMode) {
                console.log("Touch start ignored - word select mode is off");
                return;
            }
            const touch = event.touches[0];
            if (!touch) return;

            console.log("Touch start - word select mode is ON");

            // Cancel any pending touch move RAF
            if (touchMoveRafId.current) {
                cancelAnimationFrame(touchMoveRafId.current);
                touchMoveRafId.current = null;
            }

            startSelection(touch.clientX, touch.clientY);
        },
        [wordSelectMode, startSelection]
    );

    const handleTouchMove = useCallback(
        (event: React.TouchEvent): void => {
            if (!wordSelectMode) return;
            const touch = event.touches[0];
            if (!touch) return;

            const now = performance.now();
            const timeSinceLastMove = now - lastTouchMoveTime.current;

            // Throttle using requestAnimationFrame for smoother updates
            if (timeSinceLastMove >= TOUCH_MOVE_THROTTLE) {
                lastTouchMoveTime.current = now;

                // Cancel any pending RAF before scheduling a new one
                if (touchMoveRafId.current) {
                    cancelAnimationFrame(touchMoveRafId.current);
                }

                const clientX = touch.clientX;
                const clientY = touch.clientY;

                touchMoveRafId.current = requestAnimationFrame(() => {
                    updateSelection(clientX, clientY);
                    // Update cursor position for auto-panning
                    if (updateCursorPosition) {
                        updateCursorPosition(clientX, clientY);
                    }
                    touchMoveRafId.current = null;
                });
            }
        },
        [wordSelectMode, updateSelection, updateCursorPosition]
    );

    const handleTouchEnd = useCallback((): void => {
        if (!wordSelectMode) return;

        // Cancel any pending touch move RAF
        if (touchMoveRafId.current) {
            cancelAnimationFrame(touchMoveRafId.current);
            touchMoveRafId.current = null;
        }

        // Reset throttle timer
        lastTouchMoveTime.current = 0;

        handleMouseUp(); // Reuse the same logic (includes stopAutoPan)
    }, [wordSelectMode, handleMouseUp]);

    return {
        handleMouseDown,
        handleMouseMove,
        handleMouseUp,
        handleTouchStart,
        handleTouchMove,
        handleTouchEnd,
    };
};
