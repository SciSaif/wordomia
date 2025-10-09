import { cn } from "@/lib/utils";
import { NearbyWord } from "@/redux/features/apis/mapApi";
import { setNearbyExpanded } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { motion, AnimatePresence } from "framer-motion";
import { CELL_SIZE } from "@/settings";

type NearbyWordsProps = {
    wordsNearby: NearbyWord[];
};

// Minimum visible letters threshold (should match Game.tsx constant)
const MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS = 200;

const NearbyWords = ({ wordsNearby }: NearbyWordsProps) => {
    const dispatch = useAppDispatch();

    const { nearbyWordsExpanded, wordSelectMode, viewport } = useAppSelector(
        (state) => state.main
    );

    // Calculate visible letters to determine if we should show zoom message
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const cellSizeScaled = CELL_SIZE * viewport.scale;
    const visibleWidth = viewportWidth / cellSizeScaled;
    const visibleHeight = viewportHeight / cellSizeScaled;
    const visibleLettersCount = Math.floor(visibleWidth * visibleHeight);

    const isTooZoomedIn =
        visibleLettersCount < MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS;

    const toggleExpand = () => {
        // setExpanded(!expanded);
        dispatch(setNearbyExpanded(!nearbyWordsExpanded));
    };

    return (
        <div
            className={` pl-[70px] h-full flex-col flex 
                        justify-center  text-black w-full 
                         ${isTooZoomedIn ? "" : "cursor-pointer"}
                     `}
            onClick={isTooZoomedIn ? undefined : toggleExpand}
        >
            {isTooZoomedIn ? (
                <p
                    className={cn(
                        "p-1 text-xs rounded-full dark:text-white text-black/75 w-fit whitespace-nowrap",
                        wordSelectMode && "opacity-0"
                    )}
                >
                    Zoom out to see nearby words
                </p>
            ) : (
                <>
                    <p
                        className={cn(
                            "p-1 text-xs rounded-full dark:text-white text-black/75 w-fit whitespace-nowrap",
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
                                   ? "flex flex-wrap gap-2 p-2 overflow-y-auto max-h-[160px]"
                                   : "flex gap-2 p-1 overflow-hidden whitespace-nowrap "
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
                                className="flex-shrink-0 text-xs rounded-full dark:text-white text-black/75 w-fit"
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
