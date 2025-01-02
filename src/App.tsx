// src/App.tsx
import React from 'react';
import { TransformWrapper, TransformComponent, ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';
import Grid from './components/Grid';
// import { generateChunk } from './utils/generateChunk';
import { CHUNK_SIZE, CELL_SIZE } from './settings';
import { Chunk } from './types';
import { generateGrid, getChunk } from './utils/grid';

const App: React.FC = () => {
  const [chunks, setChunks] = React.useState<Chunk[]>([]);
  const chunksRef = React.useRef<Chunk[]>([]);

  React.useEffect(() => {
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

  const handleViewChange = React.useCallback(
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
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

export default App;