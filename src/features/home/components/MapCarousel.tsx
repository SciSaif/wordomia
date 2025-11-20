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

                            <div className="relative w-[calc((100vw-2rem)/2-0.75rem)] sm:w-48 md:w-56 h-48 sm:h-38 p-[2px] rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] group overflow-hidden">
                                {/* Gradient Border Background */}
                                <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-600 to-slate-700 group-hover:from-purple-500 group-hover:via-pink-500 group-hover:to-orange-500 transition-all duration-500" />
                                
                                {/* Inner Content */}
                                <div className="relative h-full w-full bg-slate-900/90 backdrop-blur-xl rounded-2xl p-3 sm:p-4 flex flex-col overflow-hidden">
                                    {/* Curved effect overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                                    {/* Ended indicator */}
                                    {map.endedAt && (
                                        <div
                                            className={cn(
                                                "flex absolute top-2 z-20 gap-1 items-center px-2 py-1 rounded-full border backdrop-blur-sm bg-green-500/90 border-green-400/50 shadow-lg shadow-green-900/20",
                                                isCurved ? "left-2" : "right-2"
                                            )}
                                        >
                                            <CheckCircle2 className="w-3 h-3 text-white" />
                                            <span className="text-[10px] font-bold tracking-tight text-white uppercase">
                                                Ended
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex relative z-10 flex-col h-full">
                                        <h3
                                            className={cn(
                                                "mb-1 text-sm sm:text-base font-black text-white tracking-wide transition-colors group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 line-clamp-2 leading-tight",
                                                isCurved && "pr-6"
                                            )}
                                            title={map.map_name || map.map_id}
                                        >
                                            {map.map_name || map.map_id}
                                        </h3>
                                        {map.map_description && (
                                            <p className="mb-2 text-[10px] sm:text-xs font-medium text-slate-400 line-clamp-3 flex-shrink-0">
                                                {map.map_description}
                                            </p>
                                        )}

                                        {map.category && (
                                            <div className="flex-shrink-0 mb-2">
                                                <span className="inline-block px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-bold tracking-wider text-slate-400 uppercase truncate max-w-full">
                                                    {map.category}
                                                </span>
                                            </div>
                                        )}

                                        {/* Stats - Compacted for Mobile (1 col row, 2 col stack on desktop) - Pushed to bottom */}
                                        <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-3 mt-auto">
                                            <div className="flex sm:flex-col items-center justify-between sm:justify-center bg-slate-800/50 rounded-lg px-2.5 py-1.5 sm:p-1.5 gap-1">
                                                <div className="flex items-center gap-1.5 opacity-70">
                                                    <Target className="w-3 h-3 text-green-400" />
                                                    <span className="text-[10px] uppercase font-bold text-slate-400">Total</span>
                                                </div>
                                                <p className="text-xs sm:text-sm font-bold text-white">
                                                    {map.stats.totalWords.toLocaleString()}
                                                </p>
                                            </div>
                                            <div className="flex sm:flex-col items-center justify-between sm:justify-center bg-slate-800/50 rounded-lg px-2.5 py-1.5 sm:p-1.5 gap-1">
                                                <div className="flex items-center gap-1.5 opacity-70">
                                                    <TrendingUp className="w-3 h-3 text-purple-400" />
                                                    <span className="text-[10px] uppercase font-bold text-slate-400">Found</span>
                                                </div>
                                                <p className="text-xs sm:text-sm font-bold text-white">
                                                    {map.stats.foundWords.toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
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
