import {
    TransformWrapper,
    TransformComponent,
    ReactZoomPanPinchRef,
} from 'react-zoom-pan-pinch';
import { CELL_SIZE, CHUNK_SIZE } from '../../settings';
import { Chunk, Cell } from '../../types';
import { useCallback, useRef, useState } from 'react';
// Removed generateGrid and getChunk imports
import Grid from './components/Grid';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { updateCoordinates, updateViewport } from '../../redux/features/slices/mainSlice';
import { MapChunk, useLazyGetMapChunkQuery } from '../../redux/features/apis/mapApi';
import { useParams } from 'react-router-dom';


const Game = () => {
    const dispatch = useAppDispatch();
    const { coordinates, wordSelectMode } = useAppSelector((state) => state.main);
    const [chunks, setChunks] = useState<Chunk[]>([]);
    const chunksRef = useRef<Chunk[]>([]);

    // get map_id from the URL
    const { map_id: map_id_from_params } = useParams<{ map_id: string }>();

    // Map version (you can make this dynamic as needed)
    const map_id = map_id_from_params;

    // Use the lazy query hook for fetching chunks on demand
    const [triggerGetMapChunk] = useLazyGetMapChunkQuery();

    // Removed useEffect for generateGrid

    const handleViewChange = useCallback(
        (ref: ReactZoomPanPinchRef) => {
            const { positionX, positionY, scale } = ref.state;

            // Get the viewport dimensions
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            // Size of a cell in the transformed (scaled) coordinate system
            const cellSizeScaled = CELL_SIZE * scale;

            // Calculate grid coordinates of the viewport boundaries
            const x_grid_left = -positionX / cellSizeScaled;
            const y_grid_top = -positionY / cellSizeScaled;
            const x_grid_right = (viewportWidth - positionX) / cellSizeScaled;
            const y_grid_bottom = (viewportHeight - positionY) / cellSizeScaled;

            dispatch(
                updateCoordinates({
                    x: Math.floor(x_grid_left),
                    y: Math.floor(y_grid_top),
                })
            );

            dispatch(updateViewport({ x: positionX / scale, y: positionY / scale, scale }));

            // Determine which chunks are in view (including buffer)
            const bufferChunks = 0; // Chunks beyond the viewport to keep loaded
            const chunk_x_min = Math.floor(x_grid_left / CHUNK_SIZE) - bufferChunks;
            const chunk_x_max = Math.floor(x_grid_right / CHUNK_SIZE) + bufferChunks;
            const chunk_y_min = Math.floor(y_grid_top / CHUNK_SIZE) - bufferChunks;
            const chunk_y_max = Math.floor(y_grid_bottom / CHUNK_SIZE) + bufferChunks;

            const visibleChunkIds = new Set<string>();

            for (let chunkX = chunk_x_min; chunkX <= chunk_x_max; chunkX++) {
                for (let chunkY = chunk_y_min; chunkY <= chunk_y_max; chunkY++) {
                    const chunkXCoord = chunkX * CHUNK_SIZE;
                    const chunkYCoord = chunkY * CHUNK_SIZE;
                    const chunkId = `x${chunkXCoord}y${chunkYCoord}`;
                    visibleChunkIds.add(chunkId);

                    if (
                        !chunksRef.current.some((chunk) => chunk.id === chunkId)
                    ) {
                        // Fetch the chunk from the backend
                        fetchChunk(chunkXCoord, chunkYCoord, chunkId);
                    }
                }
            }

            // Remove chunks that are no longer visible
            setChunks((prevChunks) => {
                const filteredChunks = prevChunks.filter((chunk) =>
                    visibleChunkIds.has(chunk.id)
                );
                chunksRef.current = filteredChunks;
                return filteredChunks;
            });
        },
        [dispatch]
    );

    // Function to fetch a chunk from the backend
    const fetchChunk = useCallback(
        async (x: number, y: number, chunkId: string) => {
            try {
                if (!map_id) return;
                const data: MapChunk = await triggerGetMapChunk({
                    x,
                    y,
                    map_id,
                }, true).unwrap();

                if (data && data.chunk) {
                    const newChunk = parseChunkContent(
                        data.chunk.content,
                        data.chunk_row_size,
                        data.chunk.x,
                        data.chunk.y
                    );

                    setChunks((prev) => {
                        // Combine existing chunks with the new chunk
                        const updatedChunks = prev.some(chunk => chunk.id === newChunk.id) ? prev : [...prev, newChunk];

                        // Update the ref
                        chunksRef.current = updatedChunks;

                        return updatedChunks;
                    });
                }
            } catch (error) {
                console.error('Error fetching chunk:', error);
                // Handle error (e.g., display a message or retry)
            }
        },
        [map_id, triggerGetMapChunk]
    );

    // Function to parse chunk content into Chunk object
    function parseChunkContent(
        content: string,
        chunk_row_size: number,
        chunkX: number,
        chunkY: number
    ): Chunk {
        const chunkId = `x${chunkX}y${chunkY}`;
        const cells: Cell[] = [];

        let index = 0;
        for (let i = 0; i < chunk_row_size; i++) {
            for (let j = 0; j < chunk_row_size; j++) {
                const letter = content[index];
                index++;

                cells.push({
                    x: j, // Relative to chunk (from 0 to chunk_row_size -1)
                    y: i, // Relative to chunk
                    letter,
                    chunk_id: chunkId,
                });
            }
        }

        return {
            id: chunkId,
            x: chunkX,
            y: chunkY,
            cells,
        };
    }

    return (
        <div className="flex justify-center w-screen h-screen overflow-hidden">
            <TransformWrapper
                initialScale={2}
                minScale={0.8}
                centerOnInit={true}
                doubleClick={{ disabled: true }}
                limitToBounds={false}
                onPanningStop={handleViewChange}
                onZoomStop={handleViewChange}
                velocityAnimation={{
                    sensitivity: 0.1,
                }}
                panning={{
                    allowLeftClickPan: false,
                    lockAxisX: wordSelectMode,
                    lockAxisY: wordSelectMode,
                }}

                onInit={handleViewChange}
            >
                {() => (
                    <>

                        <TransformComponent>
                            <Grid chunks={chunks}
                            />
                        </TransformComponent>

                        <div className="absolute bottom-0 right-0 p-2 text-sm text-black rounded-lg bg-white/70">
                            {coordinates.x}, {coordinates.y}
                        </div>
                    </>
                )}
            </TransformWrapper>


            {wordSelectMode && <>
                <div className='absolute top-0 left-0 w-[2px] h-screen bg-red-500 '>

                </div>
                <div className='absolute top-0 left-0 w-screen h-[2px] bg-red-500 '>
                </div>
                <div className='absolute bottom-0 left-0 w-screen h-[2px] bg-red-500 '>
                </div>
                <div className='absolute top-0 right-[1px] w-[2px] h-screen bg-red-500 '>
                </div>
            </>
            }

        </div>
    );
};

export default Game;