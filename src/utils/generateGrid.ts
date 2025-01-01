// src/utils/generateGrid.ts
export function generateGrid(size: number): string[][] {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const grid: string[][] = [];

    for (let y = 0; y < size; y++) {
        const row: string[] = [];
        for (let x = 0; x < size; x++) {
            const randomLetter = letters.charAt(
                Math.floor(Math.random() * letters.length)
            );
            row.push(randomLetter);
        }
        grid.push(row);
    }

    return grid;
}
