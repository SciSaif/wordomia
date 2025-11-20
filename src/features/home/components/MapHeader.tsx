import { useMemo } from "react";
import { CELL_SIZE } from "../../../settings";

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

// Place WORDOMIA in the grid (horizontally - across)
const placeWord = (
    grid: string[][],
    word: string,
    startX: number,
    startY: number
): void => {
    for (let i = 0; i < word.length; i++) {
        if (startY < grid.length && startX + i < grid[startY].length) {
            grid[startY][startX + i] = word[i].toUpperCase();
        }
    }
};

interface MapHeaderProps {}

const MapHeader: React.FC<MapHeaderProps> = () => {
    // Calculate grid dimensions based on viewport - ensure full width coverage
    const gridWidth = useMemo(() => {
        // Add extra cells to ensure coverage on all screen sizes
        return Math.ceil(window.innerWidth / CELL_SIZE) + 10;
    }, []);

    const gridHeight = useMemo(() => {
        // Header should be about 30-40% of viewport height
        return Math.ceil((window.innerHeight * 0.35) / CELL_SIZE);
    }, []);

    // Generate grid with WORDOMIA placed
    const grid = useMemo(() => {
        const g = generateGrid(gridWidth, gridHeight);
        // Place WORDOMIA in the center-top area (centered horizontally)
        const word = "WORDOMIA";
        // Center the word properly - ensure word center aligns with grid center
        // Word center should be at gridWidth/2, so startX = gridWidth/2 - word.length/2
        const startX = Math.floor((gridWidth - word.length) / 2);
        const startY = Math.floor(gridHeight * 0.2); // Place in upper portion
        placeWord(g, word, startX, startY);
        return { grid: g, wordStartX: startX, wordStartY: startY };
    }, [gridWidth, gridHeight]);

    // Calculate selected cells for WORDOMIA
    const selectedCells = useMemo(() => {
        const cells: Array<{ x: number; y: number }> = [];
        const word = "WORDOMIA";
        for (let i = 0; i < word.length; i++) {
            cells.push({
                x: grid.wordStartX + i,
                y: grid.wordStartY,
            });
        }
        return cells;
    }, [grid]);

    // Letter colors for selection
    const letterColors = [
        "#FF6B6B", // Vibrant red
        "#4ECDC4", // Turquoise
        "#45B7D1", // Sky blue
        "#FFA07A", // Light salmon
        "#98D8C8", // Mint
        "#F7DC6F", // Yellow
        "#BB8FCE", // Purple
        "#F8B739", // Orange
    ];

    return (
        <div className="absolute top-0 left-0 right-0 z-10 pointer-events-none overflow-hidden">
            {/* Map Grid Container - full width with smooth fade mask */}
            <div
                className="relative w-full"
                style={{
                    height: `${gridHeight * CELL_SIZE}px`,
                    maskImage: "linear-gradient(to bottom, black 0%, black 60%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 60%, transparent 100%)",
                }}
            >
                {/* Grid Cells - positioned absolutely to cover full width */}
                {grid.grid.map((row, y) =>
                    row.map((letter, x) => {
                        const isSelected = selectedCells.some(
                            (cell) => cell.x === x && cell.y === y
                        );
                        const selectedIndex = selectedCells.findIndex(
                            (cell) => cell.x === x && cell.y === y
                        );

                        // Calculate position relative to viewport center for proper centering
                        const viewportCenterX = window.innerWidth / 2;
                        const gridCenterX = (gridWidth * CELL_SIZE) / 2;
                        const cellX = viewportCenterX - gridCenterX + x * CELL_SIZE;

                        // Random animation delay for twinkle
                        const animationDelay = `${Math.random() * 5}s`;

                        return (
                            <div
                                key={`${x}-${y}`}
                                className="absolute flex items-center justify-center text-xl font-game font-medium capitalize"
                                style={{
                                    left: `${cellX}px`,
                                    top: y * CELL_SIZE,
                                    width: CELL_SIZE,
                                    height: CELL_SIZE,
                                }}
                            >
                                <div
                                    className={`select-none font-game letter-cell ${
                                        isSelected
                                            ? "z-50 font-bold letter-pop warp-effect"
                                            : "text-slate-600/30 dark:text-slate-100/30"
                                    }`}
                                    data-letter={letter.toUpperCase()}
                                    style={{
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
                                              }, 0 0 20px ${
                                                  letterColors[
                                                      selectedIndex %
                                                          letterColors.length
                                                  ]
                                              }`
                                            : undefined,
                                        animation: !isSelected
                                            ? `twinkle 3s infinite ${animationDelay}`
                                            : undefined,
                                    }}
                                />
                            </div>
                        );
                    })
                )}

                {/* Selection Bar for WORDOMIA (horizontal - across) - centered */}
                <div
                    className="absolute z-10 rounded-full bg-blue-500/30"
                    style={{
                        top: grid.wordStartY * CELL_SIZE + CELL_SIZE / 2 - (CELL_SIZE * 0.7) / 2,
                        left: `calc(50% - ${("WORDOMIA".length * CELL_SIZE) / 2}px)`,
                        width: "WORDOMIA".length * CELL_SIZE - 5,
                        height: CELL_SIZE * 0.7,
                    }}
                />
            </div>

        </div>
    );
};

export default MapHeader;

