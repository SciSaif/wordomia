import React, { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Button } from "./ui/button";
import {
    LogOut,
    Volume2,
    VolumeX,
    Settings,
    ArrowLeft,
    Moon,
    Sun,
    Grid3x3,
} from "lucide-react";
import SidebarHeader from "./SidebarHeader";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/slices/userSlice";
import { audioManager } from "@/utils/audioManager";
import { useTheme } from "./theme-provider";
import { setShowGrid } from "@/redux/features/slices/mainSlice";

const Sidebar = ({
    trigger,
    children,
}: {
    trigger: React.ReactNode;
    children?: React.ReactNode;
}) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const { showGrid } = useAppSelector((state) => state.main);
    const [isMuted, setIsMuted] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const { theme, setTheme } = useTheme();

    useEffect(() => {
        // Load mute preference on mount
        audioManager.loadMutePreference();
        setIsMuted(audioManager.isMutedState());
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        localStorage.removeItem("user");
    };

    const handleToggleMute = () => {
        audioManager.toggleMute();
        setIsMuted(audioManager.isMutedState());
    };

    const handleToggleGrid = () => {
        dispatch(setShowGrid(!showGrid));
    };

    const toggleTheme = () => {
        if (theme === "dark") {
            setTheme("light");
        } else {
            setTheme("dark");
        }
    };

    return (
        <Sheet onOpenChange={(open) => !open && setShowSettings(false)}>
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent
                side="fullscreen"
                className="flex flex-col items-center justify-center p-8 md:p-12"
            >
                <div className="w-full max-w-md flex flex-col gap-8">
                    {!showSettings ? (
                        <>
                            <div className="flex flex-col items-center">
                                <SidebarHeader />
                                {children}
                            </div>

                            <div className="flex flex-col gap-6 w-full">
                                {/* Settings Button */}
                                <Button
                                    variant="outline"
                                    className="w-full h-14 text-lg rounded-xl border-2 hover:scale-105 transition-transform"
                                    onClick={() => setShowSettings(true)}
                                >
                                    <Settings size={28} /> Settings
                                </Button>

                                {/* Logout Button */}
                                {user && (
                                    <Button
                                        variant="outline"
                                        className="w-full h-14 text-lg rounded-xl border-2 hover:scale-105 transition-transform"
                                        onClick={handleLogout}
                                    >
                                        <LogOut size={28} /> Logout
                                    </Button>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Settings View */}
                            <div className="flex flex-col items-center gap-8 w-full">
                                {/* Back Button */}
                                <Button
                                    variant="ghost"
                                    className="self-start"
                                    onClick={() => setShowSettings(false)}
                                >
                                    <ArrowLeft size={24} /> Back
                                </Button>

                                <h2 className="text-3xl font-bold">Settings</h2>

                                <div className="flex flex-col gap-6 w-full">
                                    {/* Theme Toggle */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border-2">
                                        <div className="flex items-center gap-3">
                                            {theme === "dark" ? (
                                                <Moon size={24} />
                                            ) : (
                                                <Sun size={24} />
                                            )}
                                            <span className="text-lg font-medium tracking-tight">
                                                {theme === "dark"
                                                    ? "Dark Mode"
                                                    : "Light Mode"}
                                            </span>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={toggleTheme}
                                            className="h-10 px-4"
                                        >
                                            Toggle
                                        </Button>
                                    </div>

                                    {/* Sound Control */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border-2">
                                        <div className="flex items-center gap-3">
                                            {isMuted ? (
                                                <VolumeX size={24} />
                                            ) : (
                                                <Volume2 size={24} />
                                            )}
                                            <span className="text-lg font-medium tracking-tight">
                                                Sound
                                            </span>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleToggleMute}
                                            className="h-10 px-4"
                                        >
                                            {isMuted ? "Off" : "On"}
                                        </Button>
                                    </div>

                                    {/* Grid Toggle */}
                                    <div className="flex items-center justify-between p-4 rounded-xl border-2">
                                        <div className="flex items-center gap-3">
                                            <Grid3x3 size={24} />
                                            <span className="text-lg font-medium tracking-tight">
                                                Show Grid
                                            </span>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleToggleGrid}
                                            className="h-10 px-4"
                                        >
                                            {showGrid ? "On" : "Off"}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default Sidebar;
