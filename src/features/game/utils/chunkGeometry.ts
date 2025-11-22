import { CELL_SIZE } from "../../../settings";

export const getWordHighlightStyle = (
    direction: string,
    startX: number,
    startY: number,
    wordLength: number
): React.CSSProperties => {
    const startCellCenterX = startX * CELL_SIZE + CELL_SIZE / 2;
    const startCellCenterY = startY * CELL_SIZE + CELL_SIZE / 2;
    const diagLength =
        wordLength * Math.sqrt(2) * CELL_SIZE - CELL_SIZE / 2 - 5;
    const orthLength = wordLength * CELL_SIZE - 5;

    let angle = 0;
    let width = orthLength;
    let top = 0;
    let left = 0;
    let transform = "";
    let transformOrigin = "0 0";

    switch (direction) {
        case "across":
            top = startCellCenterY;
            left = startCellCenterX - CELL_SIZE / 2 + 2;
            transformOrigin = "0 50%";
            transform = `translate(0, -50%) rotate(0deg)`;
            break;
        case "down":
            width = orthLength;
            top = startCellCenterY - CELL_SIZE + 5;
            left = startCellCenterX;
            transform = `translate(-50%, ${
                (wordLength * CELL_SIZE) / 2
            }px) rotate(90deg)`;
            break;
        case "diag1": // SE
            width = diagLength;
            top = startCellCenterY - CELL_SIZE / 2;
            left = startCellCenterX;
            transform = `rotate(45deg)`;
            break;
        case "diag2": // SW
            width = diagLength;
            top = startCellCenterY;
            left = startCellCenterX + CELL_SIZE / 2;
            transform = `rotate(135deg)`;
            break;
        case "diag3": // NE
            width = diagLength;
            top = startCellCenterY;
            left = startCellCenterX - CELL_SIZE / 2;
            transform = `rotate(-45deg)`;
            break;
        case "diag4": // NW
            width = diagLength;
            top = startCellCenterY + CELL_SIZE / 2 - 1;
            left = startCellCenterX - 2 + 1;
            transform = `rotate(-135deg)`;
            break;
    }

    return {
        top,
        left,
        width,
        height: CELL_SIZE * 0.7,
        transformOrigin,
        transform,
    };
};
