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
    Trophy,
    Crown,
    Medal,
    Award,
    ChevronRight,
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

    const getRankIcon = (position: number) => {
        switch (position) {
            case 1:
                return <Crown className="text-yellow-500" size={24} />;
            case 2:
                return <Medal className="text-gray-400" size={24} />;
            case 3:
                return <Award className="text-amber-600" size={24} />;
            default:
                return null;
        }
    };

    const getPositionColor = (position: number) => {
        switch (position) {
            case 1:
                return "from-yellow-500/20 to-yellow-600/10 border-yellow-500/30";
            case 2:
                return "from-gray-400/20 to-gray-500/10 border-gray-400/30";
            case 3:
                return "from-amber-600/20 to-amber-700/10 border-amber-600/30";
            default:
                return "from-primary/10 to-primary/5 border-primary/20";
        }
    };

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
                            {/* Top Section - Map Progress */}
                            <div className="flex-shrink-0 p-6 pb-4">
                                <SidebarHeader />
                                {children}

                                {/* Map Progress */}
                                {mapId && mapProgress && (
                                    <div className="p-4 mt-6 bg-gradient-to-br rounded-2xl border-2 from-primary/10 to-primary/5 border-primary/20">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm font-semibold tracking-tight text-muted-foreground">
                                                Map Progress
                                            </span>
                                            <span className="text-sm font-bold tracking-tight text-primary">
                                                {mapProgress.foundWords}/
                                                {mapProgress.totalWords}
                                            </span>
                                        </div>
                                        <div className="overflow-hidden w-full h-3 rounded-full bg-muted">
                                            <div
                                                className="h-full bg-gradient-to-r transition-all duration-500 from-primary to-primary/80"
                                                style={{
                                                    width: `${mapProgress.progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Middle Section - Scrollable Content */}
                            <div className="overflow-y-auto flex-1 px-6 pb-4">
                                <div className="flex flex-col gap-4">
                                    {/* Leaderboard Preview */}
                                    {mapId && leaderboardData && (
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center">
                                                <div className="flex gap-2 items-center">
                                                    <Trophy
                                                        className="text-primary"
                                                        size={20}
                                                    />
                                                    <h3 className="text-lg font-bold tracking-tight">
                                                        Leaderboard
                                                    </h3>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        setShowLeaderboard(true)
                                                    }
                                                    className="gap-1 transition-all hover:gap-2"
                                                >
                                                    View All
                                                    <ChevronRight size={16} />
                                                </Button>
                                            </div>

                                            {/* Top 3 Players */}
                                            <div className="space-y-2">
                                                {leaderboardData.leaderboard
                                                    .slice(0, 3)
                                                    .map((entry, index) => {
                                                        const isCurrentUser =
                                                            user?._id ===
                                                            entry._id;
                                                        return (
                                                            <div
                                                                key={entry._id}
                                                                className={`p-3 rounded-xl border-2 transition-all duration-200 hover:scale-[1.02] ${
                                                                    isCurrentUser
                                                                        ? "bg-gradient-to-br from-accent/50 to-accent/20 border-accent ring-2 ring-accent/30"
                                                                        : `bg-gradient-to-br ${getPositionColor(
                                                                              index +
                                                                                  1
                                                                          )}`
                                                                }`}
                                                            >
                                                                <div className="flex gap-3 items-center">
                                                                    <div className="flex-shrink-0">
                                                                        {getRankIcon(
                                                                            index +
                                                                                1
                                                                        )}
                                                                    </div>
                                                                    <Avatar className="w-10 h-10 border-2 border-background">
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
                                                                        <p className="text-xs text-muted-foreground">
                                                                            #
                                                                            {index +
                                                                                1}
                                                                        </p>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <p className="text-lg font-bold tracking-tight text-primary">
                                                                            {
                                                                                entry.wordsFound
                                                                            }
                                                                        </p>
                                                                        <p className="text-xs tracking-tight text-muted-foreground">
                                                                            words
                                                                        </p>
                                                                    </div>
                                                                </div>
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
                                                        <div className="flex gap-2 items-center py-2">
                                                            <div className="flex-1 h-px bg-border" />
                                                            <span className="text-xs text-muted-foreground">
                                                                Your Position
                                                            </span>
                                                            <div className="flex-1 h-px bg-border" />
                                                        </div>
                                                        <div className="p-3 bg-gradient-to-br rounded-xl border-2 from-accent/50 to-accent/20 border-accent/50">
                                                            <div className="flex gap-3 items-center">
                                                                <div className="flex-shrink-0 w-6 text-center">
                                                                    <span className="text-sm font-bold">
                                                                        #
                                                                        {
                                                                            userStats.position
                                                                        }
                                                                    </span>
                                                                </div>
                                                                <Avatar className="w-10 h-10 border-2 border-background">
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
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="text-lg font-bold tracking-tight text-primary">
                                                                        {
                                                                            userStats.wordsFound
                                                                        }
                                                                    </p>
                                                                    <p className="text-xs tracking-tight text-muted-foreground">
                                                                        words
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                        </div>
                                    )}

                                    {/* Settings Button */}
                                    <Button
                                        variant="outline"
                                        className="w-full h-14 text-lg font-semibold tracking-tight rounded-2xl border-2 shadow-md hover:shadow-xl hover:scale-[1.02] hover:bg-accent hover:border-primary/50 transition-all duration-200 gap-3"
                                        onClick={() => setShowSettings(true)}
                                    >
                                        <Settings size={24} /> Settings
                                    </Button>
                                </div>
                            </div>

                            {/* Bottom Section - User Info & Logout */}
                            {user && (
                                <div className="flex-shrink-0 p-4 border-t bg-muted/20">
                                    <div className="flex gap-3 items-center p-3 rounded-xl bg-muted/30">
                                        <Avatar className="w-11 h-11 border-2 border-primary/20">
                                            <AvatarImage src={user.avatar} />
                                            <AvatarFallback>
                                                {user.username[0]?.toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold tracking-tight truncate">
                                                {user.username}
                                            </p>
                                            <div className="flex gap-2 items-center">
                                                <p className="flex-1 text-xs truncate text-muted-foreground">
                                                    {user.email}
                                                </p>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="w-6 h-6 transition-colors hover:bg-destructive/10 hover:text-destructive shrink-0"
                                                    onClick={handleLogout}
                                                >
                                                    <LogOut size={14} />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Settings View */}
                    {showSettings && (
                        <div className="flex flex-col p-6 h-full">
                            <Button
                                variant="ghost"
                                className="gap-2 self-start px-3 py-2 mb-6 text-base font-medium transition-all duration-200 hover:bg-accent hover:scale-105"
                                onClick={() => setShowSettings(false)}
                            >
                                <ArrowLeft size={20} /> Back
                            </Button>

                            <h2 className="mb-8 text-3xl font-bold tracking-tight">
                                Settings
                            </h2>

                            <div className="flex flex-col gap-4">
                                {/* Theme Toggle */}
                                <div className="flex justify-between items-center p-5 rounded-2xl border-2 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/30 bg-card">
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
                                    <Button
                                        variant={
                                            theme === "dark"
                                                ? "default"
                                                : "outline"
                                        }
                                        size="sm"
                                        onClick={toggleTheme}
                                        className="h-11 px-6 font-semibold rounded-xl hover:scale-105 transition-all duration-200 min-w-[80px]"
                                    >
                                        Toggle
                                    </Button>
                                </div>

                                {/* Sound Control */}
                                <div className="flex justify-between items-center p-5 rounded-2xl border-2 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/30 bg-card">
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
                                    <Button
                                        variant={
                                            isMuted ? "outline" : "default"
                                        }
                                        size="sm"
                                        onClick={handleToggleMute}
                                        className="h-11 px-6 font-semibold rounded-xl hover:scale-105 transition-all duration-200 min-w-[80px]"
                                    >
                                        {isMuted ? "Off" : "On"}
                                    </Button>
                                </div>

                                {/* Grid Toggle */}
                                <div className="flex justify-between items-center p-5 rounded-2xl border-2 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/30 bg-card">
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
                                    <Button
                                        variant={
                                            showGrid ? "default" : "outline"
                                        }
                                        size="sm"
                                        onClick={handleToggleGrid}
                                        className="h-11 px-6 font-semibold rounded-xl hover:scale-105 transition-all duration-200 min-w-[80px]"
                                    >
                                        {showGrid ? "On" : "Off"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Full Leaderboard View */}
                    {showLeaderboard && leaderboardData && (
                        <div className="flex flex-col h-full">
                            <div className="flex-shrink-0 p-6 pb-4 border-b">
                                <Button
                                    variant="ghost"
                                    className="gap-2 px-3 py-2 mb-4 text-base font-medium transition-all duration-200 hover:bg-accent hover:scale-105"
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

                            <div className="overflow-y-auto flex-1 p-6 pt-4">
                                <div className="space-y-2">
                                    {leaderboardData.leaderboard.map(
                                        (entry, index) => {
                                            const isCurrentUser =
                                                user?._id === entry._id;
                                            const position = index + 1;

                                            return (
                                                <div
                                                    key={entry._id}
                                                    className={`p-3 rounded-xl border-2 transition-all duration-200 hover:scale-[1.01] ${
                                                        isCurrentUser
                                                            ? "bg-gradient-to-br from-accent/50 to-accent/20 border-accent ring-2 ring-accent/30"
                                                            : position <= 3
                                                            ? `bg-gradient-to-br ${getPositionColor(
                                                                  position
                                                              )}`
                                                            : "bg-card border-border"
                                                    }`}
                                                >
                                                    <div className="flex gap-3 items-center">
                                                        <div className="flex-shrink-0 w-8 text-center">
                                                            {position <= 3 ? (
                                                                getRankIcon(
                                                                    position
                                                                )
                                                            ) : (
                                                                <span className="text-sm font-bold text-muted-foreground">
                                                                    #{position}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <Avatar className="w-10 h-10 border-2 border-background">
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
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-lg font-bold tracking-tight text-primary">
                                                                {
                                                                    entry.wordsFound
                                                                }
                                                            </p>
                                                            <p className="text-xs tracking-tight text-muted-foreground">
                                                                words
                                                            </p>
                                                        </div>
                                                    </div>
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
