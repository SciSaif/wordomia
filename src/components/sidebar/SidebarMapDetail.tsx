import React, { useState } from "react";
import { ChevronDown, MapPin, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarMapDetailProps {
    progress: number;
    found: number;
    total: number;
    mapName?: string;
    mapDescription?: string;
    gameType: "classic" | "curved";
    publishedAt?: string | Date;
}

const SidebarMapDetail = ({
    progress,
    found,
    total,
    mapName,
    mapDescription,
    gameType,
    publishedAt,
}: SidebarMapDetailProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const formatDate = (date?: string | Date) => {
        if (!date) return "";
        const dateObj = typeof date === "string" ? new Date(date) : date;
        return dateObj.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "2-digit",
        });
    };

    // Compact Theme Configurations
    const themeStyles = {
        classic: {
            wrapper:
                "bg-fuchsia-950/10 hover:bg-fuchsia-900/20 border-fuchsia-500/20",
            text: "text-fuchsia-100",
            accent: "text-fuchsia-400",
            badge: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30",
            barBg: "bg-fuchsia-950/40",
            barFill: "bg-fuchsia-500 shadow-[0_0_8px_rgba(217,70,239,0.5)]",
        },
        curved: {
            wrapper: "bg-cyan-950/10 hover:bg-cyan-900/20 border-cyan-500/20",
            text: "text-cyan-100",
            accent: "text-cyan-400",
            badge: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
            barBg: "bg-cyan-950/40",
            barFill: "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.5)]",
        },
    };

    const theme = themeStyles[gameType] || themeStyles.classic;

    return (
        <div
            className={cn(
                "group rounded-lg border transition-all duration-200 overflow-hidden select-none cursor-pointer",
                theme.wrapper,
                isExpanded ? "bg-slate-900/50" : ""
            )}
            onClick={() => setIsExpanded(!isExpanded)}
        >
            {/* Compact Header Row */}
            <div className="relative px-3 py-2">
                <div className="flex gap-2 justify-between items-center">
                    {/* Left: Name & Badge */}
                    <div className="flex overflow-hidden gap-2 items-center min-w-0">
                        <span
                            className={cn(
                                "text-sm font-semibold truncate",
                                theme.text
                            )}
                        >
                            {mapName || "Unknown"}
                        </span>
                        <span
                            className={cn(
                                "text-[9px] uppercase font-bold px-1 rounded-[3px] border h-fit",
                                theme.badge
                            )}
                        >
                            {gameType}
                        </span>
                    </div>

                    {/* Right: Count & Chevron */}
                    <div className="flex gap-2 items-center shrink-0">
                        <span className="font-mono text-xs font-medium text-muted-foreground/80">
                            <span className={theme.accent}>{found}</span>/
                            {total}
                        </span>
                        <ChevronDown
                            size={14}
                            className={cn(
                                "text-muted-foreground transition-transform duration-200",
                                isExpanded && "rotate-180"
                            )}
                        />
                    </div>
                </div>

                {/* Slim Progress Bar (Integrated into bottom of header) */}
                <div
                    className={cn(
                        "absolute bottom-0 left-0 w-full h-[2px]",
                        theme.barBg
                    )}
                >
                    <div
                        className={cn(
                            "h-full transition-all duration-500",
                            theme.barFill
                        )}
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Expanded Details (Accordion) */}
            <div
                className={cn(
                    "grid transition-all duration-200 ease-out",
                    isExpanded
                        ? "border-t grid-rows-[1fr] border-white/5 bg-black/20"
                        : "grid-rows-[0fr]"
                )}
            >
                <div className="overflow-hidden">
                    <div className="p-3 space-y-2 text-xs">
                        {mapDescription && (
                            <div className="flex gap-2 text-muted-foreground">
                                <MapPin
                                    size={12}
                                    className={cn(
                                        "shrink-0 mt-0.5",
                                        theme.accent
                                    )}
                                />
                                <p className="leading-snug line-clamp-2">
                                    {mapDescription}
                                </p>
                            </div>
                        )}
                        {publishedAt && (
                            <div className="flex gap-2 items-center text-muted-foreground/70">
                                <Calendar size={12} className="shrink-0" />
                                <span>{formatDate(publishedAt)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SidebarMapDetail;
