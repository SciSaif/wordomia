import React, { useState } from "react";
import { updateWordSelectMode } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { HandIcon, Move, Info } from "lucide-react";
import NearbyWords from "./NearbyWords";
import CoordinateNavigationDialog from "./CoordinateNavigationDialog";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

type FooterProps = {
    mapId: string;
    onNavigateToChunk: (x: number, y: number) => void;
};

const Footer = ({ mapId, onNavigateToChunk }: FooterProps) => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, coordinates, wordsNearby, nearbyWordsExpanded } =
        useAppSelector((state) => state.main);

    const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
    const [showCoordinateDialog, setShowCoordinateDialog] = useState(false);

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
                    <motion.button
                        key={`${coordinates.x}-${coordinates.y}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setShowCoordinateDialog(true)}
                        className="px-2 py-1 rounded transition-colors cursor-pointer hover:bg-black/10 dark:hover:bg-white/10"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        ({coordinates.x}, {coordinates.y})
                    </motion.button>

                    {/* Controls info button - Desktop only */}
                    <motion.button
                        className="hidden relative p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 md:block"
                        onClick={() => setShowKeyboardHelp(!showKeyboardHelp)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Info size={16} />
                    </motion.button>

                    {/* Controls info popup */}
                    <AnimatePresence>
                        {showKeyboardHelp && (
                            <motion.div
                                className="absolute bottom-full right-0 mb-2 p-4 bg-black/95 dark:bg-white/95 text-white dark:text-black rounded-xl shadow-2xl min-w-[280px] border border-white/10 dark:border-black/10"
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                transition={{ duration: 0.2 }}
                            >
                                <div className="space-y-3 text-xs">
                                    {/* Keyboard Controls Section */}
                                    <div>
                                        <div className="mb-2 text-sm font-bold tracking-tight">
                                            ⌨️ Keyboard Controls
                                        </div>
                                        {!wordSelectMode ? (
                                            <div className="space-y-1.5">
                                                <div className="flex gap-2 items-center tracking-tight">
                                                    <span className="px-1.5 py-0.5 font-mono text-[10px] bg-white/20 dark:bg-black/20 rounded min-w-[60px] text-center">
                                                        WASD
                                                    </span>
                                                    <span className="text-white/80 dark:text-black/70">
                                                        Move around
                                                    </span>
                                                </div>
                                                <div className="flex gap-2 items-center tracking-tight">
                                                    <span className="px-1.5 py-0.5 font-mono text-[10px] bg-white/20 dark:bg-black/20 rounded min-w-[60px] text-center">
                                                        Arrows
                                                    </span>
                                                    <span className="text-white/80 dark:text-black/70">
                                                        Move around
                                                    </span>
                                                </div>
                                                <div className="flex gap-2 items-center tracking-tight">
                                                    <span className="px-1.5 py-0.5 font-mono text-[10px] bg-white/20 dark:bg-black/20 rounded min-w-[60px] text-center">
                                                        E/Q
                                                    </span>
                                                    <span className="text-white/80 dark:text-black/70">
                                                        Zoom in/out
                                                    </span>
                                                </div>
                                                <div className="flex gap-2 items-center tracking-tight">
                                                    <span className="px-1.5 py-0.5 font-mono text-[10px] bg-white/20 dark:bg-black/20 rounded min-w-[60px] text-center">
                                                        R
                                                    </span>
                                                    <span className="text-white/80 dark:text-black/70">
                                                        Reset view
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="tracking-tight text-yellow-300 dark:text-yellow-600 text-[11px] italic">
                                                Keyboard controls disabled in
                                                word selection mode
                                            </div>
                                        )}
                                    </div>

                                    {/* Divider */}
                                    <div className="border-t border-white/20 dark:border-black/20"></div>

                                    {/* Mouse Controls Section */}
                                    <div>
                                        <div className="mb-2 text-sm font-bold tracking-tight">
                                            🖱️ Mouse Controls
                                        </div>
                                        <div className="space-y-1.5">
                                            <div className="flex gap-2 items-center tracking-tight">
                                                <span className="px-1.5 py-0.5 font-mono text-[10px] bg-white/20 dark:bg-black/20 rounded min-w-[60px] text-center">
                                                    Right Drag
                                                </span>
                                                <span className="text-white/80 dark:text-black/70">
                                                    Pan around
                                                </span>
                                            </div>
                                            <div className="flex gap-2 items-center tracking-tight">
                                                <span className="px-1.5 py-0.5 font-mono text-[10px] bg-white/20 dark:bg-black/20 rounded min-w-[60px] text-center">
                                                    Wheel
                                                </span>
                                                <span className="text-white/80 dark:text-black/70">
                                                    Zoom in/out
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                <NearbyWords
                    wordsNearby={wordsNearby}
                    mapId={mapId}
                    onNavigateToChunk={onNavigateToChunk}
                />
            </div>

            <CoordinateNavigationDialog
                open={showCoordinateDialog}
                onOpenChange={setShowCoordinateDialog}
                mapId={mapId}
                currentCoordinates={coordinates}
                onNavigate={onNavigateToChunk}
            />
        </footer>
    );
};

export default React.memo(Footer);
