import { TransformWrapper, TransformComponent, ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';
import { CELL_SIZE, CHUNK_SIZE } from '../../settings';
import { Chunk } from '../../types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { generateGrid, getChunk } from '../../utils/gridUtils';
import Grid from '../../components/Grid';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { updateCoordinates } from '../../redux/features/slices/mainSlice';

const Game = () => {
    const dispatch = useAppDispatch()
    const { coordinates } = useAppSelector(state => state.main)
    const [chunks, setChunks] = useState<Chunk[]>([]);
    const chunksRef = useRef<Chunk[]>([]);

    useEffect(() => {
        generateGrid();
    }, []);

    // // Initialize the center chunk
    // React.useEffect(() => {
    //   const initalChunks = [
    //     generateChunk(0, 0),
    //     generateChunk(0, CHUNK_SIZE),
    //     generateChunk(CHUNK_SIZE, 0), generateChunk(CHUNK_SIZE, CHUNK_SIZE),
    //     generateChunk(CHUNK_SIZE * 2, 0), generateChunk(CHUNK_SIZE * 2, CHUNK_SIZE)
    //   ];
    //   setChunks(initalChunks);
    //   chunksRef.current = initalChunks
    // }, []);

    const handleViewChange = useCallback(
        (ref: ReactZoomPanPinchRef) => {
            const { positionX, positionY, scale } = ref.state;

            // Get the viewport dimensions
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            // Size of a cell in the transformed (scaled) coordinate system
            const cellSizeScaled = CELL_SIZE * scale;

            // Calculate grid coordinates of the viewport boundaries
            const x_grid_left = (-positionX) / cellSizeScaled;
            const y_grid_top = (-positionY) / cellSizeScaled;
            const x_grid_right = (viewportWidth - positionX) / cellSizeScaled;
            const y_grid_bottom = (viewportHeight - positionY) / cellSizeScaled;

            dispatch(updateCoordinates({ x: Math.floor(x_grid_left), y: Math.floor(y_grid_top) }))
            // Determine which chunks are in view (including buffer)
            const bufferChunks = 0; // Chunks beyond the viewport to keep loaded
            const chunk_x_min = Math.floor(x_grid_left / CHUNK_SIZE) - bufferChunks;
            const chunk_x_max = Math.floor(x_grid_right / CHUNK_SIZE) + bufferChunks;
            const chunk_y_min = Math.floor(y_grid_top / CHUNK_SIZE) - bufferChunks;
            const chunk_y_max = Math.floor(y_grid_bottom / CHUNK_SIZE) + bufferChunks;

            const visibleChunkIds = new Set<string>();
            const newChunks: Chunk[] = [];

            for (let chunkX = chunk_x_min; chunkX <= chunk_x_max; chunkX++) {
                for (let chunkY = chunk_y_min; chunkY <= chunk_y_max; chunkY++) {
                    const chunkXCoord = chunkX * CHUNK_SIZE;
                    const chunkYCoord = chunkY * CHUNK_SIZE;
                    const chunkId = `x${chunkXCoord}y${chunkYCoord}`;
                    visibleChunkIds.add(chunkId);

                    if (!chunksRef.current.some((chunk) => chunk.id === chunkId)) {
                        // Generate and collect the new chunk
                        const newChunk = getChunk(chunkXCoord, chunkYCoord);
                        newChunks.push(newChunk);
                    }
                }
            }

            setChunks((prev) => {
                // Combine existing chunks with new chunks
                const updatedChunks = [...prev, ...newChunks];

                // Filter chunks to keep only those in visibleChunkIds
                const filteredChunks = updatedChunks.filter((chunk) => visibleChunkIds.has(chunk.id));

                // Update the ref
                chunksRef.current = filteredChunks;

                return filteredChunks;
            });
        },
        []
    );
    return (
        <div className="flex justify-center w-screen h-screen overflow-hidden">
            <TransformWrapper
                initialScale={2}
                minScale={1}
                centerOnInit={true}
                doubleClick={{ disabled: true }}
                limitToBounds={false}
                onPanningStop={handleViewChange}
                onZoomStop={handleViewChange}
                velocityAnimation={{
                    sensitivity: 0.1
                }}
            // onInit={(ref) => handleViewChange(ref)}
            >
                {({ zoomIn, zoomOut, resetTransform }) => (
                    <>
                        <div className="absolute z-10 m-4 space-x-2">
                            <button
                                onClick={() => zoomIn()}
                                className="px-4 py-2 bg-gray-200 rounded"
                            >
                                Zoom In
                            </button>
                            <button
                                onClick={() => zoomOut()}
                                className="px-4 py-2 bg-gray-200 rounded"
                            >
                                Zoom Out
                            </button>
                            <button
                                onClick={() => resetTransform()}
                                className="px-4 py-2 bg-gray-200 rounded"
                            >
                                Reset
                            </button>
                        </div>
                        <TransformComponent >
                            <Grid chunks={chunks} addChunk={() => { console.log('hi') }} />
                        </TransformComponent>

                        <div className='absolute bottom-0 left-0 p-2 text-sm text-black rounded-lg bg-white/70'>
                            {coordinates.x}, {coordinates.y}
                        </div>

                    </>
                )}
            </TransformWrapper>
        </div>
    )
}

export default Game