import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type Coordinates = { x: number; y: number };

interface initialStateProps {
    coordinates: Coordinates;
    wordSelectMode: boolean;
}

const initialState: initialStateProps = {
    coordinates: {
        x: 0,
        y: 0,
    },
    wordSelectMode: false,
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
        resetState: () => initialState,
    },
});

export const { updateCoordinates, resetState, updateWordSelectMode } =
    mainSlice.actions;
export default mainSlice.reducer;
