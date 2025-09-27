// components/ChunkRenderer.tsx
import React from "react";
import { CELL_SIZE, CHUNK_SIZE } from "../../../settings";
import { Chunk, Cell } from "../../../types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ChunkRendererProps {
    chunk: Chunk;
    selectedCells: { x: number; y: number; chunkId: string }[];
}

export const ChunkRenderer: React.FC<ChunkRendererProps> = ({
    chunk,
    selectedCells,
}) => {
    const chunkWidth = CELL_SIZE * CHUNK_SIZE;
    const chunkHeight = CELL_SIZE * CHUNK_SIZE;
    const chunkTop = chunk.y * CELL_SIZE;
    const chunkLeft = chunk.x * CELL_SIZE;

    // Calculate highlighted words
    // const renderFoundWords = () => {
    //     return chunk.nearby_words
    //         .filter((word) => word.foundBy)
    //         .map((word, index) => {
    //             const { direction, startX, startY, word: wordText } = word;

    //             // Define direction vectors
    //             const directionVector = {
    //                 across: { dx: 1, dy: 0 },
    //                 down: { dx: 0, dy: 1 },
    //                 diag1: { dx: 1, dy: 1 },
    //                 diag2: { dx: -1, dy: 1 },
    //             };

    //             const vector = directionVector[direction];
    //             const wordLength = wordText.length;
    //             console.log("wordLength", wordLength, wordText);

    //             // Calculate start position in pixels
    //             const startPosX = startX * CELL_SIZE + CELL_SIZE / 2;
    //             const startPosY = startY * CELL_SIZE + CELL_SIZE / 2;

    //             // Calculate the angle for the highlight bar
    //             let angle = 0;
    //             if (direction === "down") angle = 90;
    //             else if (direction === "diag1") angle = 45;
    //             else if (direction === "diag2") angle = 135;

    //             const CELL_DIAGONAL = Math.sqrt(2) * CELL_SIZE;

    //             // Calculate the bar width (length of the word)
    //             const barWidth =
    //                 wordLength *
    //                 (direction === "diag1" || direction === "diag2"
    //                     ? CELL_DIAGONAL
    //                     : CELL_SIZE);

    //             // Generate a consistent color based on the foundBy user ID
    //             const userId = word.foundBy?._id || "";
    //             const colorIndex =
    //                 userId
    //                     .split("")
    //                     .reduce((acc, char) => acc + char.charCodeAt(0), 0) %
    //                 10;
    //             const colors = [
    //                 "bg-red-400/60",
    //                 "bg-blue-400/60",
    //                 "bg-green-400/60",
    //                 "bg-yellow-400/60",
    //                 "bg-purple-400/60",
    //                 "bg-pink-400/60",
    //                 "bg-indigo-400/60",
    //                 "bg-teal-400/60",
    //                 "bg-orange-400/60",
    //                 "bg-emerald-400/60",
    //             ];
    //             const bgColor = colors[colorIndex];

    //             return (
    //                 <div
    //                     key={`found-word-${index}`}
    //                     className={`absolute z-10 rounded-full  ${bgColor}`}
    //                     style={{
    //                         top: startPosY,
    //                         left: startPosX - CELL_SIZE / 2,
    //                         width: barWidth,
    //                         height: CELL_SIZE * 0.75,
    //                         transformOrigin: "50% 0%",
    //                         transform: `rotate(${angle}deg) translate(0%, -50%)`,
    //                     }}
    //                     title={`Found by: ${
    //                         word.foundBy?.username || "Unknown user"
    //                     }`}
    //                 />
    //             );
    //         });
    // };

    const renderFoundWords = () => {
        return chunk.nearby_words
            .filter((word) => word.foundBy)
            .map((word, index) => {
                const { direction, startX, startY, word: wordText } = word;

                const wordLength = wordText.length;

                const colors = [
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
                ];

                // get the color based on the word
                const colorIndex =
                    wordText
                        .split("")
                        .reduce((acc, char) => acc + char.charCodeAt(0), 0) %
                    10;

                const bgColor = colors[colorIndex];

                // Calculate the center of the starting cell
                const startCellCenterX = startX * CELL_SIZE + CELL_SIZE / 2;
                const startCellCenterY = startY * CELL_SIZE + CELL_SIZE / 2;

                // Set position and transform properties based on direction
                let angle, barWidth, top, left, transformOrigin, transform;

                switch (direction) {
                    case "across":
                        angle = 0;
                        barWidth = wordLength * CELL_SIZE;
                        top = startCellCenterY;
                        left = startCellCenterX - CELL_SIZE / 2;
                        transformOrigin = "0 50%";
                        transform = `translate(0, -50%) rotate(${angle}deg)`;
                        break;
                    case "down":
                        angle = 90;
                        barWidth = wordLength * CELL_SIZE;
                        top = startCellCenterY - CELL_SIZE;
                        left = startCellCenterX;
                        // transformOrigin = "0 0";
                        transform = `translate(-50%, ${
                            (wordLength * CELL_SIZE) / 2
                        }px ) rotate(${angle}deg)`;
                        break;
                    case "diag1": // top-left to bottom-right
                        angle = 45;
                        barWidth =
                            wordLength * Math.sqrt(2) * CELL_SIZE -
                            CELL_SIZE / 2;
                        top = startCellCenterY - CELL_SIZE / 2;
                        left = startCellCenterX;
                        transformOrigin = "0 0";
                        transform = `rotate(${angle}deg)`;
                        break;
                    case "diag2": // top-right to bottom-left
                        angle = 135;
                        barWidth =
                            wordLength * Math.sqrt(2) * CELL_SIZE -
                            CELL_SIZE / 2;
                        top = startCellCenterY;
                        left = startCellCenterX + CELL_SIZE / 2;
                        transformOrigin = "0 0";
                        transform = `rotate(${angle}deg)`;
                        break;
                }

                return (
                    <div
                        key={`found-word-${index}`}
                        className={`absolute z-10 rounded-full ${bgColor} `}
                        style={{
                            top,
                            left,
                            width: barWidth,
                            height: CELL_SIZE * 0.75,
                            transformOrigin,
                            transform,
                        }}
                        title={`Found by: ${
                            word.foundBy?.username || "Unknown user"
                        }`}
                    >
                        <div className="">
                            <Avatar
                                className={`w-5 h-5 rotate-[-${angle}deg] `}
                            >
                                <AvatarImage
                                    src={word.foundBy?.avatar}
                                    alt="@shadcn"
                                />
                                <AvatarFallback>
                                    {word.foundBy?.username
                                        ?.slice(0, 2)
                                        .toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                );
            });
    };

    return (
        <div
            className="absolute border border-accent/75"
            style={{
                top: chunkTop,
                left: chunkLeft,
                width: chunkWidth,
                height: chunkHeight,
            }}
        >
            <div className="absolute left-0 z-10 text-[10px] py-0 bg-white/75 dark:bg-black/75 text-black/50 dark:text-white/50 -top-[1px]">
                {chunk.id}
            </div>

            {/* Render the found words highlights */}
            {renderFoundWords()}

            {chunk.cells.map((cell) => {
                const absoluteX = chunk.x + cell.x;
                const absoluteY = chunk.y + cell.y;
                const isSelected = selectedCells.some(
                    (selectedCell) =>
                        selectedCell.x === absoluteX &&
                        selectedCell.y === absoluteY
                );
                return (
                    <div
                        key={`${chunk.id}-${cell.x}-${cell.y}`}
                        className={`cell absolute flex items-center capitalize font-semibold justify-center border text-lg`}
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
                            className={`transition-all select-none ${
                                isSelected ? "scale-125 text-blue-800" : ""
                            }`}
                        >
                            {cell.letter}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
