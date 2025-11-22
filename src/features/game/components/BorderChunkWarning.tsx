import React from "react";
import { CHUNK_SIZE } from "../../../settings";

interface BorderChunkWarningProps {
    chunkWidth: number;
    chunkX: number;
    chunkY: number;
    boundaries: {
        borderChunkXMin: number;
        borderChunkXMax: number;
        borderChunkYMin: number;
        borderChunkYMax: number;
    };
}

/**
 * The word to spell out in border chunks
 */
const BORDER_WORD = "WORDOMIA";

/**
 * Determines which letter from "WORDOMIA" to display for a border chunk
 * based on its position and which edge it's on.
 */
function getBorderChunkLetter(
    chunkX: number,
    chunkY: number,
    boundaries: BorderChunkWarningProps["boundaries"]
): string {
    const {
        borderChunkXMin,
        borderChunkXMax,
        borderChunkYMin,
        borderChunkYMax,
    } = boundaries;

    // Convert chunk coordinates to chunk indices
    const chunkXIndex = chunkX / CHUNK_SIZE;
    const chunkYIndex = chunkY / CHUNK_SIZE;

    // Determine which edge this chunk is on
    const isTop = chunkYIndex === borderChunkYMin;
    const isBottom = chunkYIndex === borderChunkYMax;
    const isLeft = chunkXIndex === borderChunkXMin;
    const isRight = chunkXIndex === borderChunkXMax;

    let index: number;

    if (isTop || isBottom) {
        // Horizontal borders (top/bottom) - use X coordinate
        // Start from the leftmost border chunk
        const startX = borderChunkXMin * CHUNK_SIZE;
        const offset = chunkX - startX;
        index = Math.floor(offset / CHUNK_SIZE);
    } else if (isLeft || isRight) {
        // Vertical borders (left/right) - use Y coordinate
        // Start from the topmost border chunk
        const startY = borderChunkYMin * CHUNK_SIZE;
        const offset = chunkY - startY;
        index = Math.floor(offset / CHUNK_SIZE);
    } else {
        // Corner chunk - default to using X coordinate
        const startX = borderChunkXMin * CHUNK_SIZE;
        const offset = chunkX - startX;
        index = Math.floor(offset / CHUNK_SIZE);
    }

    // Handle negative indices by making them positive and cycle through the word
    index =
        ((index % BORDER_WORD.length) + BORDER_WORD.length) %
        BORDER_WORD.length;

    return BORDER_WORD[index];
}

/**
 * Component that renders a glass effect border warning with a letter
 * spelling out "WORDOMIA" for border chunks around the map boundaries.
 */
export const BorderChunkWarning: React.FC<BorderChunkWarningProps> = ({
    chunkWidth,
    chunkX,
    chunkY,
    boundaries,
}) => {
    // Determine which letter to display
    const letter = getBorderChunkLetter(chunkX, chunkY, boundaries);

    return (
        <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            style={{
                // Glass effect with backdrop blur
                backgroundColor: "rgba(220, 38, 38, 0.15)", // Red tint with transparency
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
                // Subtle border for glass effect
                border: "1px solid rgba(255, 255, 255, 0.1)",
                // Box shadow for depth
                boxShadow:
                    "inset 0 0 20px rgba(220, 38, 38, 0.3), 0 0 40px rgba(220, 38, 38, 0.2)",
            }}
        >
            {/* Large letter in the center */}
            <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                    // Soft, large lettering
                    fontSize: `${chunkWidth * 0.6}px`, // 60% of chunk width
                    fontWeight: 300, // Light weight for soft appearance
                    color: "rgba(255, 255, 255, 0.4)", // Soft white with transparency
                    textShadow: `
                        0 0 20px rgba(220, 38, 38, 0.5),
                        0 0 40px rgba(220, 38, 38, 0.3),
                        0 0 60px rgba(220, 38, 38, 0.2)
                    `,
                    letterSpacing: "-0.05em",
                    fontFamily: "system-ui, -apple-system, sans-serif",
                    userSelect: "none",
                }}
            >
                {letter}
            </div>
        </div>
    );
};
