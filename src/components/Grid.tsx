import React, { useState } from "react";

interface GridProps {
    gridData: string[][];
}

const Grid: React.FC<GridProps> = ({ gridData }) => {
    const [highlightedCells, setHighlightedCells] = useState<Set<string>>(new Set());

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
    };

    const handleDoubleClick = (rowIndex: number, colIndex: number) => {
        setHighlightedCells(prev => {
            const newHighlightedCells = new Set(prev);
            const cellKey = `${rowIndex}-${colIndex}`;

            if (newHighlightedCells.has(cellKey)) {
                newHighlightedCells.delete(cellKey);
            } else {
                newHighlightedCells.add(cellKey);
            }

            return newHighlightedCells;
        });
    };

    return (
        <div
            className="inline-grid grid-cols-100 grid-rows-100 bg-yellow-50"
            onContextMenu={handleContextMenu}
        >
            {gridData.map((row, rowIndex) =>
                row.map((letter, colIndex) => {
                    const cellKey = `${rowIndex}-${colIndex}`;
                    const isHighlighted = highlightedCells.has(cellKey);

                    return (

                        <div
                            key={cellKey}
                            className={`flex items-center justify-center border hover:bg-orange-300 border-gray-200 text-sm
                                ${isHighlighted ? 'bg-blue-200' : ''}`}
                            onDoubleClick={() => handleDoubleClick(rowIndex, colIndex)}
                        >
                            {letter}
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default Grid;