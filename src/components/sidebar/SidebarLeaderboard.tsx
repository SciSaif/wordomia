import { useState } from "react";
import { Button } from "../ui/button";
import { Trophy, ChevronRight, ArrowLeft, Award } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { useAppSelector } from "@/redux/hooks";
import {
    useGetMapLeaderboardQuery,
    useGetUserMapStatsQuery,
} from "@/redux/features/apis/mapApi";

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
            <div className="flex gap-0.5 items-center">
                <span className="text-xs font-bold text-foreground">
                    #{position}
                </span>
                <Award size={18} className={getBadgeColor()} />
            </div>
        );
    }

    return (
        <span className="text-xs font-semibold text-muted-foreground">
            #{position}
        </span>
    );
};

interface SidebarLeaderboardProps {
    mapId: string;
    showFull: boolean;
    onToggleView: (show: boolean) => void;
}

const SidebarLeaderboard = ({
    mapId,
    showFull,
    onToggleView,
}: SidebarLeaderboardProps) => {
    const { user } = useAppSelector((state) => state.user);

    const { data: leaderboardData } = useGetMapLeaderboardQuery(
        { map_id: mapId, limit: 100 },
        { skip: !mapId }
    );
    const { data: userStats } = useGetUserMapStatsQuery(
        { map_id: mapId },
        { skip: !mapId || !user }
    );

    if (!leaderboardData) return null;

    // Full Leaderboard View
    if (showFull) {
        return (
            <div className="flex flex-col h-full">
                <div className="flex-shrink-0 p-6 pb-4 border-b border-border/50">
                    <Button
                        variant="ghost"
                        className="gap-2 px-3 py-2 mb-4 text-base font-medium hover:bg-muted/50"
                        onClick={() => onToggleView(false)}
                    >
                        <ArrowLeft size={20} /> Back
                    </Button>
                    <div className="flex gap-3 items-center">
                        <Trophy className="text-primary" size={28} />
                        <h2 className="text-3xl font-bold tracking-tight">
                            Leaderboard
                        </h2>
                    </div>
                    <p className="mt-2 text-sm tracking-tight text-muted-foreground">
                        Top {leaderboardData.leaderboard.length} players on this
                        map
                    </p>
                </div>

                <div className="overflow-y-auto flex-1 px-6">
                    <div className="space-y-0">
                        {leaderboardData.leaderboard.map((entry, index) => {
                            const isCurrentUser = user?._id === entry._id;
                            const position = index + 1;

                            return (
                                <div key={entry._id}>
                                    <div
                                        className={`flex gap-3 items-center py-3 px-2 rounded-lg ${
                                            isCurrentUser ? "bg-accent/30" : ""
                                        }`}
                                    >
                                        <Avatar className="w-10 h-10">
                                            <AvatarImage src={entry.avatar} />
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
                                                {entry.wordsFound} words
                                            </p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <PositionBadge position={position} />
                                        </div>
                                    </div>
                                    {index <
                                        leaderboardData.leaderboard.length -
                                            1 && (
                                        <div className="h-px bg-border/50" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    // Leaderboard Preview
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <div className="flex gap-2 items-center">
                    <Trophy className="text-primary" size={20} />
                    <h3 className="text-lg font-bold tracking-tight">
                        Leaderboard
                    </h3>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onToggleView(true)}
                    className="gap-1 text-xs tracking-tight hover:bg-transparent hover:text-primary"
                >
                    View All
                    <ChevronRight size={14} />
                </Button>
            </div>

            {/* Top 3 Players List */}
            <div className="space-y-0">
                {leaderboardData.leaderboard.slice(0, 3).map((entry, index) => {
                    const isCurrentUser = user?._id === entry._id;
                    return (
                        <div key={entry._id}>
                            <div
                                className={`flex gap-2 items-center py-2 px-2 rounded-lg ${
                                    isCurrentUser ? "bg-accent/30" : ""
                                }`}
                            >
                                <Avatar className="w-8 h-8">
                                    <AvatarImage src={entry.avatar} />
                                    <AvatarFallback className="text-xs">
                                        {entry.username[0]?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold tracking-tight truncate">
                                        {entry.username}
                                        {isCurrentUser && (
                                            <span className="ml-1 text-xs text-muted-foreground">
                                                (You)
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-[10px] tracking-tight text-muted-foreground">
                                        {entry.wordsFound} words
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <PositionBadge position={index + 1} />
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
            {user && userStats && userStats.position && userStats.position > 3 && (
                <>
                    <div className="h-px bg-border" />
                    <div className="flex gap-2 items-center px-2 py-2 rounded-lg bg-accent/30">
                        <Avatar className="w-8 h-8">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback className="text-xs">
                                {user.username[0]?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold tracking-tight truncate">
                                {user.username}{" "}
                                <span className="text-xs text-muted-foreground">
                                    (You)
                                </span>
                            </p>
                            <p className="text-[10px] tracking-tight text-muted-foreground">
                                {userStats.wordsFound} words
                            </p>
                        </div>
                        <div className="flex-shrink-0">
                            <PositionBadge position={userStats.position} />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default SidebarLeaderboard;

