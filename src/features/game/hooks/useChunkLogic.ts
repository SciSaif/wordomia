// hooks/useChunkLogic.ts
import { useState, useEffect, useRef, useCallback } from "react";
import { Chunk } from "../../../types";

// Detect Touch Devices once
const isTouchDevice =
    typeof window !== "undefined" &&
    ("ontouchstart" in window || navigator.maxTouchPoints > 0);

export const useNewWordAnimation = (nearbyWords: Chunk["nearby_words"]) => {
    const [newlyFoundWords, setNewlyFoundWords] = useState<Set<string>>(
        new Set()
    );
    const previousFoundWordsRef = useRef<Set<string>>(new Set());
    const isInitialMount = useRef(true);

    useEffect(() => {
        const currentFound = new Set<string>(
            nearbyWords
                .filter((w) => w.foundBy)
                .map((w) => `${w.word}-${w.startX}-${w.startY}-${w.direction}`)
        );

        if (isInitialMount.current) {
            previousFoundWordsRef.current = currentFound;
            isInitialMount.current = false;
            return;
        }

        // diff check
        const hasNew = [...currentFound].some(
            (k) => !previousFoundWordsRef.current.has(k)
        );

        if (hasNew) {
            const newWords = new Set(
                [...currentFound].filter(
                    (x) => !previousFoundWordsRef.current.has(x)
                )
            );
            setNewlyFoundWords(newWords);
            setTimeout(() => setNewlyFoundWords(new Set()), 600);
        }

        previousFoundWordsRef.current = currentFound;
    }, [nearbyWords]);

    return newlyFoundWords;
};

export const useWordInteractions = (onWordHover: any, onMouseMove: any) => {
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(
        () => () => {
            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        },
        []
    );

    const handleMouseEnter = useCallback(
        (e: React.MouseEvent, wordText: string, user: any, foundAt: any) => {
            if (isTouchDevice || !onWordHover) return;
            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
            hoverTimeoutRef.current = setTimeout(() => {
                onWordHover(
                    wordText,
                    user,
                    e.clientX,
                    e.clientY,
                    true,
                    foundAt
                );
            }, 300);
        },
        [onWordHover]
    );

    const handleMouseMove = useCallback(
        (e: React.MouseEvent) => {
            if (isTouchDevice || !onMouseMove) return;
            onMouseMove(e.clientX, e.clientY);
        },
        [onMouseMove]
    );

    const handleMouseLeave = useCallback(() => {
        if (isTouchDevice || !onWordHover) return;
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        onWordHover(
            "",
            { _id: "", email: "", username: "", avatar: "" },
            0,
            0,
            false
        );
    }, [onWordHover]);

    const handleTouchClick = useCallback(
        (
            e: React.MouseEvent | React.TouchEvent,
            wordText: string,
            user: any,
            foundAt: any
        ) => {
            if (!isTouchDevice || !onWordHover) return;
            e.stopPropagation();

            let x = 0,
                y = 0;
            if ("touches" in e && e.touches.length > 0) {
                x = e.touches[0].clientX;
                y = e.touches[0].clientY;
            } else if ("clientX" in e) {
                // Cast to mouse event for types
                x = (e as React.MouseEvent).clientX;
                y = (e as React.MouseEvent).clientY;
            }

            onWordHover(wordText, user, x, y, true, foundAt);
        },
        [onWordHover]
    );

    return {
        handleMouseEnter,
        handleMouseMove,
        handleMouseLeave,
        handleTouchClick,
    };
};
