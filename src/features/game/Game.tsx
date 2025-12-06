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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
    mapApi,
} from "../../redux/features/apis/mapApi";
import { store } from "../../redux/store";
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
} from "../../utils/borderChunkUtils";
import {
    hasSeenInstructions,
    markInstructionsSeen,
} from "../../utils/instructionsStorage";
import { DIRECTION_MAP } from "./constants";
import { useGameViewport } from "./hooks/useGameViewport";
import { useChunkCacheInvalidation } from "./hooks/useChunkCacheInvalidation";
import { useChunkCacheSubscription } from "./hooks/useChunkCacheSubscription";

// Add a type that represents the visible bounds in grid (cell) coordinates:
type VisibleBounds = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

const Game = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, viewport, showGrid } = useAppSelector(
        (state) => state.main
    );
    const { user } = useAppSelector((state) => state.user);
    const [chunks, setChunks] = useState<Chunk[]>([]);
    const chunksRef = useRef<Chunk[]>([]);
    const [mapSize, setMapSize] = useState<number | null>(null);
    const mapSizeSetRef = useRef(false);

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

    // Enable audio on first user interaction to handle browser autoplay restrictions
    useAudioInitialization();

    // Get chunk identifiers for cache invalidation (memoized to avoid unnecessary re-renders)
    const loadedChunkIdentifiersForInvalidation = useMemo(
        () =>
            chunks.map((chunk) => ({
                x: chunk.x,
                y: chunk.y,
                map_id: map_id!,
            })),
        [chunks, map_id]
    );

    // Periodically invalidate and refetch only visible chunk caches
    useChunkCacheInvalidation(
        loadedChunkIdentifiersForInvalidation,
        map_id,
        !!map_id,
        "getMapChunk"
    );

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

    // Function to prefetch a chunk (cache it without adding to state)
    const prefetchChunk = useCallback(
        (x: number, y: number) => {
            if (!map_id) return;
            // Use RTK Query's initiate to prefetch and cache the chunk
            store.dispatch(
                mapApi.endpoints.getMapChunk.initiate({
                    x,
                    y,
                    map_id,
                })
            );
        },
        [map_id]
    );

    // Function to check if chunk is in RTK Query cache
    const checkChunkInCache = useCallback(
        (x: number, y: number): boolean => {
            if (!map_id) return false;
            const state = store.getState();
            const cachedResult = mapApi.endpoints.getMapChunk.select({
                x,
                y,
                map_id,
            })(state as any);
            // Return true if we have cached data (even if stale, RTK Query will handle it)
            return !!cachedResult?.data;
        },
        [map_id]
    );

    // Function to load chunk from RTK Query cache into local state (no API call)
    const loadChunkFromCache = useCallback(
        (x: number, y: number, chunkId: string) => {
            if (!map_id) return;
            const state = store.getState();
            const cachedResult = mapApi.endpoints.getMapChunk.select({
                x,
                y,
                map_id,
            })(state as any);

            if (cachedResult?.data) {
                const data = cachedResult.data as MapChunk;

                // Store map_size from the first chunk we load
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
            }
        },
        [map_id]
    );

    // Function to fetch a chunk from the backend
    // RTK Query automatically handles caching and stale data:
    // - Returns cached data immediately if fresh
    // - Returns cached data and refetches in background if stale
    // - Fetches from network if not cached
    const fetchChunk = useCallback(
        async (x: number, y: number, chunkId: string) => {
            try {
                if (!map_id) return;

                // Trigger the query - RTK Query will use cache if available
                // Don't force refetch - let RTK Query handle cache/stale logic
                const data: MapChunk = await triggerGetMapChunk({
                    x,
                    y,
                    map_id,
                }).unwrap();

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

    const {
        transformRef,
        visibleBounds,
        mapBoundaries,
        handleViewChange,
        handleNavigateToChunk,
        currentCoordinatesRef,
    } = useGameViewport({
        mapId: map_id,
        mapSize,
        chunksRef,
        setChunks,
        fetchChunk,
        prefetchChunk,
        generateBorderChunk,
        isSelecting,
        checkChunkInCache,
        loadChunkFromCache,
    });

    // Subscribe to cache updates for loaded chunks
    // This ensures that when chunks are refetched after cache invalidation,
    // the component rerenders with the updated data
    const handleChunkCacheUpdate = useCallback(
        (
            mapChunk: MapChunk,
            identifier: { x: number; y: number; map_id: string }
        ) => {
            const updatedChunk = parseChunkContent(mapChunk);

            setChunks((prev) => {
                const updatedChunks = prev.map((chunk) =>
                    chunk.id === updatedChunk.id ? updatedChunk : chunk
                );

                // Update the ref
                chunksRef.current = updatedChunks;

                return updatedChunks;
            });
        },
        []
    );

    // Get chunk identifiers for cache subscription (memoized to avoid unnecessary re-renders)
    const loadedChunkIdentifiers = useMemo(
        () =>
            chunks.map((chunk) => ({
                x: chunk.x,
                y: chunk.y,
                map_id: map_id!,
            })),
        [chunks, map_id]
    );

    useChunkCacheSubscription<MapChunk>({
        loadedChunks: loadedChunkIdentifiers,
        onChunkUpdate: handleChunkCacheUpdate,
        mapId: map_id,
        apiEndpoint: "getMapChunk",
    });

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

            // Track words found for feedback prompt (only until 10 words)
            const alreadyPrompted =
                localStorage.getItem("wordomia_feedback_prompted") === "true";
            if (!alreadyPrompted) {
                const currentCount = parseInt(
                    localStorage.getItem("wordomia_words_found_count") || "0",
                    10
                );
                if (currentCount < 10) {
                    const newCount = currentCount + 1;
                    localStorage.setItem(
                        "wordomia_words_found_count",
                        newCount.toString()
                    );
                    if (newCount >= 10) {
                        localStorage.setItem(
                            "wordomia_show_feedback_prompt",
                            "true"
                        );
                    }
                }
            }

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
            <Header mapId={map_id} gameType="classic" />
            <Footer
                mapId={map_id!}
                onNavigateToChunk={handleNavigateToChunk}
                gameType={undefined}
            />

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
