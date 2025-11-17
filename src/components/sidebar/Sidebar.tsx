import { useState, useRef } from "react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "../ui/sheet";
import { Button } from "../ui/button";
import { X } from "lucide-react";
import SidebarProfile from "./SidebarProfile";
import SidebarQuickSettings from "./SidebarQuickSettings";
import SidebarMapProgress from "./SidebarMapProgress";
import SidebarLeaderboard from "./SidebarLeaderboard";
import ProfileEdit from "./ProfileEdit";
import { useGetMapProgressQuery } from "@/redux/features/apis/mapApi";

interface SidebarProps {
    trigger: React.ReactNode;
    children?: React.ReactNode;
    mapId?: string;
}

const Sidebar = ({ trigger, children, mapId }: SidebarProps) => {
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [showProfileEdit, setShowProfileEdit] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const sidebarContentRef = useRef<HTMLDivElement>(null);

    const { data: mapProgress } = useGetMapProgressQuery(
        { map_id: mapId || "" },
        { skip: !mapId }
    );

    const handleOutsideClick = (event: React.MouseEvent<HTMLDivElement>) => {
        // Only handle clicks on desktop (non-touch devices)
        if (window.matchMedia("(pointer: fine)").matches) {
            // Check if click is outside the inner sidebar content
            if (
                sidebarContentRef.current &&
                !sidebarContentRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        }
    };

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
                side="fullscreen"
                hideClose
                onPointerDownOutside={(e) => {
                    // Only close on desktop when clicking outside
                    if (window.matchMedia("(pointer: fine)").matches) {
                        // Allow the default behavior (closing)
                        return;
                    }
                    // Prevent closing on mobile/touch devices
                    e.preventDefault();
                }}
                className="flex overflow-hidden flex-col items-center p-0 backdrop-blur-xl bg-white/30 dark:bg-black/30"
                onClick={handleOutsideClick}
            >
                <div
                    ref={sidebarContentRef}
                    className="flex overflow-hidden relative flex-col w-full max-w-md h-full rounded-3xl border shadow-2xl backdrop-blur-2xl border-white/20 dark:border-white/10 bg-white/40 dark:bg-black/40 shadow-black/10 dark:shadow-black/50"
                    onClick={(e) => e.stopPropagation()}
                >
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

                    {/* Profile Edit View */}
                    {showProfileEdit ? (
                        <ProfileEdit onBack={() => setShowProfileEdit(false)} />
                    ) : (
                        <>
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
                                                onToggleView={
                                                    setShowLeaderboard
                                                }
                                            />
                                        )}
                                    </div>

                                    {/* Profile Section - Bottom */}
                                    <SidebarProfile
                                        onEditClick={() =>
                                            setShowProfileEdit(true)
                                        }
                                    />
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
                        </>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default Sidebar;
