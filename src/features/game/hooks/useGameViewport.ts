import { useCallback, useRef, useState } from "react";
import { ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import { useAppDispatch } from "../../../redux/hooks";
import {
    updateCoordinates,
    updateViewport,
} from "../../../redux/features/slices/mainSlice";
import { CELL_SIZE, CHUNK_SIZE } from "../../../settings";
import {
    calculateMapChunkBoundaries,
    isBorderChunk,
} from "../../../utils/borderChunkUtils";

// Type for visible bounds in grid (cell) coordinates
export type VisibleBounds = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

type UseGameViewportProps<TChunk> = {
    mapId: string | undefined;
    mapSize: number | null;
    chunksRef: React.MutableRefObject<TChunk[]>;
    setChunks: React.Dispatch<React.SetStateAction<TChunk[]>>;
    fetchChunk: (x: number, y: number, chunkId: string) => Promise<void>;
    prefetchChunk?: (x: number, y: number) => void;
    generateBorderChunk: (x: number, y: number) => TChunk;
    isSelecting: boolean;
    checkChunkInCache?: (x: number, y: number) => boolean;
    loadChunkFromCache?: (x: number, y: number, chunkId: string) => void;
};

export const useGameViewport = <TChunk extends { id: string }>({
    mapId,
    mapSize,
    chunksRef,
    setChunks,
    fetchChunk,
    prefetchChunk,
    generateBorderChunk,
    isSelecting,
    checkChunkInCache,
    loadChunkFromCache,
}: UseGameViewportProps<TChunk>) => {
    const dispatch = useAppDispatch();
    const transformRef = useRef<ReactZoomPanPinchRef>(null);
    const currentCoordinatesRef = useRef({ x: 0, y: 0 });

    // Store map chunk boundaries to pass to border chunks
    const [mapBoundaries, setMapBoundaries] = useState<ReturnType<
        typeof calculateMapChunkBoundaries
    > | null>(null);

    // State to store the visible grid boundaries (in cell coordinates)
    const [visibleBounds, setVisibleBounds] = useState<VisibleBounds>({
        left: 0,
        top: 0,
        right: window.innerWidth / CELL_SIZE,
        bottom: window.innerHeight / CELL_SIZE,
    });

    const handleViewChange = useCallback(
        (ref: ReactZoomPanPinchRef) => {
            if (!ref.state) {
                console.error("ref.state is undefined");
                return;
            }
            const { positionX, positionY, scale } = ref.state;

            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const cellSizeScaled = CELL_SIZE * scale;

            // Compute the visible grid boundaries (in cell coordinates)
            const x_grid_left = -positionX / cellSizeScaled;
            const y_grid_top = -positionY / cellSizeScaled;
            const x_grid_right = (viewportWidth - positionX) / cellSizeScaled;
            const y_grid_bottom = (viewportHeight - positionY) / cellSizeScaled;

            // Calculate the CENTER coordinate of the viewport (instead of top-left)
            // This ensures the displayed coordinate matches what's centered on screen
            const centerX = (x_grid_left + x_grid_right) / 2;
            const centerY = (y_grid_top + y_grid_bottom) / 2;

            const newCoords = {
                x: Math.round(centerX),
                y: Math.round(centerY),
            };
            dispatch(updateCoordinates(newCoords));
            dispatch(
                updateViewport({
                    x: positionX / scale,
                    y: positionY / scale,
                    scale,
                })
            );

            // Update coordinates ref for periodic saving
            currentCoordinatesRef.current = newCoords;

            // Save the visible bounds
            setVisibleBounds({
                left: x_grid_left,
                top: y_grid_top,
                right: x_grid_right,
                bottom: y_grid_bottom,
            });

            // Determine which chunks are in view (including any buffer you wish)
            const bufferChunks = 0; // Adjustable for visible chunks
            const prefetchBuffer = 1; // Prefetch chunks 2 chunks away from visible area
            const chunk_x_min =
                Math.floor(x_grid_left / CHUNK_SIZE) - bufferChunks;
            const chunk_x_max =
                Math.floor(x_grid_right / CHUNK_SIZE) + bufferChunks;
            const chunk_y_min =
                Math.floor(y_grid_top / CHUNK_SIZE) - bufferChunks;
            const chunk_y_max =
                Math.floor(y_grid_bottom / CHUNK_SIZE) + bufferChunks;

            // Calculate prefetch boundaries (extended area for prefetching)
            const prefetch_x_min = chunk_x_min - prefetchBuffer;
            const prefetch_x_max = chunk_x_max + prefetchBuffer;
            const prefetch_y_min = chunk_y_min - prefetchBuffer;
            const prefetch_y_max = chunk_y_max + prefetchBuffer;

            const visibleChunkIds = new Set<string>();
            const borderChunkIds = new Set<string>();

            // Calculate map boundaries if mapSize is available
            let boundaries: ReturnType<
                typeof calculateMapChunkBoundaries
            > | null = null;
            if (mapSize) {
                boundaries = calculateMapChunkBoundaries(mapSize);
                setMapBoundaries(boundaries);

                // Generate border chunks that are visible
                for (
                    let chunkX = chunk_x_min;
                    chunkX <= chunk_x_max;
                    chunkX++
                ) {
                    for (
                        let chunkY = chunk_y_min;
                        chunkY <= chunk_y_max;
                        chunkY++
                    ) {
                        const chunkXCoord = chunkX * CHUNK_SIZE;
                        const chunkYCoord = chunkY * CHUNK_SIZE;

                        // Check if this chunk is a border chunk
                        const isBorder = isBorderChunk(
                            chunkX,
                            chunkY,
                            boundaries
                        );

                        if (isBorder) {
                            const chunkId = `x${chunkXCoord}y${chunkYCoord}`;
                            borderChunkIds.add(chunkId);
                            visibleChunkIds.add(chunkId);

                            // Generate border chunk if it doesn't exist
                            if (
                                !chunksRef.current.some(
                                    (chunk) => chunk.id === chunkId
                                )
                            ) {
                                const borderChunk = generateBorderChunk(
                                    chunkXCoord,
                                    chunkYCoord
                                );
                                setChunks((prev) => {
                                    const updatedChunks = prev.some(
                                        (chunk) => chunk.id === borderChunk.id
                                    )
                                        ? prev
                                        : [...prev, borderChunk];
                                    chunksRef.current = updatedChunks;
                                    return updatedChunks;
                                });
                            }
                        }
                    }
                }
            }

            // Process regular chunks (inside map boundaries)
            // If boundaries are known, only fetch chunks within the map
            // If boundaries are not yet known (initial load), allow fetching to get mapSize
            for (let chunkX = chunk_x_min; chunkX <= chunk_x_max; chunkX++) {
                for (
                    let chunkY = chunk_y_min;
                    chunkY <= chunk_y_max;
                    chunkY++
                ) {
                    // If we have boundaries, skip chunks that are outside the map boundaries
                    if (boundaries) {
                        if (
                            chunkX < boundaries.mapChunkXMin ||
                            chunkX > boundaries.mapChunkXMax ||
                            chunkY < boundaries.mapChunkYMin ||
                            chunkY > boundaries.mapChunkYMax
                        ) {
                            continue;
                        }
                    }

                    const chunkXCoord = chunkX * CHUNK_SIZE;
                    const chunkYCoord = chunkY * CHUNK_SIZE;
                    const chunkId = `x${chunkXCoord}y${chunkYCoord}`;

                    // Skip if it's a border chunk (already processed)
                    if (borderChunkIds.has(chunkId)) continue;

                    visibleChunkIds.add(chunkId);

                    // Only fetch if chunk is not in local state AND not in RTK Query cache
                    const isInLocalState = chunksRef.current.some(
                        (chunk) => chunk.id === chunkId
                    );
                    const isInCache =
                        checkChunkInCache?.(chunkXCoord, chunkYCoord) ?? false;

                    if (!isInLocalState && !isInCache) {
                        // Chunk is not in local state and not in cache - fetch from API
                        fetchChunk(chunkXCoord, chunkYCoord, chunkId);
                    } else if (!isInLocalState && isInCache) {
                        // Chunk is in RTK Query cache but not in local state
                        // Load directly from cache without making an API call
                        loadChunkFromCache?.(chunkXCoord, chunkYCoord, chunkId);
                    }
                }
            }

            // Prefetch nearby chunks that are not yet visible
            if (prefetchChunk && mapId) {
                for (
                    let chunkX = prefetch_x_min;
                    chunkX <= prefetch_x_max;
                    chunkX++
                ) {
                    for (
                        let chunkY = prefetch_y_min;
                        chunkY <= prefetch_y_max;
                        chunkY++
                    ) {
                        // Skip chunks that are already visible (already fetched above)
                        if (
                            chunkX >= chunk_x_min &&
                            chunkX <= chunk_x_max &&
                            chunkY >= chunk_y_min &&
                            chunkY <= chunk_y_max
                        ) {
                            continue;
                        }

                        // If we have boundaries, skip chunks that are outside the map boundaries
                        if (boundaries) {
                            if (
                                chunkX < boundaries.mapChunkXMin ||
                                chunkX > boundaries.mapChunkXMax ||
                                chunkY < boundaries.mapChunkYMin ||
                                chunkY > boundaries.mapChunkYMax
                            ) {
                                continue;
                            }
                        }

                        const chunkXCoord = chunkX * CHUNK_SIZE;
                        const chunkYCoord = chunkY * CHUNK_SIZE;
                        const chunkId = `x${chunkXCoord}y${chunkYCoord}`;

                        // Skip if chunk is already loaded or is a border chunk
                        if (
                            chunksRef.current.some(
                                (chunk) => chunk.id === chunkId
                            ) ||
                            borderChunkIds.has(chunkId)
                        ) {
                            continue;
                        }

                        // Prefetch the chunk (cache it without adding to state)
                        prefetchChunk(chunkXCoord, chunkYCoord);
                    }
                }
            }

            // Remove chunks that are no longer visible
            // Keep all chunks loaded during active word selection to prevent
            // words spanning multiple chunks from being invalidated mid-selection
            setChunks((prevChunks) => {
                if (isSelecting) {
                    // Don't remove any chunks while actively selecting a word
                    return prevChunks;
                }
                const filteredChunks = prevChunks.filter((chunk) =>
                    visibleChunkIds.has(chunk.id)
                );
                chunksRef.current = filteredChunks;
                return filteredChunks;
            });
        },
        [
            dispatch,
            isSelecting,
            mapSize,
            fetchChunk,
            prefetchChunk,
            generateBorderChunk,
            chunksRef,
            setChunks,
            mapId,
            checkChunkInCache,
            loadChunkFromCache,
        ]
    );

    const handleNavigateToChunk = useCallback(
        (x: number, y: number) => {
            if (!transformRef.current) return;

            // Backend returns cell coordinates (e.g., x=0, y=20, x=40...)
            // These are the top-left cell coordinates of the chunk
            // Convert cell coordinates to pixel coordinates
            const targetX = x * CELL_SIZE;
            const targetY = y * CELL_SIZE;

            // Calculate the center offset
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            // Set scale to be more zoomed out for better word visibility
            const scale = 0.9;

            // Calculate position to center the chunk
            const positionX = -targetX * scale + viewportWidth / 2;
            const positionY = -targetY * scale + viewportHeight / 2;

            transformRef.current.setTransform(positionX, positionY, scale, 500);

            // Manually trigger chunk fetching after animation completes
            // We create a mock ref object with the expected state after transform
            setTimeout(() => {
                // Create a ref-like object with the new state
                const mockRef = {
                    state: {
                        positionX,
                        positionY,
                        scale,
                    },
                } as ReactZoomPanPinchRef;

                handleViewChange(mockRef);
            }, 600); // Slightly longer than animation duration
        },
        [handleViewChange]
    );

    return {
        transformRef,
        visibleBounds,
        mapBoundaries,
        handleViewChange,
        handleNavigateToChunk,
        currentCoordinatesRef,
        setVisibleBounds,
        setMapBoundaries,
    };
};
