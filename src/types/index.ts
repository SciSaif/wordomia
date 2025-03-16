import { NearbyWord } from "@/redux/features/apis/mapApi";

export type Cell = {
    x: number; // x coordinate of the cell
    y: number; // y coordinate of the cell
    letter: string; // a single letter
    chunk_id: string;
};

export type Chunk = {
    _id: string;
    id: string;
    x: number;
    y: number;
    cells: Cell[];
    nearby_words: NearbyWord[];
};
export type Direction = "across" | "down" | "diag1" | "diag2"; // diag1: \ , diag2: /
