import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import {
    MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS,
    NEARBY_WORDS_MARGIN,
} from "../../settings";
import { generateScatteredImages } from "../../config/backgroundImages";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Grid2 from "./components/Grid2";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { setWordsNearby } from "../../redux/features/slices/mainSlice";
import {
    MapChunk2,
    NearbyWord2,
    Chunk2,
    useLazyGetMapChunk2Query,
    useLazyGetChunkWithUnfoundWords2Query,
    mapApi2,
} from "../../redux/features/apis/mapApi2";
import { store } from "../../redux/store";
import { useParams, useSearchParams } from "react-router-dom";
import WordSelectModeBorders from "../game/components/WordSelectModeBorders";
import WordFoundPopup from "../../components/WordFoundPopup";
import AuthDialog from "../../components/AuthDialog";
import InstructionsDialog from "../../components/InstructionsDialog";
import { audioManager } from "../../utils/audioManager";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";
import { useWordFoundPopup } from "../../hooks/useWordFoundPopup";
import Header from "../game/components/Header";
import Footer from "../game/components/Footer";
import BackgroundImages from "../game/components/BackgroundImages";
import {
    saveMapPosition,
    loadMapPosition,
} from "../../utils/mapPositionStorage";
import { generateBorderChunk2 } from "../../utils/borderChunkUtils";
import {
    hasSeenInstructions,
    markInstructionsSeen,
} from "../../utils/instructionsStorage";
import { useGameViewport, VisibleBounds } from "../game/hooks/useGameViewport";
import { useChunkCacheInvalidation } from "../game/hooks/useChunkCacheInvalidation";
import { useChunkCacheSubscription } from "../game/hooks/useChunkCacheSubscription";

