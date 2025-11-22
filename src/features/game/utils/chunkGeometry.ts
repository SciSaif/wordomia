import { CELL_SIZE } from "../../../settings";

export const getWordHighlightStyle = (
    direction: string,
    startX: number,
    startY: number,
    wordLength: number
): React.CSSProperties => {
    // Calculate the center of the starting cell
    const startCellCenterX = startX * CELL_SIZE + CELL_SIZE / 2;
    const startCellCenterY = startY * CELL_SIZE + CELL_SIZE / 2;

    // Set position and transform properties based on direction
    let angle = 0;
    let barWidth = 0;
    let top = 0;
    let left = 0;
    let transformOrigin = "0 0";
    let transform = "";

    switch (direction) {
        case "across":
            angle = 0;
            barWidth = wordLength * CELL_SIZE - 5;
            top = startCellCenterY;
            left = startCellCenterX - CELL_SIZE / 2 + 2;
            transformOrigin = "0 50%";
            transform = `translate(0, -50%) rotate(${angle}deg)`;
            break;
        case "down":
            angle = 90;
            barWidth = wordLength * CELL_SIZE - 5;
            top = startCellCenterY - CELL_SIZE + 5;
            left = startCellCenterX;
            transformOrigin = "50% 50%";
            transform = `translate(-50%, ${
                (wordLength * CELL_SIZE) / 2
            }px ) rotate(${angle}deg)`;
            break;
        case "diag1": // SE (down-right)
            angle = 45;
            barWidth =
                wordLength * Math.sqrt(2) * CELL_SIZE - CELL_SIZE / 2 - 5;
            top = startCellCenterY - CELL_SIZE / 2;
            left = startCellCenterX;
            transformOrigin = "0 0";
            transform = `rotate(${angle}deg)`;
            break;
        case "diag2": // SW (down-left)
            angle = 135;
            barWidth =
                wordLength * Math.sqrt(2) * CELL_SIZE - CELL_SIZE / 2 - 5;
            top = startCellCenterY;
            left = startCellCenterX + CELL_SIZE / 2;
            transformOrigin = "0 0";
            transform = `rotate(${angle}deg)`;
            break;
        case "diag3": // NE (up-right)
            angle = -45;
            barWidth =
                wordLength * Math.sqrt(2) * CELL_SIZE - CELL_SIZE / 2 - 5;
            top = startCellCenterY;
            left = startCellCenterX - CELL_SIZE / 2;
            transformOrigin = "0 0";
            transform = `rotate(${angle}deg)`;
            break;
        case "diag4": // NW (up-left)
            angle = -135;
            barWidth =
                wordLength * Math.sqrt(2) * CELL_SIZE - CELL_SIZE / 2 - 5;
            top = startCellCenterY + CELL_SIZE / 2 - 1;
            left = startCellCenterX - 2 + 1;
            transformOrigin = "0 0";
            transform = `rotate(${angle}deg)`;
            break;
    }

    const style: React.CSSProperties = {
        top,
        left,
        width: barWidth,
        height: CELL_SIZE * 0.7,
        transform,
    };

    // Only set transformOrigin if it's not the default (for down case, don't set it)
    if (direction !== "down") {
        style.transformOrigin = transformOrigin;
    }

    return style;
};
