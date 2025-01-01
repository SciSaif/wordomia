export interface Cell {
    x: number; // x coordinate of the cell
    y: number; // y coordinate of the cell
    letter: string; // a single letter
    chunk_id: string;
}

export interface Chunk {
    id: string;
    x: number;
    y: number;
    cells: Cell[];
}
