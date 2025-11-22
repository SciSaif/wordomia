import React from "react";
import { AlignJustifyIcon } from "lucide-react";
import { Link } from "react-router-dom";
import Sidebar from "@/components/sidebar/Sidebar";

const Header = ({ mapId }: { mapId?: string }) => {
    return (
        <header className="fixed top-4 left-4 z-50 animate-fade-in-down">
            {/* Glass Container */}
            <div
                className="flex items-center gap-1 pl-2 pr-6 py-2 
                bg-slate-900/40 backdrop-blur-xl 
                border border-white/10 rounded-full 
                shadow-[0_0_15px_rgba(0,0,0,0.5)] 
                hover:border-white/20 transition-colors duration-300"
            >
                {/* Sidebar Trigger */}
                <Sidebar
                    mapId={mapId}
                    trigger={
                        <button className="flex relative justify-center items-center w-10 h-10 rounded-full border border-transparent transition-all duration-300 group bg-white/5 hover:bg-white/10 hover:border-white/10 active:scale-95">
                            <AlignJustifyIcon
                                size={20}
                                className="transition-colors text-slate-200 group-hover:text-white"
                            />
                        </button>
                    }
                />

                {/* Divider */}
                <div className="mx-2 w-px h-6 bg-white/10" />

                {/* Logo */}
                <Link
                    to={"/"}
                    className="flex gap-1 items-center select-none group"
                >
                    <span className="text-2xl font-black tracking-tighter text-white group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] transition-all">
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 group-hover:from-purple-300 group-hover:to-pink-300">
                            Word
                        </span>
                        omia
                    </span>
                </Link>
            </div>
        </header>
    );
};

export default React.memo(Header);
