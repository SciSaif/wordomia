import React, { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import {
    LogOut,
    Volume2,
    VolumeX,
    Settings,
    ArrowLeft,
    Moon,
    Sun,
    Grid3x3,
    Trophy,
    ChevronRight,
    Award,
} from "lucide-react";
import SidebarHeader from "./SidebarHeader";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/slices/userSlice";
import { audioManager } from "@/utils/audioManager";
import { useTheme } from "./theme-provider";
import { setShowGrid } from "@/redux/features/slices/mainSlice";
import {
    useGetMapLeaderboardQuery,
    useGetUserMapStatsQuery,
    useGetMapProgressQuery,
} from "@/redux/features/apis/mapApi";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";

// Circular Progress Component
const CircularProgress = ({
    progress,
    found,
    total,
}: {
    progress: number;
    found: number;
    total: number;
}) => {
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div className="flex relative justify-center items-center w-16 h-16">
            <svg
                className="absolute w-full h-full -rotate-90"
                viewBox="0 0 64 64"
            >
                {/* Background circle */}
                <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-muted/30"
                />
                {/* Progress circle */}
                <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="transition-all duration-500 text-primary"
                />
            </svg>
            <div className="flex flex-col justify-center items-center">
                <span className="text-[10px] font-bold leading-none text-foreground">
                    {found}
                </span>
                <span className="text-[8px] leading-none text-muted-foreground">
                    {total}
                </span>
            </div>
        </div>
    );
};

// Position Badge Component
const PositionBadge = ({ position }: { position: number }) => {
    const getBadgeColor = () => {
        switch (position) {
            case 1:
                return "text-yellow-500";
            case 2:
                return "text-gray-400";
            case 3:
                return "text-amber-600";
            default:
                return "text-muted-foreground";
        }
    };

    if (position <= 3) {
        return (
            <div className="flex gap-1 items-center">
                <span className="text-sm font-bold text-foreground">
                    #{position}
                </span>
                <Award size={24} className={getBadgeColor()} />
            </div>
        );
    }

    return (
        <span className="text-sm font-semibold text-muted-foreground">
            #{position}
        </span>
    );
};

