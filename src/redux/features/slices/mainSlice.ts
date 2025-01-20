import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type Coordinates = { x: number; y: number };

// the position of the center of the viewport w.r.t the screen.
export type ViewPort = {
    x: number;
    y: number;
    scale: number;
};

interface initialStateProps {
    coordinates: Coordinates;
    wordSelectMode: boolean;
    viewport: ViewPort;
    themeColor: {
        hex: string;
        hsl: string;
    };
}

const initialState: initialStateProps = {
    coordinates: {
        x: 0,
        y: 0,
    },
    wordSelectMode: false,
    viewport: {
        x: 0,
        y: 0,
        scale: 2,
    },
    themeColor: {
        hex: "#FF0000",
        hsl: "hsl(0, 100%, 50%)",
    },
};

export const mainSlice = createSlice({
    name: "main",
    initialState,
    reducers: {
        updateCoordinates: (state, action: PayloadAction<Coordinates>) => {
            state.coordinates = action.payload;
        },
        updateWordSelectMode: (state, action: PayloadAction<boolean>) => {
            state.wordSelectMode = action.payload;
        },

        updateViewport: (state, action: PayloadAction<ViewPort>) => {
            state.viewport = action.payload;
        },
        updateThemeColor: (
            state,
            action: PayloadAction<{ hex: string; hsl: string }>
        ) => {
            state.themeColor = action.payload;
        },

        resetState: () => initialState,
    },
});

export const {
    updateCoordinates,
    resetState,
    updateWordSelectMode,
    updateViewport,
    updateThemeColor,
} = mainSlice.actions;
export default mainSlice.reducer;
