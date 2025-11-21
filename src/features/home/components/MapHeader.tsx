import React, { useMemo } from "react";
import { CELL_SIZE } from "../../../settings";

// Custom animation for the balanced floating effect
const floatStyle = `
@keyframes balanced-float {
    0% { transform: translateY(-4px); }
    50% { transform: translateY(4px); }
    100% { transform: translateY(-4px); }
}
`;
// Generate random letter
const getRandomLetter = (): string => {
    const letters = "qwertzuiopasdfghjklyxcvbnm";
    return letters.charAt(Math.floor(Math.random() * letters.length));
};

// Generate a grid of random letters
const generateGrid = (width: number, height: number): string[][] => {
    const grid: string[][] = [];
    for (let y = 0; y < height; y++) {
        const row: string[] = [];
        for (let x = 0; x < width; x++) {
            row.push(getRandomLetter());
        }
        grid.push(row);
    }
    return grid;
};

interface MapHeaderProps {
    gameMode: "classic" | "curved";
}

const MapHeader: React.FC<MapHeaderProps> = ({ gameMode }) => {
    // 1. Calculate Grid Dimensions
    const gridWidth = useMemo(
        () => Math.ceil(window.innerWidth / CELL_SIZE) + 12,
        []
    );
    const gridHeight = useMemo(
        () => Math.ceil((window.innerHeight * 0.35) / CELL_SIZE),
        []
    );

    // 2. Define Word Shapes & Centering Logic
    const { wordLayout, centeringCorrection } = useMemo(() => {
        const word = "WORDOMIA";
        const startY = Math.floor(gridHeight * 0.2);

        let shapeCenterOffset = 0;
        let offsets: { x: number; y: number }[] = [];

        if (gameMode === "classic") {
            // Linear: 8 cells wide. Center is 3.5.
            shapeCenterOffset = 3.5;
            offsets = word.split("").map((_, i) => ({ x: i, y: 0 }));
        } else {
            // Curved Snake: Width is 5 columns (0-4). Center is 2.
            shapeCenterOffset = 2;
            offsets = [
                { x: 0, y: 0 }, // W
                { x: 1, y: 0 }, // O
                { x: 1, y: 1 }, // R (Down)
                { x: 2, y: 1 }, // D (Right)
                { x: 2, y: 0 }, // O (Up)
                { x: 3, y: 0 }, // M (Right)
                { x: 3, y: 1 }, // I (Down)
                { x: 4, y: 1 }, // A (Right)
            ];
        }

        // VISUAL ADJUSTMENT: Shift slightly more left as requested
        // 0.5 represents half a cell width to the left
        const LEFT_OFFSET_NUDGE = 0.5;

        // MATH: idealStartX + shapeCenterOffset = gridWidth / 2
        // We subtract the nudge to pull it left.
        const idealStartX =
            gridWidth / 2 - shapeCenterOffset - LEFT_OFFSET_NUDGE;

        const actualStartX = Math.floor(idealStartX);
        const correctionPixels = (idealStartX - actualStartX) * CELL_SIZE;

        const coordinates = word.split("").map((char, i) => ({
            x: actualStartX + offsets[i].x,
            y: startY + offsets[i].y,
            letter: char,
        }));

        return {
            wordLayout: coordinates,
            centeringCorrection: correctionPixels,
        };
    }, [gridWidth, gridHeight, gameMode]);

    // 3. Generate Background Grid
    const grid = useMemo(() => {
        const g = generateGrid(gridWidth, gridHeight);
        wordLayout.forEach(({ x, y, letter }) => {
            if (y < g.length && x < g[y].length) {
                g[y][x] = letter.toUpperCase();
            }
        });
        return g;
    }, [gridWidth, gridHeight, wordLayout]);

    // 4. Viewport Positioning Helper
    const viewportCenterX = window.innerWidth / 2;
    const gridCenterX = (gridWidth * CELL_SIZE) / 2;

    const getCellActualX = (x: number) => {
        const standardPos = viewportCenterX - gridCenterX + x * CELL_SIZE;
        return standardPos + centeringCorrection;
    };

    // 5. SVG Path for Curved Mode
    const selectionPath = useMemo(() => {
        if (gameMode !== "curved" || wordLayout.length === 0) return "";

        const startX = getCellActualX(wordLayout[0].x) + CELL_SIZE / 2;
        const startY = wordLayout[0].y * CELL_SIZE + CELL_SIZE / 2;
        let path = `M ${startX} ${startY}`;

        for (let i = 1; i < wordLayout.length; i++) {
            const cx = getCellActualX(wordLayout[i].x) + CELL_SIZE / 2;
            const cy = wordLayout[i].y * CELL_SIZE + CELL_SIZE / 2;
            path += ` L ${cx} ${cy}`;
        }
        return path;
    }, [wordLayout, centeringCorrection, gameMode]);

    const letterColors = [
        "#FF6B6B",
        "#4ECDC4",
        "#45B7D1",
        "#FFA07A",
        "#98D8C8",
        "#F7DC6F",
        "#BB8FCE",
        "#F8B739",
    ];

    return (
        <div className="overflow-hidden absolute top-0 right-0 left-0 z-10 pointer-events-none">
            <style>{floatStyle}</style>

            <div
                className="relative w-full transition-all duration-500"
                style={{
                    height: `${gridHeight * CELL_SIZE}px`,
                    maskImage:
                        "linear-gradient(to bottom, black 0%, black 60%, transparent 100%)",
                    WebkitMaskImage:
                        "linear-gradient(to bottom, black 0%, black 60%, transparent 100%)",
                }}
            >
                {/* HIGHLIGHTERS */}
                {gameMode === "classic" && (
                    <div
                        className="absolute z-10 rounded-full transition-all duration-500 ease-in-out bg-blue-500/30"
                        style={{
                            // Centered vertically relative to the cell
                            top:
                                wordLayout[0].y * CELL_SIZE +
                                (CELL_SIZE - CELL_SIZE * 0.7) / 2,
                            left: getCellActualX(wordLayout[0].x) - 2,
                            width: "WORDOMIA".length * CELL_SIZE + 4,
                            height: CELL_SIZE * 0.7,
                        }}
                    />
                )}

                {gameMode === "curved" && (
                    <svg
                        className="absolute inset-0 z-10 w-full h-full pointer-events-none"
                        style={{ overflow: "visible" }}
                    >
                        <path
                            d={selectionPath}
                            fill="none"
                            stroke="rgba(59, 130, 246, 0.3)"
                            strokeWidth={CELL_SIZE * 0.7}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="transition-all duration-500"
                        />
                    </svg>
                )}

                {/* GRID CELLS */}
                {grid.map((row, y) =>
                    row.map((letter, x) => {
                        const selectedIndex = wordLayout.findIndex(
                            (cell) => cell.x === x && cell.y === y
                        );
                        const isSelected = selectedIndex !== -1;
                        const cellX = getCellActualX(x);

                        return (
                            <div
                                key={`${x}-${y}-${gameMode}`}
                                className="flex absolute justify-center items-center text-xl font-medium capitalize transition-all duration-500 font-game"
                                style={{
                                    left: `${cellX}px`,
                                    top: y * CELL_SIZE,
                                    width: CELL_SIZE,
                                    height: CELL_SIZE,
                                }}
                            >
                                <div
                                    className={`select-none font-game letter-cell transition-all duration-300 flex items-center justify-center ${
                                        isSelected
                                            ? "z-50 font-bold scale-110 letter-pop warp-effect"
                                            : "text-slate-600/30 dark:text-slate-100/30"
                                    }`}
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        color: isSelected
                                            ? letterColors[
                                                  selectedIndex %
                                                      letterColors.length
                                              ]
                                            : undefined,
                                        textShadow: isSelected
                                            ? `0 0 10px ${
                                                  letterColors[
                                                      selectedIndex %
                                                          letterColors.length
                                                  ]
                                              }`
                                            : undefined,
                                        // Apply the balanced-float animation only to selected letters
                                        animation: !isSelected
                                            ? `twinkle 3s infinite ${
                                                  Math.random() * 5
                                              }s`
                                            : `balanced-float 3s ease-in-out infinite ${
                                                  selectedIndex * 0.1
                                              }s`,
                                    }}
                                >
                                    {letter}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default MapHeader;
