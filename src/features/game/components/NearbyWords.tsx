import React, { useState, useMemo, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
    NearbyWord,
    useLazyGetChunkWithUnfoundWordsQuery,
} from "@/redux/features/apis/mapApi";
import {
    useLazyGetChunkWithUnfoundWords2Query,
} from "@/redux/features/apis/mapApi2";
import { useAppSelector } from "@/redux/hooks";
import { motion } from "framer-motion";
import { CELL_SIZE, MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS } from "@/settings";
import { Loader2, ChevronUp, ZoomIn } from "lucide-react";

const WORD_VARIANTS = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
};

type NearbyWordsProps = {
    wordsNearby: NearbyWord[];
    mapId: string;
    onNavigateToChunk: (x: number, y: number) => void;
    gameType?: "classic" | "curved"; // Add Prop
};

const NearbyWords = ({
    wordsNearby,
    mapId,
    onNavigateToChunk,
    gameType = "classic",
}: NearbyWordsProps) => {
    const [isLoadingChunk, setIsLoadingChunk] = useState(false);
    const [isMapComplete, setIsMapComplete] = useState(false);

    const { nearbyWordsExpanded, viewport } = useAppSelector(
        (state) => state.main
    );
    const [triggerGetChunkWithWords] = useLazyGetChunkWithUnfoundWordsQuery();
    const [triggerGetChunkWithWords2] = useLazyGetChunkWithUnfoundWords2Query();
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // THEME CONFIGURATION
    const linkColor =
        gameType === "curved"
            ? "text-cyan-400 group-hover:text-cyan-300"
            : "text-purple-400 group-hover:text-purple-300";

    useEffect(() => {
        if (scrollContainerRef.current)
            scrollContainerRef.current.scrollTop = 0;
    }, [nearbyWordsExpanded]);

    // Reset isMapComplete when wordsNearby changes (new words found or navigation)
    useEffect(() => {
        if (wordsNearby.length > 0) {
            setIsMapComplete(false);
        }
    }, [wordsNearby.length]);

    const isTooZoomedIn = useMemo(() => {
        const visibleLettersCount = Math.floor(
            (window.innerWidth / (CELL_SIZE * viewport.scale)) *
                (window.innerHeight / (CELL_SIZE * viewport.scale))
        );
        return visibleLettersCount < MIN_VISIBLE_LETTERS_FOR_NEARBY_WORDS;
    }, [viewport.scale]);

    const handleFindWords = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsLoadingChunk(true);
        try {
            const result =
                gameType === "curved"
                    ? await triggerGetChunkWithWords2({
                          map_id: mapId,
                      }).unwrap()
                    : await triggerGetChunkWithWords({
                          map_id: mapId,
                      }).unwrap();
            if (result.isMapComplete) setIsMapComplete(true);
            else if (result.x !== null && result.y !== null)
                onNavigateToChunk(result.x, result.y);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoadingChunk(false);
        }
    };

    const showZoomMessage = isTooZoomedIn;
    const showEmptyMessage = !isTooZoomedIn && wordsNearby.length === 0;
    const showWords = !isTooZoomedIn && wordsNearby.length > 0;

    return (
        <motion.div
            layout
            className={cn(
                "relative w-full overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1.0)]",
                nearbyWordsExpanded ? "h-[180px]" : "h-[28px]"
            )}
        >
            {showZoomMessage && (
                <div className="flex gap-2 items-center h-full text-xs text-slate-400">
                    <ZoomIn size={12} />
                    <span>Zoom out for hints</span>
                </div>
            )}

            {isMapComplete && (
                <div className="flex items-center h-full text-sm font-bold text-green-400 animate-pulse">
                    🎉 Solved!
                </div>
            )}

            {showEmptyMessage && !isMapComplete && (
                <button
                    onClick={handleFindWords}
                    disabled={isLoadingChunk}
                    className="flex gap-2 items-center h-full text-sm text-left transition-colors group text-slate-300 hover:text-white"
                >
                    {isLoadingChunk ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                        <span className="truncate">
                            No words here.
                            <span
                                className={cn(
                                    "ml-1 font-medium transition-colors hover:underline",
                                    linkColor
                                )}
                            >
                                Find others?
                            </span>
                        </span>
                    )}
                </button>
            )}

            {showWords && (
                <div
                    ref={scrollContainerRef}
                    className={cn(
                        "w-full h-full transition-all duration-300 scrollbar-hide",
                        nearbyWordsExpanded
                            ? "flex overflow-y-auto flex-wrap gap-2 content-start pt-1"
                            : "flex overflow-hidden gap-2 items-center whitespace-nowrap mask-linear-fade"
                    )}
                >
                    {wordsNearby.map((data, i) => (
                        <motion.span
                            key={`${data.word}-${i}`}
                            variants={WORD_VARIANTS}
                            initial="visible"
                            animate="visible"
                            className={cn(
                                "text-sm font-medium transition-colors duration-200",
                                nearbyWordsExpanded
                                    ? "px-2.5 py-1 rounded-lg bg-white/5 text-slate-200 border border-white/10"
                                    : "text-slate-300 bg-transparent px-0 py-0 border-0"
                            )}
                        >
                            {data.word}
                            {!nearbyWordsExpanded &&
                                i < wordsNearby.length - 1 && (
                                    <span className="ml-2 text-slate-600/50">
                                        |
                                    </span>
                                )}
                        </motion.span>
                    ))}
                </div>
            )}

            {showWords && (
                <div
                    className={cn(
                        "absolute top-0 right-0 transition-opacity duration-300 pointer-events-none",
                        nearbyWordsExpanded ? "top-2 opacity-100" : "opacity-0"
                    )}
                >
                    <ChevronUp
                        size={14}
                        className="rotate-180 text-slate-500"
                    />
                </div>
            )}
        </motion.div>
    );
};

export default React.memo(NearbyWords);
