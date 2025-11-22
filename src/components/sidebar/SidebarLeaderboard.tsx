import { useState } from "react";
import { Button } from "../ui/button";
import { Trophy, ChevronRight, ArrowLeft, Award } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { useAppSelector } from "@/redux/hooks";
import {
    useGetMapLeaderboardQuery,
    useGetUserMapStatsQuery,
} from "@/redux/features/apis/mapApi";
import { cn } from "@/lib/utils";

// Improved Badge Component
const PositionBadge = ({ position }: { position: number }) => {
    const getBadgeStyle = () => {
        switch (position) {
            case 1:
                return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
            case 2:
                return "text-slate-300 bg-slate-500/10 border-slate-500/20";
            case 3:
                return "text-amber-600 bg-amber-600/10 border-amber-600/20";
            default:
                return "text-slate-500 bg-transparent border-transparent";
        }
    };

    return (
        <div
            className={cn(
                "flex justify-center items-center w-8 h-8 rounded-full border",
                getBadgeStyle()
            )}
        >
            {position <= 3 ? (
                <Award size={16} />
            ) : (
                <span className="text-xs font-bold">#{position}</span>
            )}
        </div>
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

    const LeaderboardItem = ({
        entry,
        rank,
        isMe,
    }: {
        entry: any;
        rank: number;
        isMe: boolean;
    }) => (
        <div
            className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all duration-200",
                isMe
                    ? "bg-violet-500/10 border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.1)]"
                    : "bg-white/5 border-white/5 hover:bg-white/10"
            )}
        >
            <PositionBadge position={rank} />

            <div className="flex-1 min-w-0">
                <div className="flex gap-2 items-center">
                    <p
                        className={cn(
                            "text-sm font-bold truncate",
                            isMe ? "text-violet-200" : "text-slate-200"
                        )}
                    >
                        {entry.username}
                    </p>
                    {isMe && (
                        <span className="text-[10px] font-bold bg-violet-500 text-white px-1.5 py-0.5 rounded-sm">
                            YOU
                        </span>
                    )}
                </div>
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">
                    {entry.wordsFound} Words Found
                </p>
            </div>

            <Avatar className="w-8 h-8 ring-2 ring-white/10">
                <AvatarImage src={entry.avatar} />
                <AvatarFallback className="text-xs bg-slate-800 text-slate-200">
                    {entry.username[0]?.toUpperCase()}
                </AvatarFallback>
            </Avatar>
        </div>
    );

    // Full View
    if (showFull) {
        return (
            <div className="flex flex-col h-full bg-slate-950">
                <div className="z-10 flex-shrink-0 p-6 border-b backdrop-blur-xl border-white/10 bg-slate-900/50">
                    <Button
                        variant="ghost"
                        className="gap-2 pl-0 mb-2 text-slate-400 hover:text-white hover:bg-transparent"
                        onClick={() => onToggleView(false)}
                    >
                        <ArrowLeft size={18} />
                        <span className="text-xs font-bold tracking-widest uppercase">
                            Back to Game
                        </span>
                    </Button>
                    <div className="flex justify-between items-end">
                        <div>
                            <h2 className="text-2xl font-black tracking-tight text-white">
                                Leaderboard
                            </h2>
                            <p className="text-sm text-slate-400">
                                Top players on this map
                            </p>
                        </div>
                        <Trophy className="mb-1 text-yellow-500" size={32} />
                    </div>
                </div>

                <div className="overflow-y-auto flex-1 p-4 space-y-2">
                    {leaderboardData.leaderboard.map((entry, index) => (
                        <LeaderboardItem
                            key={entry._id}
                            entry={entry}
                            rank={index + 1}
                            isMe={user?._id === entry._id}
                        />
                    ))}
                </div>
            </div>
        );
    }

    // Widget View
    return (
        <div className="pt-2 space-y-3">
            <div className="flex justify-between items-center">
                <div className="flex gap-2 items-center">
                    <Trophy size={16} className="text-yellow-500" />
                    <span className="text-xs font-bold tracking-widest uppercase text-slate-400">
                        Top Players
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onToggleView(true)}
                    className="h-6 text-[10px] font-bold text-violet-400 hover:text-violet-300 hover:bg-violet-500/10 px-2"
                >
                    VIEW ALL <ChevronRight size={12} className="ml-1" />
                </Button>
            </div>

            <div className="space-y-2">
                {leaderboardData.leaderboard.slice(0, 3).map((entry, index) => (
                    <LeaderboardItem
                        key={entry._id}
                        entry={entry}
                        rank={index + 1}
                        isMe={user?._id === entry._id}
                    />
                ))}

                {/* Show user if not in top 3 */}
                {user &&
                    userStats &&
                    userStats.position &&
                    userStats.position > 3 && (
                        <>
                            <div className="flex justify-center items-center py-1">
                                <div className="h-1 w-1 bg-slate-700 rounded-full mx-0.5" />
                                <div className="h-1 w-1 bg-slate-700 rounded-full mx-0.5" />
                                <div className="h-1 w-1 bg-slate-700 rounded-full mx-0.5" />
                            </div>
                            <LeaderboardItem
                                entry={{
                                    ...user,
                                    wordsFound: userStats.wordsFound,
                                }}
                                rank={userStats.position}
                                isMe={true}
                            />
                        </>
                    )}
            </div>
        </div>
    );
};

export default SidebarLeaderboard;
