import { LayoutGrid, Spline } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameModeToggleProps {
    mode: "classic" | "curved";
    setMode: (mode: "classic" | "curved") => void;
}

const GameModeToggle = ({ mode, setMode }: GameModeToggleProps) => {
    const isCurved = mode === "curved";

    return (
        <div className="relative group">
            {/* Ambient Glow */}
            <div
                className={cn(
                    "absolute inset-0 rounded-full opacity-30 blur-2xl transition-colors duration-700",
                    isCurved ? "bg-cyan-500" : "bg-fuchsia-500"
                )}
            />

            {/* Toggle Container */}
            <div
                className="relative flex w-64 h-14 bg-slate-950/60 backdrop-blur-md rounded-full p-1.5 border border-white/10 shadow-xl cursor-pointer select-none overflow-hidden hover:border-white/20 transition-colors"
                onClick={() => setMode(isCurved ? "classic" : "curved")}
            >
                {/* Liquid Pill Slider */}
                <div
                    className={cn(
                        "absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-full shadow-lg transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1)",
                        isCurved ? "left-[calc(50%+3px)]" : "left-1.5",
                        isCurved
                            ? "bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500"
                            : "bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500"
                    )}
                >
                    <div className="absolute inset-0 bg-gradient-to-b to-transparent rounded-full opacity-50 from-white/30" />
                </div>

                {/* Classic Option */}
                <div className="flex relative z-10 flex-1 gap-2 justify-center items-center h-full transition-colors duration-300">
                    <LayoutGrid
                        size={16}
                        className={cn(
                            "transition-all duration-300",
                            !isCurved
                                ? "text-white scale-110"
                                : "scale-90 text-white/40"
                        )}
                    />
                    <span
                        className={cn(
                            "text-xs font-bold tracking-wide uppercase transition-colors duration-300",
                            !isCurved ? "text-white" : "text-white/40"
                        )}
                    >
                        Classic
                    </span>
                </div>

                {/* Curved Option */}
                <div className="flex relative z-10 flex-1 gap-2 justify-center items-center h-full transition-colors duration-300">
                    <span
                        className={cn(
                            "text-xs font-bold tracking-wide uppercase transition-colors duration-300",
                            isCurved ? "text-white" : "text-white/40"
                        )}
                    >
                        Curved
                    </span>
                    <Spline
                        size={16}
                        className={cn(
                            "transition-all duration-300",
                            isCurved
                                ? "text-white scale-110"
                                : "scale-90 text-white/40"
                        )}
                    />
                </div>
            </div>
        </div>
    );
};

export default GameModeToggle;
