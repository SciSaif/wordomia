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
import { cn } from "@/lib/utils";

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
        if (window.matchMedia("(pointer: fine)").matches) {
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
                    // Small delay to reset views after closing animation
                    setTimeout(() => {
                        setShowLeaderboard(false);
                        setShowProfileEdit(false);
                    }, 300);
                }
            }}
        >
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent
                side="left" // Changed to left to match trigger position usually
                className="p-0 border-r border-white/10 bg-slate-950/80 backdrop-blur-xl w-full max-w-md sm:w-[400px] shadow-[0_0_50px_rgba(0,0,0,0.5)]"
                hideClose
                onPointerDownOutside={(e) => {
                    if (window.matchMedia("(pointer: fine)").matches) return;
                    e.preventDefault();
                }}
                onClick={handleOutsideClick}
            >
                <div
                    ref={sidebarContentRef}
                    className="flex relative flex-col w-full h-full"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header / Close Area */}
                    <div className="absolute top-4 right-4 z-50">
                        <SheetClose asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="w-8 h-8 rounded-full border transition-all bg-white/5 hover:bg-white/20 text-slate-400 hover:text-white border-white/5"
                            >
                                <X size={18} />
                            </Button>
                        </SheetClose>
                    </div>

                    {/* Profile Edit View */}
                    {showProfileEdit ? (
                        <div className="flex flex-col flex-1 p-6 pt-14 duration-300 animate-in fade-in slide-in-from-left-5">
                            <ProfileEdit
                                onBack={() => setShowProfileEdit(false)}
                            />
                        </div>
                    ) : (
                        <>
                            {/* Main View */}
                            {!showLeaderboard && (
                                <div className="flex flex-col h-full">
                                    {/* Scrollable Content */}
                                    <div className="overflow-y-auto overflow-x-hidden flex-1">
                                        <div className="p-6 pt-14 space-y-6">
                                            {/* Title */}
                                            <div>
                                                <h2 className="text-2xl font-black tracking-tighter text-white">
                                                    MENU
                                                </h2>
                                                <div className="mt-1 w-12 h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full" />
                                            </div>

                                            {/* Quick Settings Block */}
                                            <SidebarQuickSettings />

                                            {/* Progress Block */}
                                            {mapId && mapProgress && (
                                                <div className="p-4 rounded-2xl border bg-white/5 border-white/5">
                                                    <SidebarMapProgress
                                                        progress={
                                                            mapProgress.progress
                                                        }
                                                        found={
                                                            mapProgress.foundWords
                                                        }
                                                        total={
                                                            mapProgress.totalWords
                                                        }
                                                    />
                                                </div>
                                            )}

                                            {children}

                                            {/* Mini Leaderboard */}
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
                                    </div>

                                    {/* Footer / Profile Fixed at Bottom */}
                                    <SidebarProfile
                                        onEditClick={() =>
                                            setShowProfileEdit(true)
                                        }
                                    />
                                </div>
                            )}

                            {/* Full Leaderboard View Overlay */}
                            {showLeaderboard && mapId && (
                                <div className="flex absolute inset-0 z-40 flex-col duration-300 bg-slate-950 animate-in slide-in-from-right">
                                    <SidebarLeaderboard
                                        mapId={mapId}
                                        showFull={true}
                                        onToggleView={setShowLeaderboard}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default Sidebar;
