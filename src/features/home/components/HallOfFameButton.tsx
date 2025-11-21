import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";

const HallOfFameButton = () => {
    return (
        <Link
            to="/hall-of-fame"
            className="flex relative justify-center items-center px-6 h-14 group"
        >
            {/* Gold Glow Background */}
            <div className="absolute inset-0 rounded-full opacity-0 blur-xl transition-opacity duration-500 bg-amber-500/20 group-hover:opacity-50" />

            {/* Button Container */}
            <div className="relative flex items-center gap-3 h-full px-6 bg-slate-950/60 backdrop-blur-md border border-amber-500/30 rounded-full hover:bg-slate-900/80 hover:border-amber-400/60 hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_0_15px_rgba(245,158,11,0.1)] hover:shadow-[0_0_25px_rgba(245,158,11,0.3)]">
                {/* Icon with internal glow */}
                <div className="relative">
                    <div className="absolute inset-0 bg-amber-400 opacity-40 blur-sm animate-pulse" />
                    <Trophy
                        size={20}
                        className="relative z-10 text-amber-400"
                    />
                </div>

                <span className="text-sm font-bold tracking-wider text-amber-100 uppercase transition-colors group-hover:text-white">
                    Hall of Fame
                </span>
            </div>
        </Link>
    );
};

export default HallOfFameButton;
