export type Cell = {
    x: number; // x coordinate of the cell
    y: number; // y coordinate of the cell
    letter: string; // a single letter
    chunk_id: string;
};

export type Chunk = {
    id: string;
    x: number;
    y: number;
    cells: Cell[];
};
export type Direction = "across" | "down" | "diag1" | "diag2"; // diag1: \ , diag2: /

export type PlacedWord = {
    word: string;
    startX: number;
    startY: number;
    direction: Direction;
    foundBy: string | undefined;
};
