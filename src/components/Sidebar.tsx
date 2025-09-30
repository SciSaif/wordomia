import React, { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Button } from "./ui/button";
import { LogOut, Volume2, VolumeX } from "lucide-react";
import SidebarHeader from "./SidebarHeader";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/slices/userSlice";
import { audioManager } from "@/utils/audioManager";

const Sidebar = ({
    trigger,
    children,
}: {
    trigger: React.ReactNode;
    children?: React.ReactNode;
}) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const [isMuted, setIsMuted] = useState(false);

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

    return (
        <Sheet>
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent className="flex flex-col justify-between">
                <div className="flex flex-col">
                    <SidebarHeader />
                    {children}
                </div>
                <div className="flex flex-col gap-4 w-full">
                    {/* Sound Control */}
                    <div className="flex flex-col gap-2 items-center">
                        <Button
                            variant="outline"
                            size="icon"
                            className="w-16 h-16"
                            onClick={handleToggleMute}
                        >
                            {isMuted ? (
                                <VolumeX
                                    size={32}
                                    className="text-muted-foreground"
                                />
                            ) : (
                                <Volume2 size={32} />
                            )}
                        </Button>
                        <span className="text-sm font-medium tracking-tight text-muted-foreground">
                            {isMuted ? "Sound Off" : "Sound On"}
                        </span>
                    </div>

                    {/* Logout Button */}
                    {user && (
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={handleLogout}
                        >
                            <LogOut size={24} /> Logout
                        </Button>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default Sidebar;
