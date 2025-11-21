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
    gameType?: "curved" | string;
};

const Footer = ({ mapId, onNavigateToChunk, gameType }: FooterProps) => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, coordinates, wordsNearby, nearbyWordsExpanded } =
        useAppSelector((state) => state.main);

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
                gameType={gameType}
            />
        </footer>
    );
};

export default React.memo(Footer);
