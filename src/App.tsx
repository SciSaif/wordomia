// src/App.tsx
import React from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import Grid from './components/Grid';
import { generateChunk } from './utils/generateGrid';
import { CHUNK_SIZE } from './settings';

const App: React.FC = () => {
  const chunk = React.useMemo(() => generateChunk(0, 0), []);
  const chunk2 = React.useMemo(() => generateChunk(CHUNK_SIZE, 0, "B"), []);
  const chunk3 = React.useMemo(() => generateChunk(0, CHUNK_SIZE, "C"), []);
  const [chunks, setChunks] = React.useState([chunk, chunk2, chunk3]);

  const addChunk = (x: number, y: number) => {
    console.log("Adding chunk", x, y);
    const newChunk = generateChunk(x, y);
    setChunks((prev) => [...prev, newChunk]);
  }

  return (
    <div className="flex justify-center w-screen h-screen overflow-hidden">
      <TransformWrapper
        initialScale={1}
        minScale={1}
        maxScale={5}
        centerOnInit={true}
        doubleClick={{ disabled: true }}
        panning={{ allowLeftClickPan: false }}
        limitToBounds={false}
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

            <div className='bg-red-100'>


              <TransformComponent>
                <Grid chunks={chunks} addChunk={addChunk} />
              </TransformComponent>
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

export default App;