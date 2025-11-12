import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "../ui/sheet";
import { Button } from "../ui/button";
import { X } from "lucide-react";
import SidebarProfile from "./SidebarProfile";
import SidebarQuickSettings from "./SidebarQuickSettings";
import SidebarMapProgress from "./SidebarMapProgress";
import SidebarLeaderboard from "./SidebarLeaderboard";
import { useGetMapProgressQuery } from "@/redux/features/apis/mapApi";

interface SidebarProps {
    trigger: React.ReactNode;
    children?: React.ReactNode;
    mapId?: string;
}

const Sidebar = ({ trigger, children, mapId }: SidebarProps) => {
    const [showLeaderboard, setShowLeaderboard] = useState(false);

    const { data: mapProgress } = useGetMapProgressQuery(
        { map_id: mapId || "" },
        { skip: !mapId }
    );

    return (
        <Sheet
            onOpenChange={(open) => {
                if (!open) {
                    setShowLeaderboard(false);
                }
            }}
        >
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent
                side="fullscreen"
                hideClose
                className="flex overflow-hidden flex-col items-center p-0 backdrop-blur-xl bg-white/30 dark:bg-black/30"
            >
                <div className="flex overflow-hidden relative flex-col w-full max-w-md h-full rounded-3xl border shadow-2xl backdrop-blur-2xl border-white/20 dark:border-white/10 bg-white/40 dark:bg-black/40 shadow-black/10 dark:shadow-black/50">
                    {/* Custom Close Button */}
                    <SheetClose asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute -top-4 -right-4 z-10 w-20 h-20 rounded-full shadow-lg transition-all bg-primary/90 hover:bg-primary hover:scale-105"
                        >
                            <X
                                width={50}
                                height={50}
                                className="scale-[200%] -translate-x-2 translate-y-2 text-primary-foreground"
                            />
                        </Button>
                    </SheetClose>

                    {/* Main View */}
                    {!showLeaderboard && (
                        <>
                            {/* Top Section */}
                            <div className="flex-shrink-0 p-6 pb-4 space-y-4">
                                <SidebarQuickSettings />
                                {mapId && mapProgress && (
                                    <SidebarMapProgress
                                        progress={mapProgress.progress}
                                        found={mapProgress.foundWords}
                                        total={mapProgress.totalWords}
                                    />
                                )}
                                {children}
                            </div>

                            {/* Middle Section - Scrollable Content */}
                            <div className="overflow-y-auto flex-1 px-6 pb-4">
                                {mapId && (
                                    <SidebarLeaderboard
                                        mapId={mapId}
                                        showFull={false}
                                        onToggleView={setShowLeaderboard}
                                    />
                                )}
                            </div>

                            {/* Profile Section - Bottom */}
                            <SidebarProfile />
                        </>
                    )}

                    {/* Full Leaderboard View */}
                    {showLeaderboard && mapId && (
                        <SidebarLeaderboard
                            mapId={mapId}
                            showFull={true}
                            onToggleView={setShowLeaderboard}
                        />
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default Sidebar;
