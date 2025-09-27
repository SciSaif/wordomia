import { updateWordSelectMode } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { HandIcon, Move, Keyboard } from "lucide-react";
import NearbyWords from "./NearbyWords";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const Footer = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, coordinates, wordsNearby, nearbyWordsExpanded } =
        useAppSelector((state) => state.main);

    const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);

    const toggleWordSelectMode = () => {
        dispatch(updateWordSelectMode(!wordSelectMode));
    };

    return (
        <footer
            className={cn(
                "flex absolute bottom-0 left-0 z-10 p-2 w-full backdrop-blur-sm transition-all duration-300 ease-in-out dark:bg-black/10 bg-white/75",
                nearbyWordsExpanded ? "h-[200px]" : "h-[75px]"
            )}
        >
            <motion.button
                className="absolute bottom-2 left-2 z-10 p-3 text-white rounded-full cursor-pointer bg-accent/75 active:bg-accent"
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
                {wordSelectMode && (
                    <motion.div
                        className="absolute px-2 py-1 z-10 text-white text-sm bg-accent font-semibold rounded-full h-fit top-0 left-[50%]  -translate-x-1/2 "
                        initial={{ y: -20, x: -0, opacity: 0 }}
                        animate={{ y: 0, x: -70, opacity: 1 }}
                        exit={{ y: -20, x: -0, opacity: 0 }}
                        transition={{
                            type: "spring",
                            stiffness: 500,
                            damping: 30,
                        }}
                    >
                        Word selection mode
                    </motion.div>
                )}

                <motion.div
                    className="flex absolute top-0 right-0 z-10 gap-2 items-center p-2 text-xs rounded-lg dark:text-white text-black/75"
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

                    {/* Keyboard help button - Desktop only */}
                    <motion.button
                        className="hidden relative p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 md:block"
                        onClick={() => setShowKeyboardHelp(!showKeyboardHelp)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Keyboard size={14} />
                    </motion.button>

                    {/* Keyboard help popup */}
                    <AnimatePresence>
                        {showKeyboardHelp && (
                            <motion.div
                                className="absolute bottom-full right-0 mb-2 p-3 bg-black/90 dark:bg-white/90 text-white dark:text-black rounded-lg shadow-lg min-w-[200px]"
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                transition={{ duration: 0.2 }}
                            >
                                <div className="space-y-1 text-xs">
                                    <div className="mb-2 font-semibold tracking-tight">
                                        Keyboard Controls:
                                    </div>
                                    {!wordSelectMode ? (
                                        <>
                                            <div className="tracking-tight">
                                                <span className="px-1 font-mono bg-gray-200 rounded dark:bg-gray-700">
                                                    WASD
                                                </span>{" "}
                                                or{" "}
                                                <span className="px-1 font-mono bg-gray-200 rounded dark:bg-gray-700">
                                                    Arrow Keys
                                                </span>{" "}
                                                - Move
                                            </div>
                                            <div className="tracking-tight">
                                                <span className="px-1 font-mono bg-gray-200 rounded dark:bg-gray-700">
                                                    +/-
                                                </span>{" "}
                                                - Zoom in/out
                                            </div>
                                            <div className="tracking-tight">
                                                <span className="px-1 font-mono bg-gray-200 rounded dark:bg-gray-700">
                                                    R
                                                </span>{" "}
                                                - Reset view
                                            </div>
                                        </>
                                    ) : (
                                        <div className="tracking-tight text-yellow-200 dark:text-yellow-600">
                                            Keyboard controls disabled in word
                                            selection mode
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                <NearbyWords wordsNearby={wordsNearby} />
            </div>
        </footer>
    );
};

export default Footer;
