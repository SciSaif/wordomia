import { Button } from "../ui/button";
import { ChevronRight, ArrowLeft, Crown } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { useAppSelector } from "@/redux/hooks";
import {
    useGetMapLeaderboardQuery,
    useGetUserMapStatsQuery,
} from "@/redux/features/apis/mapApi";
import { cn } from "@/lib/utils";

// Badge Component
const PositionBadge = ({
    position,
    gameType,
}: {
    position: number;
    gameType: string;
}) => {
    if (position === 1)
        return (
            <Crown size={16} className="text-yellow-400 fill-yellow-400/20" />
        );
    if (position === 2) return <Crown size={16} className="text-slate-300" />;
    if (position === 3) return <Crown size={16} className="text-amber-700" />;

    return (
        <span className="text-[10px] font-bold text-slate-500 font-mono">
            #{position}
        </span>
    );
};

interface SidebarLeaderboardProps {
    mapId: string;
    showFull: boolean;
    onToggleView: (show: boolean) => void;
    gameType?: "classic" | "curved";
}

const SidebarLeaderboard = ({
    mapId,
    showFull,
    onToggleView,
    gameType = "classic",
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

    const themeColor =
        gameType === "curved" ? "text-cyan-400" : "text-fuchsia-400";

    if (!leaderboardData) return null;

    // --- Full View ---
    if (showFull) {
        return (
            <div className="flex flex-col h-full duration-300 animate-in fade-in slide-in-from-right-4">
                <div className="flex sticky top-0 z-10 gap-2 items-center py-2 mb-4 backdrop-blur-md bg-slate-900/80">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300"
                        onClick={() => onToggleView(false)}
                    >
                        <ArrowLeft size={16} />
                    </Button>
                    <div>
                        <h2 className="text-lg font-bold leading-none text-white">
                            Leaderboard
                        </h2>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                            Global Rankings
                        </p>
                    </div>
                </div>

                <div className="pb-4 space-y-1">
                    {leaderboardData.leaderboard.map((entry, index) => {
                        const isMe = user?._id === entry._id;
                        return (
                            <div
                                key={entry._id}
                                className={cn(
                                    "flex gap-3 items-center p-2 rounded-xl border transition-colors",
                                    isMe
                                        ? "bg-white/10 border-white/20"
                                        : "border-transparent hover:bg-white/5"
                                )}
                            >
                                <span className="flex justify-center w-6 shrink-0">
                                    <PositionBadge
                                        position={index + 1}
                                        gameType={gameType}
                                    />
                                </span>
                                <Avatar className="w-8 h-8 ring-1 ring-white/10">
                                    <AvatarImage src={entry.avatar} />
                                    <AvatarFallback className="text-[10px] bg-slate-800 text-slate-300">
                                        {entry.username[0]?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p
                                        className={cn(
                                            "text-xs font-bold truncate",
                                            isMe
                                                ? "text-white"
                                                : "text-slate-300"
                                        )}
                                    >
                                        {entry.username}
                                    </p>
                                    <p className="text-[10px] text-slate-500">
                                        {entry.wordsFound} words
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    // --- Preview View ---
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-end px-1">
                <span className="text-xs font-bold tracking-wider uppercase text-slate-400">
                    Top Players
                </span>
                <button
                    onClick={() => onToggleView(true)}
                    className={cn(
                        "flex gap-1 items-center font-bold text-[10px] hover:underline",
                        themeColor
                    )}
                >
                    VIEW ALL <ChevronRight size={10} />
                </button>
            </div>

            <div className="overflow-hidden rounded-xl border bg-slate-950/30 border-white/5">
                {leaderboardData.leaderboard.slice(0, 3).map((entry, index) => {
                    const isMe = user?._id === entry._id;
                    return (
                        <div
                            key={entry._id}
                            className={cn(
                                "flex items-center gap-3 p-2.5 border-b border-white/5 last:border-0",
                                isMe && "bg-white/5"
                            )}
                        >
                            <PositionBadge
                                position={index + 1}
                                gameType={gameType}
                            />
                            <Avatar className="w-6 h-6 ring-1 ring-white/10">
                                <AvatarImage src={entry.avatar} />
                                <AvatarFallback className="text-[9px] bg-slate-800 text-slate-300">
                                    {entry.username[0]?.toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-1 justify-between items-center min-w-0">
                                <span
                                    className={cn(
                                        "text-xs font-medium truncate",
                                        isMe ? "text-white" : "text-slate-300"
                                    )}
                                >
                                    {entry.username}
                                </span>
                                <span className="text-[10px] font-bold text-slate-500 bg-white/5 px-1.5 py-0.5 rounded-md">
                                    {entry.wordsFound}
                                </span>
                            </div>
                        </div>
                    );
                })}

                {/* User Stats Stick to bottom of list if not in top 3 */}
                {user &&
                    userStats &&
                    userStats.position &&
                    userStats.position > 3 && (
                        <div className="flex items-center gap-3 p-2.5 bg-white/5 border-t border-white/10">
                            <span className="text-[10px] font-bold text-slate-500 font-mono w-4 text-center">
                                #{userStats.position}
                            </span>
                            <Avatar className="w-6 h-6 ring-1 ring-white/20">
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback className="text-[9px] bg-slate-800 text-slate-300">
                                    {user.username[0]?.toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-1 justify-between items-center min-w-0">
                                <span className="text-xs font-bold text-white truncate">
                                    You
                                </span>
                                <span className="text-[10px] font-bold text-slate-400">
                                    {userStats.wordsFound}
                                </span>
                            </div>
                        </div>
                    )}
            </div>
        </div>
    );
};

export default SidebarLeaderboard;