const Sidebar = ({
    trigger,
    children,
    mapId,
}: {
    trigger: React.ReactNode;
    children?: React.ReactNode;
    mapId?: string;
}) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const { showGrid } = useAppSelector((state) => state.main);
    const [isMuted, setIsMuted] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const { theme, setTheme } = useTheme();

    // Fetch leaderboard data
    const { data: leaderboardData } = useGetMapLeaderboardQuery(
        { map_id: mapId || "", limit: 100 },
        { skip: !mapId }
    );
    const { data: userStats } = useGetUserMapStatsQuery(
        { map_id: mapId || "" },
        { skip: !mapId || !user }
    );
    const { data: mapProgress } = useGetMapProgressQuery(
        { map_id: mapId || "" },
        { skip: !mapId }
    );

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

    console.log(user);

    return (
        <Sheet
            onOpenChange={(open) => {
                if (!open) {
                    setShowSettings(false);
                    setShowLeaderboard(false);
                }
            }}
        >
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent
                side="fullscreen"
                className="flex overflow-hidden flex-col items-center p-0 bg-white dark:bg-black"
            >
                <div className="flex flex-col w-full max-w-md h-full">
                    {/* Main View */}
                    {!showSettings && !showLeaderboard && (
                        <>
                            {/* Top Section */}
                            <div className="flex-shrink-0 p-6 pb-4">
                                <SidebarHeader />
                                {children}
                            </div>

                            {/* Middle Section - Scrollable Content */}
                            <div className="overflow-y-auto flex-1 px-6 pb-4">
                                <div className="flex flex-col gap-6">
                                    {/* User Info (if logged in) */}
                                    {user && (
                                        <div className="flex gap-3 items-center p-4 rounded-2xl bg-muted/30">
                                            <Avatar className="w-12 h-12">
                                                <AvatarImage
                                                    src={user.avatar}
                                                />
                                                <AvatarFallback>
                                                    {user.username[0]?.toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col flex-1 min-w-0">
                                                <p className="text-base font-semibold tracking-tight truncate">
                                                    {user.username}
                                                </p>
                                                <p className="text-xs truncate text-muted-foreground">
                                                    {user.email}
                                                </p>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="w-10 h-10 hover:bg-muted/50 shrink-0"
                                                onClick={handleLogout}
                                            >
                                                <LogOut size={18} />
                                            </Button>
                                        </div>
                                    )}

                                    {/* Leaderboard Preview */}
                                    {mapId && leaderboardData && (
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center">
                                                <div className="flex gap-2 items-center">
                                                    <Trophy
                                                        className="text-primary"
                                                        size={22}
                                                    />
                                                    <h3 className="text-xl font-bold tracking-tight">
                                                        Leaderboard
                                                    </h3>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        setShowLeaderboard(true)
                                                    }
                                                    className="gap-1 text-sm tracking-tight hover:bg-transparent hover:text-primary"
                                                >
                                                    View All
                                                    <ChevronRight size={16} />
                                                </Button>
                                            </div>

                                            {/* Top 3 Players List */}
                                            <div className="space-y-0">
                                                {leaderboardData.leaderboard
                                                    .slice(0, 3)
                                                    .map((entry, index) => {
                                                        const isCurrentUser =
                                                            user?._id ===
                                                            entry._id;
                                                        return (
                                                            <div
                                                                key={entry._id}
                                                            >
                                                                <div
                                                                    className={`flex gap-3 items-center py-3 px-2 rounded-lg ${
                                                                        isCurrentUser
                                                                            ? "bg-accent/30"
                                                                            : ""}`}
                                                                >
                                                                    <Avatar className="w-10 h-10">
                                                                        <AvatarImage
                                                                            src={
                                                                                entry.avatar
                                                                            }
                                                                        />
                                                                        <AvatarFallback>
                                                                            {entry.username[0]?.toUpperCase()}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="font-semibold tracking-tight truncate">
                                                                            {
                                                                                entry.username
                                                                            }
                                                                            {isCurrentUser && (
                                                                                <span className="ml-2 text-xs text-muted-foreground">
                                                                                    (You)
                                                                                </span>
                                                                            )}
                                                                        </p>
                                                                        <p className="text-xs tracking-tight text-muted-foreground">
                                                                            {
                                                                                entry.wordsFound
                                                                            }{" "}
                                                                            words
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex-shrink-0">
                                                                        <PositionBadge
                                                                            position={
                                                                                index +
                                                                                1
                                                                            }
                                                                        />
                                                                    </div>
                                                                </div>
                                                                {index < 2 && (
                                                                    <div className="h-px bg-border/50" />
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                            </div>

                                            {/* Current User Position (if not in top 3) */}
                                            {user &&
                                                userStats &&
                                                userStats.position &&
                                                userStats.position > 3 && (
                                                    <>
                                                        <div className="h-px bg-border" />
                                                        <div className="flex gap-3 items-center px-2 py-3 rounded-lg bg-accent/30">
                                                            <Avatar className="w-10 h-10">
                                                                <AvatarImage
                                                                    src={
                                                                        user.avatar
                                                                    }
                                                                />
                                                                <AvatarFallback>
                                                                    {user.username[0]?.toUpperCase()}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="font-semibold tracking-tight truncate">
                                                                    {
                                                                        user.username
                                                                    }{" "}
                                                                    <span className="text-xs text-muted-foreground">
                                                                        (You)
                                                                    </span>
                                                                </p>
                                                                <p className="text-xs tracking-tight text-muted-foreground">
                                                                    {
                                                                        userStats.wordsFound
                                                                    }{" "}
                                                                    words
                                                                </p>
                                                            </div>
                                                            <div className="flex-shrink-0">
                                                                <PositionBadge
                                                                    position={
                                                                        userStats.position
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Bottom Action Bar */}
                            <div className="flex-shrink-0 p-4 border-t bg-muted/10">
                                <div className="flex gap-3 justify-around items-center">
                                    {/* Theme Toggle */}
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={toggleTheme}
                                        className="w-14 h-14 rounded-xl hover:bg-muted/50"
                                    >
                                        {theme === "dark" ? (
                                            <Moon
                                                size={22}
                                                className="text-primary"
                                            />
                                        ) : (
                                            <Sun
                                                size={22}
                                                className="text-primary"
                                            />
                                        )}
                                    </Button>

                                    {/* Map Progress (Circular) */}
                                    {mapId && mapProgress && (
                                        <CircularProgress
                                            progress={mapProgress.progress}
                                            found={mapProgress.foundWords}
                                            total={mapProgress.totalWords}
                                        />
                                    )}

                                    {/* Settings Button */}
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setShowSettings(true)}
                                        className="w-14 h-14 rounded-xl hover:bg-muted/50"
                                    >
                                        <Settings
                                            size={22}
                                            className="text-primary"
                                        />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Settings View */}
                    {showSettings && (
                        <div className="flex flex-col p-6 h-full">
                            <Button
                                variant="ghost"
                                className="gap-2 self-start px-3 py-2 mb-6 text-base font-medium hover:bg-muted/50"
                                onClick={() => setShowSettings(false)}
                            >
                                <ArrowLeft size={20} /> Back
                            </Button>

                            <h2 className="mb-8 text-3xl font-bold tracking-tight">
                                Settings
                            </h2>

                            <div className="flex flex-col gap-4">
                                {/* Theme Toggle */}
                                <div className="flex justify-between items-center p-5 rounded-2xl bg-muted/30">
                                    <div className="flex gap-3 items-center">
                                        {theme === "dark" ? (
                                            <Moon
                                                size={24}
                                                className="text-primary"
                                            />
                                        ) : (
                                            <Sun
                                                size={24}
                                                className="text-primary"
                                            />
                                        )}
                                        <span className="text-lg font-semibold tracking-tight">
                                            {theme === "dark"
                                                ? "Dark Mode"
                                                : "Light Mode"}
                                        </span>
                                    </div>
                                    <Switch
                                        checked={theme === "dark"}
                                        onCheckedChange={toggleTheme}
                                    />
                                </div>

                                {/* Sound Control */}
                                <div className="flex justify-between items-center p-5 rounded-2xl bg-muted/30">
                                    <div className="flex gap-3 items-center">
                                        {isMuted ? (
                                            <VolumeX
                                                size={24}
                                                className="text-muted-foreground"
                                            />
                                        ) : (
                                            <Volume2
                                                size={24}
                                                className="text-primary"
                                            />
                                        )}
                                        <span className="text-lg font-semibold tracking-tight">
                                            Sound
                                        </span>
                                    </div>
                                    <Switch
                                        checked={!isMuted}
                                        onCheckedChange={handleToggleMute}
                                    />
                                </div>

                                {/* Grid Toggle */}
                                <div className="flex justify-between items-center p-5 rounded-2xl bg-muted/30">
                                    <div className="flex gap-3 items-center">
                                        <Grid3x3
                                            size={24}
                                            className={
                                                showGrid
                                                    ? "text-primary"
                                                    : "text-muted-foreground"
                                            }
                                        />
                                        <span className="text-lg font-semibold tracking-tight">
                                            Show Grid
                                        </span>
                                    </div>
                                    <Switch
                                        checked={showGrid}
                                        onCheckedChange={handleToggleGrid}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Full Leaderboard View */}
                    {showLeaderboard && leaderboardData && (
                        <div className="flex flex-col h-full">
                            <div className="flex-shrink-0 p-6 pb-4 border-b border-border/50">
                                <Button
                                    variant="ghost"
                                    className="gap-2 px-3 py-2 mb-4 text-base font-medium hover:bg-muted/50"
                                    onClick={() => setShowLeaderboard(false)}
                                >
                                    <ArrowLeft size={20} /> Back
                                </Button>
                                <div className="flex gap-3 items-center">
                                    <Trophy
                                        className="text-primary"
                                        size={28}
                                    />
                                    <h2 className="text-3xl font-bold tracking-tight">
                                        Leaderboard
                                    </h2>
                                </div>
                                <p className="mt-2 text-sm tracking-tight text-muted-foreground">
                                    Top {leaderboardData.leaderboard.length}{" "}
                                    players on this map
                                </p>
                            </div>

                            <div className="overflow-y-auto flex-1 px-6">
                                <div className="space-y-0">
                                    {leaderboardData.leaderboard.map(
                                        (entry, index) => {
                                            const isCurrentUser =
                                                user?._id === entry._id;
                                            const position = index + 1;

                                            return (
                                                <div key={entry._id}>
                                                    <div
                                                        className={`flex gap-3 items-center py-3 px-2 rounded-lg ${
                                                            isCurrentUser
                                                                ? "bg-accent/30"
                                                                : ""}`}
                                                    >
                                                        <Avatar className="w-10 h-10">
                                                            <AvatarImage
                                                                src={
                                                                    entry.avatar
                                                                }
                                                            />
                                                            <AvatarFallback>
                                                                {entry.username[0]?.toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-semibold tracking-tight truncate">
                                                                {entry.username}
                                                                {isCurrentUser && (
                                                                    <span className="ml-2 text-xs text-muted-foreground">
                                                                        (You)
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <p className="text-xs tracking-tight text-muted-foreground">
                                                                {
                                                                    entry.wordsFound
                                                                }{" "}
                                                                words
                                                            </p>
                                                        </div>
                                                        <div className="flex-shrink-0">
                                                            <PositionBadge
                                                                position={
                                                                    position
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                    {index <
                                                        leaderboardData
                                                            .leaderboard
                                                            .length -
                                                            1 && (
                                                        <div className="h-px bg-border/50" />
                                                    )}
                                                </div>
                                            );
                                        }
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default Sidebar;
