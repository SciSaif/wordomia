import React from "react";

interface GridProps {
    gridData: string[][];
}
const CELL_SIZE = 20;
const Grid: React.FC<GridProps> = ({ gridData }) => {


    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
    };



    return (

        <div
            className="relative w-screen h-screen "

            onContextMenu={handleContextMenu}
        >
            {gridData.map((row, rowIndex) =>
                row.map((letter, colIndex) => {
                    const cellKey = `${rowIndex}-${colIndex}`;


                    return (
                        <div
                            key={cellKey}
                            className={`absolute flex items-center justify-center border hover:bg-orange-300 border-gray-200 text-sm`}

                            style={{
                                top: rowIndex * CELL_SIZE,
                                left: colIndex * CELL_SIZE,
                                width: CELL_SIZE,
                                height: CELL_SIZE,
                            }}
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