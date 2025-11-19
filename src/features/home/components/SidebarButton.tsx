import Sidebar from "@/components/sidebar/Sidebar";
import { Menu } from "lucide-react";

const SidebarButton = () => {
    return (
        <Sidebar
            trigger={
                <button className="group relative flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 text-white shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/70 transition-all duration-300 hover:scale-110 active:scale-95 transform-gpu overflow-hidden">
                    {/* Animated background */}
                    <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                    
                    {/* Icon */}
                    <Menu className="relative z-10 w-7 h-7 group-hover:rotate-90 transition-transform duration-300" />
                    
                    {/* Pulse effect */}
                    <span className="absolute inset-0 rounded-full bg-white/20 animate-ping opacity-0 group-hover:opacity-100" />
                </button>
            }
        />
    );
};

export default SidebarButton;

