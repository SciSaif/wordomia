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
    isBorder?: boolean; // True for border chunks (edge of map warning)
};
export type Direction =
    | "across"
    | "down"
    | "diag1"
    | "diag2"
    | "diag3"
    | "diag4"; // diag1: SE, diag2: SW, diag3: NE, diag4: NW

export type BackgroundImage = {
    url: string;
    x: number; // X position in cell coordinates
    y: number; // Y position in cell coordinates
    maxWidth?: number; // Maximum width in pixels (default: 800)
    maxHeight?: number; // Maximum height in pixels (default: 600)
    opacity?: number; // Base opacity (default: 0.15)
};
