import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Target,
    TrendingUp,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Map {
    map_id: string;
    map_name?: string;
    map_description?: string;
    category?: string;
    game_type?: "curved" | string;
    publishedAt?: string;
    endedAt?: string;
    stats: {
        totalWords: number;
        foundWords: number;
    };
}

interface MapCarouselProps {
    maps: Map[];
}

const MapCarousel: React.FC<MapCarouselProps> = ({ maps }) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const [touchStart, setTouchStart] = useState(0);

    const checkScrollability = () => {
        const container = scrollContainerRef.current;
        if (!container) return;

        setCanScrollLeft(container.scrollLeft > 0);
        setCanScrollRight(
            container.scrollLeft <
                container.scrollWidth - container.clientWidth - 10
        );
    };

    useEffect(() => {
        checkScrollability();
        const container = scrollContainerRef.current;
        if (!container) return;

        container.addEventListener("scroll", checkScrollability);
        window.addEventListener("resize", checkScrollability);

        return () => {
            container.removeEventListener("scroll", checkScrollability);
            window.removeEventListener("resize", checkScrollability);
        };
    }, [maps]);

    const scroll = (direction: "left" | "right") => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const scrollAmount = 300;
        const targetScroll =
            direction === "left"
                ? container.scrollLeft - scrollAmount
                : container.scrollLeft + scrollAmount;

        container.scrollTo({
            left: targetScroll,
            behavior: "smooth",
        });
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        const container = scrollContainerRef.current;
        if (!container) return;

        setIsDragging(true);
        setStartX(e.pageX - container.offsetLeft);
        setScrollLeft(container.scrollLeft);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        const container = scrollContainerRef.current;
        if (!container) return;

        e.preventDefault();
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX) * 2;
        container.scrollLeft = scrollLeft - walk;
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        const container = scrollContainerRef.current;
        if (!container) return;
        setTouchStart(e.touches[0].pageX - container.offsetLeft);
        setScrollLeft(container.scrollLeft);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        const container = scrollContainerRef.current;
        if (!container) return;
        const x = e.touches[0].pageX - container.offsetLeft;
        const walk = (x - touchStart) * 2;
        container.scrollLeft = scrollLeft - walk;
    };

    const showArrows = maps.length > 2;

    return (
        <div className="flex overflow-visible relative justify-center w-full">
            {/* Scroll Buttons */}
            {showArrows && canScrollLeft && (
                <button
                    onClick={() => scroll("left")}
                    className="flex absolute left-0 top-1/2 z-20 justify-center items-center w-8 h-8 text-white bg-gradient-to-r rounded-full shadow-lg backdrop-blur-sm transition-transform -translate-y-1/2 from-purple-500/90 to-pink-500/90 hover:scale-110"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
            )}

            {showArrows && canScrollRight && (
                <button
                    onClick={() => scroll("right")}
                    className="flex absolute right-0 top-1/2 z-20 justify-center items-center w-8 h-8 text-white bg-gradient-to-r rounded-full shadow-lg backdrop-blur-sm transition-transform -translate-y-1/2 from-purple-500/90 to-pink-500/90 hover:scale-110"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            )}

            {/* Carousel Container */}
            <div
                ref={scrollContainerRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                className={cn(
                    "flex gap-3 overflow-x-auto overflow-y-visible py-4 px-4 scrollbar-hide",
                    isDragging && "cursor-grabbing",
                    !isDragging && "cursor-grab"
                )}
                style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    WebkitOverflowScrolling: "touch",
                    touchAction: "pan-x",
                }}
            >
                {maps.map((map, index) => {
                    const isCurved = map.game_type === "curved";

                    return (
                        <Link
                            key={map.map_id}
                            to={`/${isCurved ? "game2" : "game"}/${map.map_id}`}
                            className="relative flex-shrink-0 group"
                            style={{
                                transform: `perspective(1000px) rotateY(${
                                    index % 2 === 0 ? "-2deg" : "2deg"
                                })`,
                            }}
                        >
                            {/* BETA RIBBON */}
                            {isCurved && (
                                // Changed from -top-2/-right-2 to -top-1/-right-1 to pull it closer
                                <div className="overflow-hidden absolute -top-1 -right-1 z-30 w-24 h-24 pointer-events-none">
                                    {/* Shadow for depth */}
                                    <div className="absolute top-0 right-0 w-full h-full bg-transparent" />

                                    <div
                                        className="absolute top-[16px] -right-[28px] w-[120px] 
                                                    bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 
                                                    text-white text-[10px] font-extrabold tracking-widest uppercase text-center 
                                                    py-1 shadow-lg shadow-black/40 rotate-45 
                                                    border-y border-white/10 backdrop-blur-md"
                                    >
                                        BETA
                                    </div>
                                </div>
                            )}

                            <div className="relative w-[calc((100vw-2rem)/2-0.75rem)] sm:w-48 md:w-56 h-40 sm:h-44 p-3 sm:p-4 rounded-xl border backdrop-blur-md transition-all duration-300 bg-slate-800/60 border-slate-700/50 hover:bg-slate-800/80 hover:border-purple-500/50 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/20 flex flex-col overflow-hidden">
                                {/* Curved effect overlay */}
                                <div className="absolute inset-0 bg-gradient-to-br rounded-xl opacity-0 transition-opacity duration-300 from-purple-500/10 to-pink-500/10 group-hover:opacity-100" />

                                {/* Ended indicator */}
                                {map.endedAt && (
                                    <div
                                        className={cn(
                                            "flex absolute top-2 z-20 gap-1 items-center px-2 py-1 rounded-full border backdrop-blur-sm bg-green-500/90 border-green-400/50",
                                            // Move to left if ribbon exists, else keep right
                                            isCurved ? "left-2" : "right-2"
                                        )}
                                    >
                                        <CheckCircle2 className="w-3 h-3 text-white" />
                                        <span className="text-[10px] font-semibold tracking-tight text-white">
                                            Ended
                                        </span>
                                    </div>
                                )}

                                <div className="flex relative z-10 flex-col h-full">
                                    <h3
                                        className={cn(
                                            "mb-1.5 sm:mb-2 text-sm sm:text-base font-bold text-white transition-colors group-hover:text-purple-400 line-clamp-1",
                                            isCurved && "pr-6"
                                        )}
                                    >
                                        {map.map_name || map.map_id}
                                    </h3>
                                    {map.map_description && (
                                        <p className="mb-2 sm:mb-3 text-[10px] sm:text-xs tracking-tight text-slate-400 line-clamp-2 flex-shrink-0">
                                            {map.map_description}
                                        </p>
                                    )}

                                    {/* Stats */}
                                    <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3">
                                        <div className="flex items-center space-x-1.5 sm:space-x-2">
                                            <Target className="flex-shrink-0 w-3 h-3 text-green-400 sm:w-4 sm:h-4" />
                                            <div className="min-w-0">
                                                <p className="text-[10px] sm:text-xs tracking-tight text-slate-400">
                                                    Total
                                                </p>
                                                <p className="text-xs font-semibold text-white truncate sm:text-sm">
                                                    {map.stats.totalWords.toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-1.5 sm:space-x-2">
                                            <TrendingUp className="flex-shrink-0 w-3 h-3 text-purple-400 sm:w-4 sm:h-4" />
                                            <div className="min-w-0">
                                                <p className="text-[10px] sm:text-xs tracking-tight text-slate-400">
                                                    Found
                                                </p>
                                                <p className="text-xs font-semibold text-white truncate sm:text-sm">
                                                    {map.stats.foundWords.toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {map.category && (
                                        <div className="flex-shrink-0 pt-2 mt-auto border-t sm:pt-3 border-slate-700">
                                            <span className="text-[10px] sm:text-xs tracking-tight text-slate-500">
                                                {map.category}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default MapCarousel;
