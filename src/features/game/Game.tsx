import {
    TransformWrapper,
    TransformComponent,
    ReactZoomPanPinchRef,
    useControls,
} from "react-zoom-pan-pinch";
import { CELL_SIZE, CHUNK_SIZE } from "../../settings";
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
} from "../../redux/features/apis/mapApi";
import { useParams, useSearchParams } from "react-router-dom";
import WordSelectModeBorders from "./components/WordSelectModeBorders";
import WordFoundPopup from "../../components/WordFoundPopup";
import AuthDialog from "../../components/AuthDialog";
import { audioManager } from "../../utils/audioManager";

// Add a type that represents the visible bounds in grid (cell) coordinates:
type VisibleBounds = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

// set a maximum zoom threshold after which the visible region will be padded
const MAX_ZOOM_THRESHOLD = 1.8; // adjust as needed
const PADDING_CELLS = 5; // number of extra cells to pad on each side

const Game = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, viewport } = useAppSelector((state) => state.main);
    const { user } = useAppSelector((state) => state.user);
    const [chunks, setChunks] = useState<Chunk[]>([]);
    const chunksRef = useRef<Chunk[]>([]);

    // State for word found popup
    const [isWordFoundPopupOpen, setIsWordFoundPopupOpen] = useState(false);
    const [foundWord, setFoundWord] = useState("");
    const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);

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

    // Enable audio on first user interaction to handle browser autoplay restrictions
    useEffect(() => {
        const enableAudioOnFirstInteraction = () => {
            audioManager.enableAudio();
            // Remove the listeners after first interaction
            document.removeEventListener(
                "click",
                enableAudioOnFirstInteraction
            );
            document.removeEventListener(
                "touchstart",
                enableAudioOnFirstInteraction
            );
        };

        document.addEventListener("click", enableAudioOnFirstInteraction);
        document.addEventListener("touchstart", enableAudioOnFirstInteraction);

        return () => {
            document.removeEventListener(
                "click",
                enableAudioOnFirstInteraction
            );
            document.removeEventListener(
                "touchstart",
                enableAudioOnFirstInteraction
            );
        };
    }, []);

    // Removed useEffect for generateGrid

    const handleViewChange = useCallback(
        (ref: ReactZoomPanPinchRef) => {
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
            dispatch(
                updateCoordinates({
                    x: Math.floor(x_grid_left),
                    y: Math.floor(y_grid_top),
                })
            );
            dispatch(
                updateViewport({
                    x: positionX / scale,
                    y: positionY / scale,
                    scale,
                })
            );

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

            for (let chunkX = chunk_x_min; chunkX <= chunk_x_max; chunkX++) {
                for (
                    let chunkY = chunk_y_min;
                    chunkY <= chunk_y_max;
                    chunkY++
                ) {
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

    const isWordVisible = (
        chunk: Chunk,
        word: NearbyWord,
        bounds: VisibleBounds
    ) => {
        // Here, we assume Direction is represented as one of:
        // "right", "down", "diagonalDown", or "diagonalUp". Adjust as needed.
        const directionMap: Record<string, { dx: number; dy: number }> = {
            across: { dx: 1, dy: 0 },
            down: { dx: 0, dy: 1 },
            diag1: { dx: 1, dy: 1 },
            diag2: { dx: -1, dy: +1 },
        };

        const vector = directionMap[word.direction];
        if (!vector) return false; // if direction isn’t recognized, hide it

        // Compute the absolute starting point of the word
        const startX = chunk.x + word.startX;
        const startY = chunk.y + word.startY;
        const wordLength = 3;

        // Compute the bounds (min and max) of the word.
        let minX = startX;
        let maxX = startX;
        let minY = startY;
        let maxY = startY;
        for (let i = 0; i < wordLength; i++) {
            const x = startX + vector.dx * i;
            const y = startY + vector.dy * i;
            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x);
            minY = Math.min(minY, y);
            maxY = Math.max(maxY, y);
        }

        // Check if the word’s bounding box intersects the visible bounds.

        const horizontalOverlap = maxX >= bounds.left && minX <= bounds.right;
        const yAxisPadding = 3;
        const xAxisPadding = 3;
        const verticalOverlap =
            maxY >= bounds.top + 1 && minY <= bounds.bottom - yAxisPadding;

        return horizontalOverlap && verticalOverlap;
    };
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

        // Compute effective bounds; if zoomed in too much, pad the bounds so that words
        // around the visible area are still shown.
        let effectiveBounds = { ...visibleBounds };
        if (viewport.scale > MAX_ZOOM_THRESHOLD) {
            effectiveBounds = {
                left: visibleBounds.left - PADDING_CELLS,
                top: visibleBounds.top - PADDING_CELLS,
                right: visibleBounds.right + PADDING_CELLS,
                bottom: visibleBounds.bottom + PADDING_CELLS,
            };
        }

        const visibleNearbyWords = chunks.flatMap((chunk) =>
            chunk.nearby_words.filter(
                (word) =>
                    isWordVisible(chunk, word, effectiveBounds) && !word.foundBy
            )
        );
        dispatch(setWordsNearby(visibleNearbyWords));
    }, [chunks, visibleBounds, viewport.scale, dispatch]);

    // Handle optimistic word found update
    const handleWordFound = useCallback(
        (chunkId: string, word: string) => {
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

    // Handle word found for non-logged-in users
    const handleWordFoundNotLoggedIn = useCallback((word: string) => {
        setFoundWord(word);
        setIsWordFoundPopupOpen(true);
    }, []);

    // Handle login button click in popup
    const handleLoginClick = useCallback(() => {
        setIsWordFoundPopupOpen(false);
        setIsAuthDialogOpen(true);
    }, []);

    // Handle popup close
    const handlePopupClose = useCallback(() => {
        setIsWordFoundPopupOpen(false);
        setFoundWord("");
    }, []);

    return (
        <div className="flex overflow-hidden justify-center w-screen h-screen">
            <TransformWrapper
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
                            <Grid
                                chunks={chunks}
                                onViewChange={handleViewChange}
                                onWordFound={handleWordFound}
                                onWordFoundNotLoggedIn={
                                    handleWordFoundNotLoggedIn
                                }
                                showAnswers={showAnswers}
                            />
                        </TransformComponent>
                    </>
                )}
            </TransformWrapper>
            {wordSelectMode && <WordSelectModeBorders />}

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
        </div>
    );
};

export default Game;
