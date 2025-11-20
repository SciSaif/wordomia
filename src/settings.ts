export const CHUNK_SIZE = 20;
export const CELL_SIZE = 40;
export const HANDLE_CURSOR_OFFSET = 20;

// Minimum number of visible letters required to show nearby words
// If fewer letters are visible, shows "Zoom out to see nearby words" instead
export const MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS = 100;

// Margins for nearby words visibility check (in grid cells)
// Words too close to viewport edges won't be shown in nearby words
export const NEARBY_WORDS_MARGIN = {
    LEFT: 1,
    RIGHT: 1,
    TOP: 1,
    BOTTOM: 2,
} as const;
