// hooks/useInputHandlers.ts
import { useMarkWordFoundMutation } from "@/redux/features/apis/mapApi";
import { useAppSelector } from "@/redux/hooks";
import { Chunk } from "@/types";

type StartSelectionFn = (clientX: number, clientY: number) => boolean;
type UpdateSelectionFn = (clientX: number, clientY: number) => boolean;
type ResetSelectionFn = () => void;
type GetSelectedLettersFn = () => string[];
type UpdateCursorPositionFn = (clientX: number, clientY: number) => void;
type StopAutoPanFn = () => void;

export const useInputHandlers = (
    startSelection: StartSelectionFn,
    updateSelection: UpdateSelectionFn,
    resetSelection: ResetSelectionFn,
    getSelectedLetters: GetSelectedLettersFn,
    chunks: Chunk[],
    onWordFound?: (chunkId: string, word: string) => void,
    onWordFoundNotLoggedIn?: (word: string) => void,
    updateCursorPosition?: UpdateCursorPositionFn,
    stopAutoPan?: StopAutoPanFn
) => {
    const { wordSelectMode } = useAppSelector((state) => state.main);
    const { user } = useAppSelector((state) => state.user);
    const [markWordFound] = useMarkWordFoundMutation();

    const handleMouseDown = (event: React.MouseEvent): void => {
        if (event.button !== 0) return;
        event.preventDefault();
        startSelection(event.clientX, event.clientY);
    };

    const handleMouseMove = (event: React.MouseEvent): void => {
        event.preventDefault();
        const clientX = event.clientX;
        const clientY = event.clientY;

        updateSelection(clientX, clientY);

        // Update cursor position for auto-panning
        if (updateCursorPosition) {
            updateCursorPosition(clientX, clientY);
        }
    };

    const handleMouseUp = (): void => {
        // Stop auto-panning when mouse is released
        if (stopAutoPan) {
            stopAutoPan();
        }

        const selectedLetters = getSelectedLetters();
        const word = selectedLetters.join("").toUpperCase();

        if (word.length > 0) {
            console.log("Selected word:", word);

            // Check if word is present in chunks.nearbyWords
            const chunk = chunks.find((chunk) =>
                chunk.nearby_words.some(
                    (wordObj) =>
                        wordObj.word.toLowerCase() === word.toLowerCase()
                )
            );

            if (chunk) {
                console.log("Word found in chunk:", chunk);

                // Find the specific word object
                const foundWordObj = chunk.nearby_words.find(
                    (wordObj) =>
                        wordObj.word.toLowerCase() === word.toLowerCase()
                );

                // Check if word is already found
                if (foundWordObj?.foundBy) {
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
                    onWordFound(chunk._id, word);
                }

                // Then update backend
                markWordFound({
                    chunk_id: chunk._id,
                    word,
                }).catch((error) => {
                    console.error("Failed to mark word as found:", error);
                    // Could revert the optimistic update here if needed
                });
            } else {
                console.log("Word not found!");
            }
        }

        resetSelection();
    };

    const handleTouchStart = (event: React.TouchEvent): void => {
        if (!wordSelectMode) return;
        const touch = event.touches[0];
        if (!touch) return;
        startSelection(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (event: React.TouchEvent): void => {
        if (!wordSelectMode) return;
        const touch = event.touches[0];
        if (!touch) return;
        updateSelection(touch.clientX, touch.clientY);
        // Update cursor position for auto-panning
        if (updateCursorPosition) {
            updateCursorPosition(touch.clientX, touch.clientY);
        }
    };

    const handleTouchEnd = (): void => {
        if (!wordSelectMode) return;
        handleMouseUp(); // Reuse the same logic (includes stopAutoPan)
    };

    return {
        handleMouseDown,
        handleMouseMove,
        handleMouseUp,
        handleTouchStart,
        handleTouchMove,
        handleTouchEnd,
    };
};
