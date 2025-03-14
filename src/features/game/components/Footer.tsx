import { updateWordSelectMode } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { HandIcon, Move } from "lucide-react";
import NearbyWords from "./NearbyWords";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const Footer = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, coordinates, wordsNearby, nearbyWordsExpanded } =
        useAppSelector((state) => state.main);

    const toggleWordSelectMode = () => {
        dispatch(updateWordSelectMode(!wordSelectMode));
    };

    return (
        <footer
            className={cn(
                "absolute bottom-0 left-0 z-10 flex w-full p-2 backdrop-blur-sm dark:bg-black/10 bg-white/75 transition-all duration-300 ease-in-out",
                nearbyWordsExpanded ? "h-[200px]" : "h-[75px]"
            )}
        >
            <motion.button
                className="absolute z-10 p-3 text-white rounded-full cursor-pointer bottom-2 left-2 bg-accent/75 active:bg-accent"
                onClick={toggleWordSelectMode}
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
                layout
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={wordSelectMode ? "move" : "hand"}
                        initial={{ rotate: -30, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 30, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {wordSelectMode ? (
                            <Move size={36} />
                        ) : (
                            <HandIcon size={36} />
                        )}
                    </motion.div>
                </AnimatePresence>
            </motion.button>

            <div className="relative w-full">
                <AnimatePresence>
                    {wordSelectMode && (
                        <motion.div
                            className="absolute px-2 py-1 z-10 text-white text-sm bg-accent font-semibold rounded-full h-fit top-0 left-[50%] -translate-x-1/2"
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            transition={{
                                type: "spring",
                                stiffness: 500,
                                damping: 30,
                            }}
                        >
                            Word selection mode
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.div
                    className="absolute top-0 right-0 z-10 p-2 text-xs rounded-lg dark:text-white text-black/75"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <motion.span
                        key={`${coordinates.x}-${coordinates.y}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                    >
                        ({coordinates.x}, {coordinates.y})
                    </motion.span>
                </motion.div>

                <NearbyWords wordsNearby={wordsNearby} />
            </div>
        </footer>
    );
};

export default Footer;
