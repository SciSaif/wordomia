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
import { useCallback, useEffect, useRef, useState } from "react";
import Grid2 from "./components/Grid2";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
    setWordsNearby,
    updateCoordinates,
    updateViewport,
} from "../../redux/features/slices/mainSlice";
import {
    MapChunk2,
    NearbyWord2,
    Chunk2,
    useLazyGetMapChunk2Query,
    useLazyGetChunkWithUnfoundWords2Query,
} from "../../redux/features/apis/mapApi2";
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
import {
    generateBorderChunk2,
    calculateMapChunkBoundaries,
    isBorderChunk,
} from "../../utils/borderChunkUtils";
import {
    hasSeenInstructions,
    markInstructionsSeen,
} from "../../utils/instructionsStorage";

type VisibleBounds = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

const Game2 = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, viewport, showGrid } = useAppSelector(
        (state) => state.main
    );
    const { user } = useAppSelector((state) => state.user);
    const [chunks, setChunks] = useState<Chunk2[]>([]);
    const chunksRef = useRef<Chunk2[]>([]);
    const transformRef = useRef<ReactZoomPanPinchRef>(null);
    const [mapSize, setMapSize] = useState<number | null>(null);
    const mapSizeSetRef = useRef(false);

    const [mapBoundaries, setMapBoundaries] = useState<ReturnType<
        typeof calculateMapChunkBoundaries
    > | null>(null);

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

    const [visibleBounds, setVisibleBounds] = useState<VisibleBounds>({
        left: 0,
        top: 0,
        right: window.innerWidth / CELL_SIZE,
        bottom: window.innerHeight / CELL_SIZE,
    });

    const { map_id: map_id_from_params } = useParams<{ map_id: string }>();
    const [searchParams] = useSearchParams();

    const map_id = map_id_from_params;

    const showAnswers =
        user?.role === "admin" && searchParams.get("showAnswers") === "true";

    const [triggerGetMapChunk] = useLazyGetMapChunk2Query();
    const [triggerGetChunkWithWords] = useLazyGetChunkWithUnfoundWords2Query();

    const hasInitializedPositionRef = useRef(false);
    const currentCoordinatesRef = useRef({ x: 0, y: 0 });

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

    const fetchChunk = useCallback(
        async (x: number, y: number, chunkId: string) => {
            try {
                if (!map_id) return;
                const data: MapChunk2 = await triggerGetMapChunk(
                    {
                        x,
                        y,
                        map_id,
                    },
                    true
                ).unwrap();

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

            const x_grid_left = -positionX / cellSizeScaled;
            const y_grid_top = -positionY / cellSizeScaled;
            const x_grid_right = (viewportWidth - positionX) / cellSizeScaled;
            const y_grid_bottom = (viewportHeight - positionY) / cellSizeScaled;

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

            currentCoordinatesRef.current = newCoords;

            setVisibleBounds({
                left: x_grid_left,
                top: y_grid_top,
                right: x_grid_right,
                bottom: y_grid_bottom,
            });

            const bufferChunks = 0;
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

            let boundaries: ReturnType<
                typeof calculateMapChunkBoundaries
            > | null = null;
            if (mapSize) {
                boundaries = calculateMapChunkBoundaries(mapSize);
                setMapBoundaries(boundaries);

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

                        const isBorder = isBorderChunk(
                            chunkX,
                            chunkY,
                            boundaries
                        );

                        if (isBorder) {
                            const chunkId = `x${chunkXCoord}y${chunkYCoord}`;
                            borderChunkIds.add(chunkId);
                            visibleChunkIds.add(chunkId);

                            if (
                                !chunksRef.current.some(
                                    (chunk) => chunk.id === chunkId
                                )
                            ) {
                                const borderChunk = generateBorderChunk2(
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

            for (let chunkX = chunk_x_min; chunkX <= chunk_x_max; chunkX++) {
                for (
                    let chunkY = chunk_y_min;
                    chunkY <= chunk_y_max;
                    chunkY++
                ) {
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

                    if (borderChunkIds.has(chunkId)) continue;

                    visibleChunkIds.add(chunkId);

                    if (
                        !chunksRef.current.some((chunk) => chunk.id === chunkId)
                    ) {
                        fetchChunk(chunkXCoord, chunkYCoord, chunkId);
                    }
                }
            }

            setChunks((prevChunks) => {
                if (isSelecting) {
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
        (chunk: Chunk2, word: NearbyWord2, bounds: VisibleBounds) => {
            // For path-based words, check if any point in the path is visible
            const chunkX = chunk.x;
            const chunkY = chunk.y;

            const adjustedLeft = bounds.left + NEARBY_WORDS_MARGIN.LEFT;
            const adjustedRight = bounds.right - NEARBY_WORDS_MARGIN.RIGHT;
            const adjustedTop = bounds.top + NEARBY_WORDS_MARGIN.TOP;
            const adjustedBottom = bounds.bottom - NEARBY_WORDS_MARGIN.BOTTOM;

            // Check first few points of the path
            const pointsToCheck = Math.min(4, word.path.length);
            for (let i = 0; i < pointsToCheck; i++) {
                const point = word.path[i];
                const absoluteX = chunkX + point.x;
                const absoluteY = chunkY + point.y;

                if (
                    absoluteX >= adjustedLeft &&
                    absoluteX <= adjustedRight &&
                    absoluteY >= adjustedTop &&
                    absoluteY <= adjustedBottom
                ) {
                    return true;
                }
            }

            return false;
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

    const handleNavigateToChunk = useCallback(
        (x: number, y: number) => {
            if (!transformRef.current) return;

            const targetX = x * CELL_SIZE;
            const targetY = y * CELL_SIZE;

            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            const scale = 0.9;

            const positionX = -targetX * scale + viewportWidth / 2;
            const positionY = -targetY * scale + viewportHeight / 2;

            transformRef.current.setTransform(positionX, positionY, scale, 500);

            setTimeout(() => {
                const mockRef = {
                    state: {
                        positionX,
                        positionY,
                        scale,
                    },
                } as ReactZoomPanPinchRef;

                handleViewChange(mockRef);
            }, 600);
        },
        [handleViewChange]
    );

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
            {wordSelectMode && <WordSelectModeBorders />}
            <Header mapId={map_id} />
            <Footer mapId={map_id!} onNavigateToChunk={handleNavigateToChunk} gameType="curved" />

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
