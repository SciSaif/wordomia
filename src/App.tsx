// src/App.tsx
import React from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import Grid from './components/Grid';
import { generateGrid } from './utils/generateGrid';

const App: React.FC = () => {
  const gridSize = 100;
  const gridData = React.useMemo(() => generateGrid(gridSize), [gridSize]);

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
                <Grid gridData={gridData} />
              </TransformComponent>
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

export default App;