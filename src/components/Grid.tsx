import React from "react";
import { Chunk } from "../types";
import { CHUNK_SIZE } from "../settings";

interface GridProps {
    chunks: Chunk[];
    addChunk: (x: number, y: number) => void;
}
const CELL_SIZE = 20;
const Grid: React.FC<GridProps> = ({ chunks, addChunk }) => {


    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
    };

    console.log('chunks', chunks)

    return (

        <div
            className="relative w-screen h-screen "

            onContextMenu={handleContextMenu}
        >
            {chunks.map((chunk) => {


                const chunkWidth = CELL_SIZE * CHUNK_SIZE;
                const chunkHeight = CELL_SIZE * CHUNK_SIZE
                const chunkTop = chunk.y * CELL_SIZE;
                const chunkLeft = chunk.x * CELL_SIZE;
                // check if there is no edge above the current chunk
                // for a chunk to be above current chunk, its x should be same as current chunk 
                // and y should be less than current chunk
                const isChunkAbove = chunks.some((c) => c.x === chunk.x && c.y < chunk.y);
                const isChunkBelow = chunks.some((c) => c.x === chunk.x && c.y > chunk.y);
                const isChunkOnLeft = chunks.some((c) => c.y === chunk.y && c.x < chunk.x);
                const isChunkOnRight = chunks.some((c) => c.y === chunk.y && c.x > chunk.x);


                return <div className="absolute border border-red-500 "
                    key={chunk.id}
                    style={{
                        top: chunkTop,
                        left: chunkLeft,
                        width: chunkWidth,
                        height: chunkHeight
                    }}
                >
                    {
                        !isChunkAbove &&
                        <div className="absolute h-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                top: -10,
                                left: 0,
                                width: chunkWidth,
                            }}
                            onClick={() => addChunk(chunk.x, chunk.y - CHUNK_SIZE)}
                        >

                        </div>
                    }
                    {
                        !isChunkBelow &&
                        <div className="absolute h-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                bottom: -10,
                                left: 0,
                                width: chunkWidth,
                            }}
                            onClick={() => addChunk(chunk.x, chunk.y + CHUNK_SIZE)}
                        >

                        </div>
                    }
                    {
                        !isChunkOnLeft &&
                        <div className="absolute w-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                top: 0,
                                left: -10,
                                height: chunkHeight,
                            }}
                            onClick={() => addChunk(chunk.x - CHUNK_SIZE, chunk.y)}
                        >

                        </div>
                    }
                    {
                        !isChunkOnRight &&
                        <div className="absolute w-2 bg-blue-600 rounded-lg cursor-pointer hover:bg-blue-900"
                            style={{
                                top: 0,
                                right: -10,
                                height: chunkHeight,
                            }}
                            onClick={() => addChunk(chunk.x + CHUNK_SIZE, chunk.y)}
                        >

                        </div>
                    }

                    <div className="absolute left-0 z-10 bg-white top-10 ">
                        CHUNK: {chunk.id}
                    </div>
                    {
                        chunk.cells.map((cell) => {
                            return (
                                <div
                                    key={cell.x + "-" + cell.y + cell.letter}
                                    className={`absolute flex items-center justify-center border hover:bg-orange-300 border-gray-200 text-sm`}

                                    style={{
                                        top: cell.y * CELL_SIZE,
                                        left: cell.x * CELL_SIZE,
                                        width: CELL_SIZE,
                                        height: CELL_SIZE,
                                    }}
                                >
                                    {cell.letter}
                                </div>
                            );
                        })
                    }
                </div>
            }
            )}
        </div>
    );
};

export default Grid;

