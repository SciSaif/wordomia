// hooks/useInputHandlers.ts
import { useMarkWordFoundMutation } from "@/redux/features/apis/mapApi";
import { useAppSelector } from "@/redux/hooks";
import { Chunk } from "@/types";

type StartSelectionFn = (clientX: number, clientY: number) => boolean;
type UpdateSelectionFn = (clientX: number, clientY: number) => boolean;
type ResetSelectionFn = () => void;
type GetSelectedLettersFn = () => string[];

export const useInputHandlers = (
    startSelection: StartSelectionFn,
    updateSelection: UpdateSelectionFn,
    resetSelection: ResetSelectionFn,
    getSelectedLetters: GetSelectedLettersFn,
    chunks: Chunk[]
) => {
    const { wordSelectMode } = useAppSelector((state) => state.main);
    const [markWordFound] = useMarkWordFoundMutation();

    const handleMouseDown = (event: React.MouseEvent): void => {
        if (event.button !== 0) return;
        event.preventDefault();
        startSelection(event.clientX, event.clientY);
    };

    const handleMouseMove = (event: React.MouseEvent): void => {
        event.preventDefault();
        updateSelection(event.clientX, event.clientY);
    };

    const handleMouseUp = (): void => {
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
                markWordFound({
                    chunk_id: chunk._id,
                    word,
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
    };

    const handleTouchEnd = (): void => {
        if (!wordSelectMode) return;
        handleMouseUp(); // Reuse the same logic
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
