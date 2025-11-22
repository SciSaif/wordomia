import React, { useState, useEffect } from "react";
import { updateWordSelectMode } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { HandIcon, Move, MapPin } from "lucide-react";
import NearbyWords from "./NearbyWords";
import CoordinateNavigationDialog from "./CoordinateNavigationDialog";
import { motion, AnimatePresence } from "framer-motion";
import { setNearbyExpanded } from "@/redux/features/slices/mainSlice";
import { cn } from "@/lib/utils";

type FooterProps = {
    mapId: string;
    onNavigateToChunk: (x: number, y: number) => void;
    gameType?: "classic" | "curved";
};

const Footer = ({
    mapId,
    onNavigateToChunk,
    gameType = "classic",
}: FooterProps) => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, coordinates, wordsNearby, nearbyWordsExpanded } =
        useAppSelector((state) => state.main);
    const [showCoordinateDialog, setShowCoordinateDialog] = useState(false);
    const [showModeBadge, setShowModeBadge] = useState(false);

    // --- THEME CONFIGURATION ---
    const THEME = {
        classic: {
            buttonActive:
                "bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 shadow-[0_0_20px_rgba(168,85,247,0.6)] border-white/20",
            toastBg: "bg-fuchsia-600 shadow-[0_0_15px_rgba(168,85,247,0.5)]",
            toastArrow: "bg-fuchsia-600",
        },
        curved: {
            buttonActive:
                "bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-500 shadow-[0_0_20px_rgba(6,182,212,0.6)] border-white/20",
            toastBg: "bg-cyan-600 shadow-[0_0_15px_rgba(6,182,212,0.5)]",
            toastArrow: "bg-cyan-600",
        },
    };

    const activeTheme = THEME[gameType] || THEME.classic;
    // ---------------------------

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (wordSelectMode) {
            setShowModeBadge(true);
            timer = setTimeout(() => setShowModeBadge(false), 10000);
        } else {
            setShowModeBadge(false);
        }
        return () => clearTimeout(timer);
    }, [wordSelectMode]);

    const toggleWordSelectMode = (e: React.MouseEvent) => {
        e.stopPropagation();
        dispatch(updateWordSelectMode(!wordSelectMode));
    };

    const handleLeftAreaClick = () => {
        if (wordsNearby.length > 0)
            dispatch(setNearbyExpanded(!nearbyWordsExpanded));
    };

    return (
        <>
            <footer className="flex fixed right-0 left-0 bottom-4 z-40 justify-center px-2 pointer-events-none">
                <motion.div
                    layout
                    className="relative pointer-events-auto flex items-end w-full max-w-3xl rounded-[1.75rem] bg-gradient-to-b from-slate-900/50 to-slate-950/70 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] p-1.5 pl-4 gap-3"
                >
                    {/* 10-SECOND NOTIFICATION PILL */}
                    <AnimatePresence>
                        {showModeBadge && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 5, scale: 0.9 }}
                                className={cn(
                                    "absolute bottom-full right-0 mb-3 mr-1 px-3 py-1.5 text-white text-xs font-bold rounded-full border border-white/20 whitespace-nowrap z-50 pointer-events-none flex items-center gap-2",
                                    activeTheme.toastBg
                                )}
                            >
                                <span className="flex relative w-2 h-2">
                                    <span className="inline-flex absolute w-full h-full bg-white rounded-full opacity-75 animate-ping"></span>
                                    <span className="inline-flex relative w-2 h-2 bg-white rounded-full"></span>
                                </span>
                                Word Selection Mode
                                <div
                                    className={cn(
                                        "absolute -bottom-1 right-6 w-2 h-2 rotate-45 border-b border-r border-white/20",
                                        activeTheme.toastArrow
                                    )}
                                ></div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div
                        className="flex flex-col flex-1 min-w-0 mb-1.5 cursor-pointer"
                        onClick={handleLeftAreaClick}
                    >
                        <div className="flex items-center gap-3 pb-0.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowCoordinateDialog(true);
                                }}
                                className="flex gap-1 items-center transition-colors text-slate-400 hover:text-white"
                            >
                                <MapPin size={10} />
                                <span>
                                    {coordinates.x}, {coordinates.y}
                                </span>
                            </button>
                            <span className="w-px h-2 bg-white/10" />
                            <span>Nearby</span>
                        </div>

                        {/* Pass gameType to NearbyWords */}
                        <NearbyWords
                            wordsNearby={wordsNearby}
                            mapId={mapId}
                            onNavigateToChunk={onNavigateToChunk}
                            gameType={gameType}
                        />
                    </div>

                    <motion.button
                        className={cn(
                            "shrink-0 flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 z-10",
                            wordSelectMode
                                ? activeTheme.buttonActive
                                : "bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-white/10"
                        )}
                        onClick={toggleWordSelectMode}
                        whileTap={{ scale: 0.9 }}
                        whileHover={{ scale: 1.05 }}
                        layout="position"
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={wordSelectMode ? "move" : "hand"}
                                initial={{
                                    rotate: -45,
                                    opacity: 0,
                                    scale: 0.5,
                                }}
                                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                                exit={{ rotate: 45, opacity: 0, scale: 0.5 }}
                                transition={{ duration: 0.2 }}
                            >
                                {wordSelectMode ? (
                                    <Move size={24} className="text-white" />
                                ) : (
                                    <HandIcon size={24} />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </motion.button>
                </motion.div>
            </footer>

            <CoordinateNavigationDialog
                open={showCoordinateDialog}
                onOpenChange={setShowCoordinateDialog}
                mapId={mapId}
                currentCoordinates={coordinates}
                onNavigate={onNavigateToChunk}
                gameType={gameType}
            />
        </>
    );
};

export default React.memo(Footer);
