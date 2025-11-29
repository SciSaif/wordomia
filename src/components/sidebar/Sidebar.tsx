import { useState, useRef, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "../ui/sheet";
import { Button } from "../ui/button";
import { X } from "lucide-react";
import SidebarProfile from "./SidebarProfile";
import SidebarQuickSettings from "./SidebarQuickSettings";
import SidebarMapDetail from "./SidebarMapDetail";
import SidebarLeaderboard from "./SidebarLeaderboard";
import ProfileEdit from "./ProfileEdit";
import {
    useGetMapProgressQuery,
    useGetMapDetailsQuery,
} from "@/redux/features/apis/mapApi";
import { cn } from "@/lib/utils";

interface SidebarProps {
    trigger: React.ReactNode;
    children?: React.ReactNode;
    mapId?: string;
    gameType?: "classic" | "curved";
}

const SIDEBAR_THEMES = {
    classic: {
        border: "border-fuchsia-500/20",
        glow: "shadow-[0_0_40px_-10px_rgba(168,85,247,0.3)]",
        closeBtn: "bg-fuchsia-500/10 hover:bg-fuchsia-500/20 text-fuchsia-300",
        bgGradient: "bg-gradient-to-b from-slate-900/95 to-slate-950/95",
    },
    curved: {
        border: "border-cyan-500/20",
        glow: "shadow-[0_0_40px_-10px_rgba(6,182,212,0.3)]",
        closeBtn: "bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300",
        bgGradient: "bg-gradient-to-b from-slate-900/95 to-slate-950/95",
    },
};

const Sidebar = ({
    trigger,
    children,
    mapId,
    gameType = "classic",
}: SidebarProps) => {
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [showProfileEdit, setShowProfileEdit] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const sidebarContentRef = useRef<HTMLDivElement>(null);

    const theme = SIDEBAR_THEMES[gameType] || SIDEBAR_THEMES.classic;

    const { data: mapProgress } = useGetMapProgressQuery(
        { map_id: mapId || "" },
        { skip: !mapId }
    );

    const { data: mapDetails } = useGetMapDetailsQuery(
        { map_id: mapId || "" },
        { skip: !mapId }
    );

    const handleOutsideClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (window.matchMedia("(pointer: fine)").matches) {
            if (
                sidebarContentRef.current &&
                !sidebarContentRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        }
    };

    // Handle back button on mobile when sidebar is open
    useEffect(() => {
        const isMobile = window.matchMedia("(max-width: 640px)").matches;

        if (!isMobile) {
            return;
        }

        const handlePopState = () => {
            if (isOpen) {
                // Close the sidebar instead of navigating back
                setIsOpen(false);
                // Hash is automatically removed by browser navigation
            }
        };

        if (isOpen) {
            // Push state with hash to create a history entry we can intercept
            // The hash ensures it's treated as a real navigation
            const currentUrl = window.location.href.split("#")[0];
            window.history.pushState(
                { sidebarOpen: true },
                "",
                currentUrl + "#sidebar"
            );
            window.addEventListener("popstate", handlePopState);
        } else {
            // Clean up hash when sidebar closes normally (not via back button)
            if (window.location.hash === "#sidebar") {
                window.history.replaceState(
                    window.history.state,
                    "",
                    window.location.href.replace("#sidebar", "")
                );
            }
        }

        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, [isOpen]);

    return (
        <Sheet
            open={isOpen}
            onOpenChange={(open) => {
                setIsOpen(open);
                if (!open) {
                    setShowLeaderboard(false);
                    setShowProfileEdit(false);
                }
            }}
        >
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent
                side="left"
                className="p-0 w-full sm:w-[400px] border-none bg-transparent shadow-none"
                onClick={handleOutsideClick}
                hideClose={true}
            >
                <div
                    ref={sidebarContentRef}
                    className={cn(
                        "flex flex-col h-[100dvh] sm:h-[calc(100dvh-32px)] sm:my-4 sm:ml-4 rounded-none sm:rounded-3xl overflow-hidden border backdrop-blur-2xl transition-all duration-500",
                        theme.bgGradient,
                        theme.border,
                        theme.glow
                    )}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header / Close Area */}
                    <div className="flex justify-between items-center p-5 pb-2 shrink-0">
                        <h2 className="text-lg font-bold tracking-tight text-white">
                            Menu
                        </h2>
                        <SheetClose asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={cn(
                                    "h-8 w-8 rounded-full transition-colors",
                                    theme.closeBtn
                                )}
                            >
                                <X size={18} />
                            </Button>
                        </SheetClose>
                    </div>

                    {/* Main Content Area - Flex Grow to avoid scroll on parent */}
                    <div className="flex overflow-hidden relative flex-col flex-1 min-h-0">
                        {showProfileEdit ? (
                            <div className="overflow-y-auto flex-1 p-5">
                                <ProfileEdit
                                    onBack={() => setShowProfileEdit(false)}
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col h-full">
                                {/* Top Section: Settings & Progress (Fixed) */}
                                {!showLeaderboard && (
                                    <div className="px-5 pt-2 pb-4 space-y-4 shrink-0">
                                        <SidebarQuickSettings
                                            gameType={gameType}
                                        />
                                        {mapId && mapProgress && (
                                            <SidebarMapDetail
                                                progress={mapProgress.progress}
                                                found={mapProgress.foundWords}
                                                total={mapProgress.totalWords}
                                                mapName={mapDetails?.map_name}
                                                mapDescription={
                                                    mapDetails?.map_description
                                                }
                                                gameType={
                                                    mapDetails?.game_type ||
                                                    gameType
                                                }
                                                publishedAt={
                                                    mapDetails?.publishedAt
                                                }
                                            />
                                        )}
                                        {children}
                                    </div>
                                )}

                                {/* Middle Section: Leaderboard (Scrollable) */}
                                <div className="overflow-y-auto flex-1 px-5 pb-2 min-h-0 custom-scrollbar">
                                    {mapId && (
                                        <SidebarLeaderboard
                                            mapId={mapId}
                                            showFull={showLeaderboard}
                                            onToggleView={setShowLeaderboard}
                                            gameType={gameType}
                                        />
                                    )}
                                </div>

                                {/* Bottom Section: Profile (Fixed) */}
                                {!showLeaderboard && (
                                    <div className="mt-auto shrink-0">
                                        <SidebarProfile
                                            onEditClick={() =>
                                                setShowProfileEdit(true)
                                            }
                                            gameType={gameType}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default Sidebar;
