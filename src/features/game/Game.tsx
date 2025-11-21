import {
    TransformWrapper,
    TransformComponent,
    ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";
import {
    CELL_SIZE,
    CHUNK_SIZE,
    MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS,
    NEARBY_WORDS_MARGIN,
} from "../../settings";
import { generateScatteredImages } from "../../config/backgroundImages";
import { Chunk, Cell } from "../../types";
import { useCallback, useEffect, useRef, useState } from "react";
// Removed generateGrid and getChunk imports
import Grid from "./components/Grid";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
    setWordsNearby,
    updateCoordinates,
    updateViewport,
} from "../../redux/features/slices/mainSlice";
import {
    MapChunk,
    NearbyWord,
    useLazyGetMapChunkQuery,
    useLazyGetChunkWithUnfoundWordsQuery,
} from "../../redux/features/apis/mapApi";
import { useParams, useSearchParams } from "react-router-dom";
import WordSelectModeBorders from "./components/WordSelectModeBorders";
import WordFoundPopup from "../../components/WordFoundPopup";
import AuthDialog from "../../components/AuthDialog";
import InstructionsDialog from "../../components/InstructionsDialog";
import { audioManager } from "../../utils/audioManager";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";
import { useWordFoundPopup } from "../../hooks/useWordFoundPopup";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BackgroundImages from "./components/BackgroundImages";
import {
    saveMapPosition,
    loadMapPosition,
} from "../../utils/mapPositionStorage";
import {
    generateBorderChunk,
    calculateMapChunkBoundaries,
    isBorderChunk,
} from "../../utils/borderChunkUtils";
import {
    hasSeenInstructions,
    markInstructionsSeen,
} from "../../utils/instructionsStorage";

// Add a type that represents the visible bounds in grid (cell) coordinates:
type VisibleBounds = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

// Direction map for word visibility calculation (constant to avoid recreating on every call)
const DIRECTION_MAP: Record<string, { dx: number; dy: number }> = {
    across: { dx: 1, dy: 0 },
    down: { dx: 0, dy: 1 },
    diag1: { dx: 1, dy: 1 }, // SE
    diag2: { dx: -1, dy: 1 }, // SW
    diag3: { dx: 1, dy: -1 }, // NE
    diag4: { dx: -1, dy: -1 }, // NW
};

