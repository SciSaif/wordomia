import { cn } from "@/lib/utils";
import { NearbyWord } from "@/redux/features/apis/mapApi";
import { setNearbyExpanded } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { motion, AnimatePresence } from "framer-motion";

type NearbyWordsProps = {
    wordsNearby: NearbyWord[];
};

const NearbyWords = ({ wordsNearby }: NearbyWordsProps) => {
    const dispatch = useAppDispatch();

    const { nearbyWordsExpanded, wordSelectMode } = useAppSelector(
        (state) => state.main
    );

    const toggleExpand = () => {
        // setExpanded(!expanded);
        dispatch(setNearbyExpanded(!nearbyWordsExpanded));
    };

    return (
        <div
            className={` pl-[70px] h-full flex-col flex 
                        justify-center  text-black w-full 
                         cursor-pointer
                     `}
            onClick={toggleExpand}
        >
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
        </div>
    );
};

export default NearbyWords;