const Game2 = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, viewport, showGrid } = useAppSelector(
        (state) => state.main
    );
    const { user } = useAppSelector((state) => state.user);
    const [chunks, setChunks] = useState<Chunk2[]>([]);
    const chunksRef = useRef<Chunk2[]>([]);
    const [mapSize, setMapSize] = useState<number | null>(null);
    const mapSizeSetRef = useRef(false);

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

    const { map_id: map_id_from_params } = useParams<{ map_id: string }>();
    const [searchParams] = useSearchParams();

    const map_id = map_id_from_params;

    const showAnswers =
        user?.role === "admin" && searchParams.get("showAnswers") === "true";

    const [triggerGetMapChunk] = useLazyGetMapChunk2Query();
    const [triggerGetChunkWithWords] = useLazyGetChunkWithUnfoundWords2Query();

    const hasInitializedPositionRef = useRef(false);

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

    // Function to prefetch a chunk (cache it without adding to state)
    const prefetchChunk = useCallback(
        (x: number, y: number) => {
            if (!map_id) return;
            // Use RTK Query's initiate to prefetch and cache the chunk
            store.dispatch(
                mapApi2.endpoints.getMapChunk2.initiate({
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
            const cachedResult = mapApi2.endpoints.getMapChunk2.select({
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
            const cachedResult = mapApi2.endpoints.getMapChunk2.select({
                x,
                y,
                map_id,
            })(state as any);

            if (cachedResult?.data) {
                const data = cachedResult.data as MapChunk2;

                // Store map_size from the first chunk we load
                if (data && data.map_size && !mapSizeSetRef.current) {
                    setMapSize(data.map_size);
                    mapSizeSetRef.current = true;
                }

                if (data && data.chunk) {
                    const newChunk = parseChunkContent(data);

                    setChunks((prev) => {
                        const updatedChunks = prev.some(
                            (chunk) => chunk.id === newChunk.id
                        )
                            ? prev
                            : [...prev, newChunk];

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
                const data: MapChunk2 = await triggerGetMapChunk({
                    x,
                    y,
                    map_id,
                }).unwrap();

                if (data && data.map_size && !mapSizeSetRef.current) {
                    setMapSize(data.map_size);
                    mapSizeSetRef.current = true;
                }

                if (data && data.chunk) {
                    const newChunk = parseChunkContent(data);

                    setChunks((prev) => {
                        const updatedChunks = prev.some(
                            (chunk) => chunk.id === newChunk.id
                        )
                            ? prev
                            : [...prev, newChunk];

                        chunksRef.current = updatedChunks;

                        return updatedChunks;
                    });
                }
            } catch (error) {
                console.error("Error in fetching chunk:", error);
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
        generateBorderChunk: generateBorderChunk2,
        isSelecting,
        checkChunkInCache,
        loadChunkFromCache,
    });

    // Subscribe to cache updates for loaded chunks
    // This ensures that when chunks are refetched after cache invalidation,
    // the component rerenders with the updated data
    const handleChunkCacheUpdate = useCallback(
        (
            mapChunk: MapChunk2,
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

    // Get chunk identifiers for cache subscription and invalidation (memoized to avoid unnecessary re-renders)
    const loadedChunkIdentifiers = useMemo(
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
        loadedChunkIdentifiers,
        map_id,
        !!map_id,
        "getMapChunk2"
    );

    useChunkCacheSubscription<MapChunk2>({
        loadedChunks: loadedChunkIdentifiers,
        onChunkUpdate: handleChunkCacheUpdate,
        mapId: map_id,
        apiEndpoint: "getMapChunk2",
    });

    const isWordVisible = useCallback(
        (chunk: Chunk2, word: NearbyWord2, bounds: VisibleBounds) => {
            // Require at least the first 3 letters to be visible
            if (word.path.length < 3) {
                return false;
            }

            const chunkX = chunk.x;
            const chunkY = chunk.y;

            const adjustedLeft = bounds.left + NEARBY_WORDS_MARGIN.LEFT;
            const adjustedRight = bounds.right - NEARBY_WORDS_MARGIN.RIGHT;
            const adjustedTop = bounds.top + NEARBY_WORDS_MARGIN.TOP;
            const adjustedBottom = bounds.bottom - NEARBY_WORDS_MARGIN.BOTTOM;

            // Check that the first 3 points are all visible
            for (let i = 0; i < 3; i++) {
                const point = word.path[i];
                const absoluteX = chunkX + point.x;
                const absoluteY = chunkY + point.y;

                if (
                    absoluteX < adjustedLeft ||
                    absoluteX > adjustedRight ||
                    absoluteY < adjustedTop ||
                    absoluteY > adjustedBottom
                ) {
                    return false;
                }
            }

            return true;
        },
        []
    );

    function parseChunkContent(mapChunk: MapChunk2): Chunk2 {
        const chunk = mapChunk.chunk;
        const chunkId = `x${chunk.x}y${chunk.y}`;
        const cells: any[] = [];

        let index = 0;
        for (let i = 0; i < mapChunk.chunk_row_size; i++) {
            for (let j = 0; j < mapChunk.chunk_row_size; j++) {
                const letter = chunk.content[index];
                index++;

                cells.push({
                    x: j,
                    y: i,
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

        const visibleWidth = visibleBounds.right - visibleBounds.left;
        const visibleHeight = visibleBounds.bottom - visibleBounds.top;
        const visibleLettersCount = Math.floor(visibleWidth * visibleHeight);

        if (visibleLettersCount < MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS) {
            dispatch(setWordsNearby([]));
            return;
        }

        const visibleNearbyWords = chunks.flatMap((chunk) =>
            chunk.nearby_words.filter(
                (word) =>
                    isWordVisible(chunk, word, visibleBounds) && !word.foundBy
            )
        );
        dispatch(setWordsNearby(visibleNearbyWords as any));
    }, [chunks, visibleBounds, viewport.scale, dispatch, isWordVisible]);

    const handleWordFound = useCallback(
        (chunkId: string, word: string) => {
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

    const handleSelectionStateChange = useCallback((selecting: boolean) => {
        setIsSelecting(selecting);
    }, []);

    useEffect(() => {
        if (!map_id || hasInitializedPositionRef.current) return;

        const initializePosition = async () => {
            const savedPosition = loadMapPosition(map_id);

            if (savedPosition) {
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
                }
            }

            hasInitializedPositionRef.current = true;
        };

        const timeoutId = setTimeout(initializePosition, 100);

        return () => clearTimeout(timeoutId);
    }, [map_id, handleNavigateToChunk, triggerGetChunkWithWords]);

    useEffect(() => {
        if (!map_id) return;

        const saveInterval = setInterval(() => {
            const coords = currentCoordinatesRef.current;
            saveMapPosition(map_id, coords.x, coords.y);
        }, 10000);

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
                            <Grid2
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
            {wordSelectMode && <WordSelectModeBorders gameType="curved" />}
            <Header mapId={map_id} gameType="curved" />
            <Footer
                mapId={map_id!}
                onNavigateToChunk={handleNavigateToChunk}
                gameType="curved"
            />

            <WordFoundPopup
                isOpen={isWordFoundPopupOpen}
                onClose={handlePopupClose}
                foundWord={foundWord}
                onLoginClick={handleLoginClick}
            />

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

export default Game2;