const Game = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, viewport, showGrid } = useAppSelector(
        (state) => state.main
    );
    const { user } = useAppSelector((state) => state.user);
    const [chunks, setChunks] = useState<Chunk[]>([]);
    const chunksRef = useRef<Chunk[]>([]);
    const transformRef = useRef<ReactZoomPanPinchRef>(null);
    const [mapSize, setMapSize] = useState<number | null>(null);
    const mapSizeSetRef = useRef(false);

    // Store map chunk boundaries to pass to border chunks
    const [mapBoundaries, setMapBoundaries] = useState<ReturnType<
        typeof calculateMapChunkBoundaries
    > | null>(null);

    // Track whether user is actively selecting a word to prevent chunk unloading
    const [isSelecting, setIsSelecting] = useState(false);

    // Instructions popup state
    const [showInstructions, setShowInstructions] = useState(false);

    // Word found popup state management
    const {
        isWordFoundPopupOpen,
        foundWord,
        isAuthDialogOpen,
        setIsAuthDialogOpen,
        handleWordFoundNotLoggedIn,
        handleLoginClick,
        handlePopupClose,
    } = useWordFoundPopup();

    // State to store the visible grid boundaries (in cell coordinates)
    const [visibleBounds, setVisibleBounds] = useState<VisibleBounds>({
        left: 0,
        top: 0,
        right: window.innerWidth / CELL_SIZE,
        bottom: window.innerHeight / CELL_SIZE,
    });

    // get map_id from the URL
    const { map_id: map_id_from_params } = useParams<{ map_id: string }>();
    const [searchParams] = useSearchParams();

    // Map version (you can make this dynamic as needed)
    const map_id = map_id_from_params;

    // Check if admin user wants to show all answers
    const showAnswers =
        user?.role === "admin" && searchParams.get("showAnswers") === "true";

    // Use the lazy query hook for fetching chunks on demand
    const [triggerGetMapChunk] = useLazyGetMapChunkQuery();
    const [triggerGetChunkWithWords] = useLazyGetChunkWithUnfoundWordsQuery();

    // Track if initial navigation has been performed
    const hasInitializedPositionRef = useRef(false);

    // Track current coordinates for periodic saving
    const currentCoordinatesRef = useRef({ x: 0, y: 0 });

    // Enable audio on first user interaction to handle browser autoplay restrictions
    useAudioInitialization();

    // Check if instructions should be shown on mount
    useEffect(() => {
        if (!hasSeenInstructions()) {
            setShowInstructions(true);
        }
    }, []);

    // Handle instructions close
    const handleInstructionsClose = useCallback(() => {
        markInstructionsSeen();
        setShowInstructions(false);
    }, []);

    // Removed useEffect for generateGrid

    // Function to fetch a chunk from the backend
    const fetchChunk = useCallback(
        async (x: number, y: number, chunkId: string) => {
            try {
                if (!map_id) return;
                const data: MapChunk = await triggerGetMapChunk(
                    {
                        x,
                        y,
                        map_id,
                    },
                    true
                ).unwrap();

                // Store map_size from the first chunk we fetch
                if (data && data.map_size && !mapSizeSetRef.current) {
                    setMapSize(data.map_size);
                    mapSizeSetRef.current = true;
                }

                if (data && data.chunk) {
                    const newChunk = parseChunkContent(data);

                    setChunks((prev) => {
                        // Combine existing chunks with the new chunk
                        const updatedChunks = prev.some(
                            (chunk) => chunk.id === newChunk.id
                        )
                            ? prev
                            : [...prev, newChunk];

                        // Update the ref
                        chunksRef.current = updatedChunks;

                        return updatedChunks;
                    });
                }
            } catch (error) {
                console.error("Error in fetching chunk:", error);
                // Handle error (e.g., display a message or retry)
            }
        },
        [map_id, triggerGetMapChunk]
    );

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

            // Dispatch/update coordinates as before
            const newCoords = {
                x: Math.floor(x_grid_left),
                y: Math.floor(y_grid_top),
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

            // NEW: Save the visible bounds (you might also add a buffer if desired)
            setVisibleBounds({
                left: x_grid_left,
                top: y_grid_top,
                right: x_grid_right,
                bottom: y_grid_bottom,
            });

            // Determine which chunks are in view (including any buffer you wish)
            const bufferChunks = 0; // Adjustable
            const chunk_x_min =
                Math.floor(x_grid_left / CHUNK_SIZE) - bufferChunks;
            const chunk_x_max =
                Math.floor(x_grid_right / CHUNK_SIZE) + bufferChunks;
            const chunk_y_min =
                Math.floor(y_grid_top / CHUNK_SIZE) - bufferChunks;
            const chunk_y_max =
                Math.floor(y_grid_bottom / CHUNK_SIZE) + bufferChunks;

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

                    if (
                        !chunksRef.current.some((chunk) => chunk.id === chunkId)
                    ) {
                        // Fetch the chunk from the backend
                        fetchChunk(chunkXCoord, chunkYCoord, chunkId);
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
        [dispatch, isSelecting, mapSize, fetchChunk]
    );

    const isWordVisible = useCallback(
        (chunk: Chunk, word: NearbyWord, bounds: VisibleBounds) => {
            const vector = DIRECTION_MAP[word.direction];
            if (!vector) return false;

            // Compute the absolute starting point of the word
            const startX = chunk.x + word.startX;
            const startY = chunk.y + word.startY;

            // Calculate adjusted bounds inline for better performance
            const adjustedLeft = bounds.left + NEARBY_WORDS_MARGIN.LEFT;
            const adjustedRight = bounds.right - NEARBY_WORDS_MARGIN.RIGHT;
            const adjustedTop = bounds.top + NEARBY_WORDS_MARGIN.TOP;
            const adjustedBottom = bounds.bottom - NEARBY_WORDS_MARGIN.BOTTOM;

            // Check if first 4 letters are visible within the adjusted bounds
            const lettersToCheck = Math.min(4, word.word.length);

            for (let i = 0; i < lettersToCheck; i++) {
                const letterX = startX + vector.dx * i;
                const letterY = startY + vector.dy * i;

                // Early exit if any letter is outside bounds
                if (
                    letterX < adjustedLeft ||
                    letterX > adjustedRight ||
                    letterY < adjustedTop ||
                    letterY > adjustedBottom
                ) {
                    return false;
                }
            }

            return true;
        },
        []
    );

    // Function to parse chunk content into Chunk object
    function parseChunkContent(mapChunk: MapChunk): Chunk {
        const chunk = mapChunk.chunk;
        const chunkId = `x${chunk.x}y${chunk.y}`;
        const cells: Cell[] = [];

        let index = 0;
        for (let i = 0; i < mapChunk.chunk_row_size; i++) {
            for (let j = 0; j < mapChunk.chunk_row_size; j++) {
                const letter = chunk.content[index];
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
            _id: chunk._id,
            x: chunk.x,
            y: chunk.y,
            cells,
            nearby_words: mapChunk.nearby_words,
        };
    }

    useEffect(() => {
        if (chunks.length === 0) return;

        // Calculate the number of visible letters (cells) in the viewport
        const visibleWidth = visibleBounds.right - visibleBounds.left;
        const visibleHeight = visibleBounds.bottom - visibleBounds.top;
        const visibleLettersCount = Math.floor(visibleWidth * visibleHeight);

        // If too few letters are visible, clear nearby words (will show zoom message)
        if (visibleLettersCount < MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS) {
            dispatch(setWordsNearby([]));
            return;
        }

        // Filter nearby words based on visibility
        const visibleNearbyWords = chunks.flatMap((chunk) =>
            chunk.nearby_words.filter(
                (word) =>
                    isWordVisible(chunk, word, visibleBounds) && !word.foundBy
            )
        );
        dispatch(setWordsNearby(visibleNearbyWords));
    }, [chunks, visibleBounds, viewport.scale, dispatch]);

    // Handle optimistic word found update
    const handleWordFound = useCallback(
        (chunkId: string, word: string) => {
            // Play word found sound
            audioManager.playWordFoundSound();

            setChunks((prevChunks) => {
                return prevChunks.map((chunk) => {
                    if (chunk._id === chunkId) {
                        const updatedNearbyWords = chunk.nearby_words.map(
                            (nearbyWord) => {
                                if (
                                    nearbyWord.word.toLowerCase() ===
                                        word.toLowerCase() &&
                                    !nearbyWord.foundBy
                                ) {
                                    return {
                                        ...nearbyWord,
                                        foundBy: user
                                            ? {
                                                  _id: user._id,
                                                  email: user.email,
                                                  username: user.username,
                                                  avatar: user.avatar,
                                              }
                                            : undefined,
                                        foundAt: new Date().toISOString(),
                                    };
                                }
                                return nearbyWord;
                            }
                        );

                        const updatedChunk = {
                            ...chunk,
                            nearby_words: updatedNearbyWords,
                        };

                        // Also update the chunksRef
                        chunksRef.current = chunksRef.current.map((refChunk) =>
                            refChunk._id === chunkId ? updatedChunk : refChunk
                        );

                        return updatedChunk;
                    }
                    return chunk;
                });
            });
        },
        [user]
    );

    // Handle selection state change from Grid
    const handleSelectionStateChange = useCallback((selecting: boolean) => {
        setIsSelecting(selecting);
    }, []);

    // Handle navigation to chunk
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

    // Effect: Initialize position on mount - load from localStorage or navigate to nearest word
    useEffect(() => {
        if (!map_id || hasInitializedPositionRef.current) return;

        const initializePosition = async () => {
            // Check if there's a saved position in localStorage
            const savedPosition = loadMapPosition(map_id);

            if (savedPosition) {
                // Navigate to saved position
                handleNavigateToChunk(savedPosition.x, savedPosition.y);
            } else {
                try {
                    const result = await triggerGetChunkWithWords({
                        map_id,
                    }).unwrap();

                    if (
                        !result.isMapComplete &&
                        result.x !== null &&
                        result.y !== null
                    ) {
                        handleNavigateToChunk(result.x, result.y);
                    }
                } catch (error) {
                    console.error("Error finding nearest word:", error);
                    // Fallback to default (0, 0) if error occurs
                    // The default behavior will be handled by the existing onInit
                }
            }

            hasInitializedPositionRef.current = true;
        };

        // Delay initialization slightly to ensure transformRef is ready
        const timeoutId = setTimeout(initializePosition, 100);

        return () => clearTimeout(timeoutId);
    }, [map_id, handleNavigateToChunk, triggerGetChunkWithWords]);

    // Effect: Periodically save current position to localStorage every 10 seconds
    useEffect(() => {
        if (!map_id) return;

        const saveInterval = setInterval(() => {
            const coords = currentCoordinatesRef.current;
            saveMapPosition(map_id, coords.x, coords.y);
        }, 10000); // Save every 10 seconds

        return () => clearInterval(saveInterval);
    }, [map_id]);

    return (
        <div className="flex overflow-hidden justify-center w-screen h-screen">
            <TransformWrapper
                ref={transformRef}
                initialScale={1}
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
                            {mapSize && (
                                <BackgroundImages
                                    images={generateScatteredImages(mapSize)}
                                />
                            )}
                            <Grid
                                chunks={chunks}
                                onViewChange={handleViewChange}
                                onWordFound={handleWordFound}
                                onWordFoundNotLoggedIn={
                                    handleWordFoundNotLoggedIn
                                }
                                onSelectionStateChange={
                                    handleSelectionStateChange
                                }
                                showAnswers={showAnswers}
                                showGrid={showGrid}
                                mapBoundaries={mapBoundaries}
                            />
                        </TransformComponent>
                    </>
                )}
            </TransformWrapper>
            {wordSelectMode && <WordSelectModeBorders />}
            <Header mapId={map_id} />
            <Footer mapId={map_id!} onNavigateToChunk={handleNavigateToChunk} gameType={undefined} />

            {/* Word Found Popup for non-logged-in users */}
            <WordFoundPopup
                isOpen={isWordFoundPopupOpen}
                onClose={handlePopupClose}
                foundWord={foundWord}
                onLoginClick={handleLoginClick}
            />

            {/* Auth Dialog that can be triggered from popup */}
            <AuthDialog
                isOpen={isAuthDialogOpen}
                onClose={() => setIsAuthDialogOpen(false)}
            />

            {/* Instructions Dialog for first-time users */}
            <InstructionsDialog
                isOpen={showInstructions}
                onClose={handleInstructionsClose}
            />
        </div>
    );
};

export default Game;
