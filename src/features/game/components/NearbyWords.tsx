import { cn } from "@/lib/utils";
import {
    NearbyWord,
    useLazyGetChunkWithUnfoundWordsQuery,
} from "@/redux/features/apis/mapApi";
import { setNearbyExpanded } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { motion, AnimatePresence } from "framer-motion";
import { CELL_SIZE, MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS } from "@/settings";
import { useState, useMemo } from "react";
import { Loader2 } from "lucide-react";

type NearbyWordsProps = {
    wordsNearby: NearbyWord[];
    mapId: string;
    onNavigateToChunk: (x: number, y: number) => void;
};

const NearbyWords = ({
    wordsNearby,
    mapId,
    onNavigateToChunk,
}: NearbyWordsProps) => {
    const dispatch = useAppDispatch();
    const [isLoadingChunk, setIsLoadingChunk] = useState(false);
    const [isMapComplete, setIsMapComplete] = useState(false);

    const { nearbyWordsExpanded, wordSelectMode, viewport } = useAppSelector(
        (state) => state.main
    );

    const [triggerGetChunkWithWords] = useLazyGetChunkWithUnfoundWordsQuery();

    // Calculate visible letters to determine if we should show zoom message
    // Memoized to avoid recalculating on every render
    const isTooZoomedIn = useMemo(() => {
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const cellSizeScaled = CELL_SIZE * viewport.scale;
        const visibleWidth = viewportWidth / cellSizeScaled;
        const visibleHeight = viewportHeight / cellSizeScaled;
        const visibleLettersCount = Math.floor(visibleWidth * visibleHeight);

        return visibleLettersCount < MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS;
    }, [viewport.scale]);

    const toggleExpand = () => {
        // setExpanded(!expanded);
        dispatch(setNearbyExpanded(!nearbyWordsExpanded));
    };

    const handleGoToNearbyWords = async (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent parent div click handler

        console.log("Button clicked! MapId:", mapId);

        setIsLoadingChunk(true);
        console.log("Fetching chunk with unfound words...");
        try {
            const result = await triggerGetChunkWithWords({
                map_id: mapId,
            }).unwrap();

            console.log("Result:", result);

            if (result.isMapComplete) {
                setIsMapComplete(true);
            } else if (result.x !== null && result.y !== null) {
                console.log("Navigating to chunk:", result.x, result.y);
                onNavigateToChunk(result.x, result.y);
            }
        } catch (error) {
            console.error("Error fetching chunk with unfound words:", error);
        } finally {
            setIsLoadingChunk(false);
        }
    };

    return (
        <div
            className={` pl-[70px] h-full flex-col flex 
                        justify-center  text-black w-full 
                         ${
                             isTooZoomedIn || wordsNearby.length === 0
                                 ? ""
                                 : "cursor-pointer"
                         }`}
            onClick={
                isTooZoomedIn || wordsNearby.length === 0
                    ? undefined
                    : toggleExpand
            }
        >
            {isTooZoomedIn ? (
                <p
                    className={cn(
                        "p-1 text-xs rounded-full dark:text-white text-black/75 w-fit whitespace-nowrap tracking-tight",
                        wordSelectMode && "opacity-0"
                    )}
                >
                    Zoom out to see nearby words
                </p>
            ) : isMapComplete ? (
                <motion.p
                    className={cn(
                        "p-2 text-sm font-semibold rounded-lg dark:text-white text-black bg-green-500/20 dark:bg-green-400/20 w-fit whitespace-nowrap tracking-tight",
                        wordSelectMode && "opacity-0"
                    )}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                >
                    🎉 This map is solved! Congratulations!
                </motion.p>
            ) : wordsNearby.length === 0 ? (
                <motion.button
                    className={cn(
                        "p-2 text-xs rounded-lg dark:text-white text-black/75 bg-accent/10 hover:bg-accent/20 transition-colors w-fit whitespace-nowrap tracking-tight flex items-center gap-2",
                        wordSelectMode && "opacity-0",
                        isLoadingChunk && "cursor-wait"
                    )}
                    onClick={handleGoToNearbyWords}
                    disabled={isLoadingChunk}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    {isLoadingChunk ? (
                        <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Finding words...
                        </>
                    ) : (
                        "No words nearby → Click to go to words"
                    )}
                </motion.button>
            ) : (
                <>
                    <p
                        className={cn(
                            "p-1 text-xs rounded-full dark:text-white text-black/75 w-fit whitespace-nowrap tracking-tight",
                            wordSelectMode && "opacity-0"
                        )}
                    >
                        Words Nearby:{" "}
                        {nearbyWordsExpanded
                            ? "(click to collapse)"
                            : "(click to expand)"}
                    </p>

                    <div
                        className={`transition-all duration-300 ease-in-out 
                           ${
                               nearbyWordsExpanded
                                   ? "flex overflow-y-auto flex-wrap gap-2 p-2 max-h-[160px]"
                                   : "flex overflow-hidden gap-2 p-1 whitespace-nowrap"
                           }`}
                    >
                        {/* <AnimatePresence mode="popLayout"> */}
                        {wordsNearby.map((data, index) => (
                            <motion.div
                                key={`${data.word}-${index}`}
                                variants={{
                                    initial: { opacity: 0, scale: 0.8, y: 10 },
                                    animate: {
                                        opacity: 1,
                                        scale: 1,
                                        y: 0,
                                        transition: {
                                            type: "spring",
                                            stiffness: 200,
                                            damping: 15,
                                        },
                                    },
                                    exit: {
                                        opacity: 0,
                                        scale: 0.8,
                                        y: -10,
                                        transition: { duration: 0.2 },
                                    },
                                }}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                                layout
                                className="flex-shrink-0 text-xs tracking-tight rounded-full dark:text-white text-black/75 w-fit"
                            >
                                {data.word}
                            </motion.div>
                        ))}
                        {/* </AnimatePresence> */}
                    </div>
                </>
            )}
        </div>
    );
};

export default NearbyWords;
