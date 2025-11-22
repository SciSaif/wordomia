import React from "react";
import { AlignJustifyIcon, Infinity, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import Sidebar from "@/components/sidebar/Sidebar";
import { cn } from "@/lib/utils"; // Assuming you have this utility

type HeaderProps = {
    mapId?: string;
    gameType?: "classic" | "curved"; // Add gameType prop
};

// Define the visual themes based on PlayfulButton
const THEMES = {
    classic: {
        wrapperShadow: "shadow-[0_0_20px_rgba(168,85,247,0.2)]",
        logoGradient: "from-violet-400 via-fuchsia-400 to-pink-400",
        badgeBg: "bg-fuchsia-500/10 border-fuchsia-500/20",
        badgeText: "text-fuchsia-300",
        icon: Infinity, // Icon for Classic
        label: "CLASSIC",
    },
    curved: {
        wrapperShadow: "shadow-[0_0_20px_rgba(6,182,212,0.2)]",
        logoGradient: "from-cyan-400 via-blue-400 to-indigo-400",
        badgeBg: "bg-cyan-500/10 border-cyan-500/20",
        badgeText: "text-cyan-300",
        icon: Globe, // Icon for Curved
        label: "CURVED",
    },
};

const Header = ({ mapId, gameType = "classic" }: HeaderProps) => {
    // 1. Determine current theme (fallback to classic if undefined)
    const theme = THEMES[gameType] || THEMES.classic;
    const ModeIcon = theme.icon;

    return (
        <header className="fixed top-4 left-4 z-50 animate-fade-in-down">
            {/* Glass Container with Dynamic Theme Colors */}
            <div
                className={cn(
                    "flex items-center gap-3 pl-2 pr-6 py-2 bg-slate-900/60 backdrop-blur-xl border rounded-full transition-all duration-500",
                    theme.wrapperShadow
                )}
            >
                {/* Sidebar Trigger */}
                <Sidebar
                    mapId={mapId}
                    trigger={
                        <button className="flex relative justify-center items-center w-10 h-10 rounded-full border border-transparent transition-all duration-300 group bg-white/5 hover:bg-white/10 hover:border-white/10 active:scale-95">
                            <AlignJustifyIcon
                                size={20}
                                className="transition-colors text-slate-300 group-hover:text-white"
                            />
                        </button>
                    }
                />

                {/* Vertical Divider */}
                <div className="w-px h-6 bg-white/10" />

                {/* Logo Section */}
                <Link
                    to={"/"}
                    className="flex flex-col justify-center -space-y-1 select-none group"
                >
                    {/* Main Logo Text */}
                    <span className="text-xl font-black tracking-tighter text-white transition-all">
                        <span
                            className={cn(
                                "text-transparent bg-clip-text bg-gradient-to-r transition-all duration-500",
                                theme.logoGradient
                            )}
                        >
                            Word
                        </span>
                        omia
                    </span>
                </Link>

                {/* Mode Indicator Badge */}
                <div
                    className={cn(
                        "flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border ml-1 transition-colors duration-500",
                        theme.badgeBg
                    )}
                >
                    <ModeIcon
                        size={10}
                        className={cn(
                            "transition-colors duration-500",
                            theme.badgeText
                        )}
                    />
                    <span
                        className={cn(
                            "text-[10px] font-bold tracking-widest transition-colors duration-500",
                            theme.badgeText
                        )}
                    >
                        {theme.label}
                    </span>
                </div>
            </div>
        </header>
    );
};

export default React.memo(Header);
