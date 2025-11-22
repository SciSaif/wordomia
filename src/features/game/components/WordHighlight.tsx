import React, { useMemo } from "react";
import { WORD_COLORS_TAILWIND, ADMIN_WORD_COLORS_TAILWIND } from "../constants";
import { cn } from "@/lib/utils";
import { getWordHighlightStyle } from "../utils/chunkGeometry";

interface WordHighlightProps {
    word: any; // Type this strictly based on your Chunk types
    showAnswers: boolean;
    isNewlyFound: boolean;
    handlers: any; // Pass the interaction handlers from the hook
}

export const WordHighlight: React.FC<WordHighlightProps> = ({
    word,
    showAnswers,
    isNewlyFound,
    handlers,
}) => {
    const {
        word: wordText,
        direction,
        startX,
        startY,
        foundBy,
        foundAt,
    } = word;

    const style = useMemo(
        () => getWordHighlightStyle(direction, startX, startY, wordText.length),
        [direction, startX, startY, wordText.length]
    );

    const colorIndex =
        wordText
            .split("")
            .reduce(
                (acc: number, char: string) => acc + char.charCodeAt(0),
                0
            ) % 10;
    const bgColor =
        showAnswers && !foundBy
            ? ADMIN_WORD_COLORS_TAILWIND[colorIndex]
            : WORD_COLORS_TAILWIND[colorIndex];
    const shouldInteract = foundBy && !showAnswers;

    return (
        <div
            className={cn(
                "absolute z-10",
                shouldInteract && "cursor-pointer found-word-bar"
            )}
            style={style}
            onMouseEnter={
                shouldInteract
                    ? (e) =>
                          handlers.handleMouseEnter(
                              e,
                              wordText,
                              foundBy,
                              foundAt
                          )
                    : undefined
            }
            onMouseMove={shouldInteract ? handlers.handleMouseMove : undefined}
            onMouseLeave={
                shouldInteract ? handlers.handleMouseLeave : undefined
            }
            onClick={
                shouldInteract
                    ? (e) =>
                          handlers.handleTouchClick(
                              e,
                              wordText,
                              foundBy,
                              foundAt
                          )
                    : undefined
            }
        >
            <div
                className={cn(
                    "w-full h-full rounded-full",
                    bgColor,
                    isNewlyFound && "word-found-animation-bounce"
                )}
            />
        </div>
    );
};
