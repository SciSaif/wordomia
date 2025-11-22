import Sidebar from "@/components/sidebar/Sidebar";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarButtonProps {
    gameType?: "classic" | "curved";
}

const SidebarButton = ({ gameType = "classic" }: SidebarButtonProps) => {
    const themeClasses = {
        classic:
            "from-purple-500 via-pink-500 to-red-500 shadow-purple-500/50 hover:shadow-purple-500/70",
        curved: "from-cyan-500 via-blue-500 to-indigo-500 shadow-cyan-500/50 hover:shadow-cyan-500/70",
    };

    return (
        <Sidebar
            trigger={
                <button
                    className={cn(
                        "flex overflow-hidden relative justify-center items-center w-16 h-16 text-white bg-gradient-to-br rounded-full shadow-lg transition-all duration-300 transform-gpu group hover:scale-110 active:scale-95",
                        themeClasses[gameType]
                    )}
                >
                    {/* Animated background */}
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />

                    {/* Icon */}
                    <Menu className="relative z-10 w-7 h-7 transition-transform duration-300 group-hover:rotate-90" />

                    {/* Pulse effect */}
                    <span className="absolute inset-0 rounded-full opacity-0 animate-ping bg-white/20 group-hover:opacity-100" />
                </button>
            }
        />
    );
};

export default SidebarButton;
