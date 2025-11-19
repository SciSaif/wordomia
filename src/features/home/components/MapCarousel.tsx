import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Target, TrendingUp, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Map {
    map_id: string;
    map_name?: string;
    map_description?: string;
    category?: string;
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

    // Hide arrows if there are only 2 or fewer items
    const showArrows = maps.length > 2;

    return (
        <div className="relative w-full flex justify-center">
            {/* Scroll Buttons - only show if more than 2 items */}
            {showArrows && canScrollLeft && (
                <button
                    onClick={() => scroll("left")}
                    className="absolute left-0 top-1/2 z-20 flex items-center justify-center w-8 h-8 -translate-y-1/2 rounded-full bg-gradient-to-r from-purple-500/90 to-pink-500/90 text-white shadow-lg backdrop-blur-sm hover:scale-110 transition-transform"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
            )}

            {showArrows && canScrollRight && (
                <button
                    onClick={() => scroll("right")}
                    className="absolute right-0 top-1/2 z-20 flex items-center justify-center w-8 h-8 -translate-y-1/2 rounded-full bg-gradient-to-r from-purple-500/90 to-pink-500/90 text-white shadow-lg backdrop-blur-sm hover:scale-110 transition-transform"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            )}

            {/* Carousel Container - centered with padding for scroll buttons */}
            <div
                ref={scrollContainerRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                className={cn(
                    "flex gap-3 overflow-x-auto overflow-y-visible pb-4 px-4 scrollbar-hide",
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
                {maps.map((map, index) => (
                    <Link
                        key={map.map_id}
                        to={`/game/${map.map_id}`}
                        className="group flex-shrink-0"
                        style={{
                            transform: `perspective(1000px) rotateY(${
                                index % 2 === 0 ? "-2deg" : "2deg"
                            })`,
                        }}
                    >
                        <div className="relative w-[calc((100vw-2rem)/2-0.75rem)] sm:w-48 md:w-56 h-40 sm:h-44 p-3 sm:p-4 rounded-xl border backdrop-blur-md transition-all duration-300 bg-slate-800/60 border-slate-700/50 hover:bg-slate-800/80 hover:border-purple-500/50 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/20 flex flex-col">
                            {/* Curved effect */}
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                            <div className="relative z-10 flex flex-col h-full">
                                <h3 className="mb-1.5 sm:mb-2 text-sm sm:text-base font-bold text-white transition-colors group-hover:text-purple-400 line-clamp-1">
                                    {map.map_name || map.map_id}
                                </h3>
                                {map.map_description && (
                                    <p className="mb-2 sm:mb-3 text-[10px] sm:text-xs tracking-tight text-slate-400 line-clamp-2 flex-shrink-0">
                                        {map.map_description}
                                    </p>
                                )}

                                {/* Stats - single unified display */}
                                <div className="flex-1 grid grid-cols-2 gap-2 sm:gap-3">
                                    <div className="flex items-center space-x-1.5 sm:space-x-2">
                                        <Target className="flex-shrink-0 w-3 h-3 sm:w-4 sm:h-4 text-green-400" />
                                        <div className="min-w-0">
                                            <p className="text-[10px] sm:text-xs tracking-tight text-slate-400">
                                                Total
                                            </p>
                                            <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                                {map.stats.totalWords.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-1.5 sm:space-x-2">
                                        <TrendingUp className="flex-shrink-0 w-3 h-3 sm:w-4 sm:h-4 text-purple-400" />
                                        <div className="min-w-0">
                                            <p className="text-[10px] sm:text-xs tracking-tight text-slate-400">
                                                Found
                                            </p>
                                            <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                                {map.stats.foundWords.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {map.category && (
                                    <div className="pt-2 sm:pt-3 mt-auto border-t border-slate-700 flex-shrink-0">
                                        <span className="text-[10px] sm:text-xs tracking-tight text-slate-500">
                                            {map.category}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            <style jsx>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
};

export default MapCarousel;

