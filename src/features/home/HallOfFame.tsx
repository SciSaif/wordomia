import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Trophy,
    Medal,
    ArrowLeft,
    Calendar,
    Crown,
    Sparkles,
    Spline,
    LayoutGrid,
} from "lucide-react";
import { useGetHallOfFameQuery } from "../../redux/features/apis/mapApi";
import { BACKGROUND_IMAGE_URLS } from "../../config/backgroundImages";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const HallOfFame = () => {
    const { data, isLoading } = useGetHallOfFameQuery();
    const [backgroundImageUrl, setBackgroundImageUrl] = useState<string>("");
    const [imageLoaded, setImageLoaded] = useState<boolean>(false);

    useEffect(() => {
        const randomImage =
            BACKGROUND_IMAGE_URLS[
                Math.floor(Math.random() * BACKGROUND_IMAGE_URLS.length)
            ];
        setBackgroundImageUrl(randomImage);

        if (randomImage) {
            const img = new Image();
            img.onload = () => setImageLoaded(true);
            img.onerror = () => setImageLoaded(true);
            img.src = randomImage;
        }
    }, []);

    const formatDate = (date: string | Date | undefined) => {
        if (!date) return "Unknown Date";
        return new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    // Helper to render rank icon
    const RankIcon = ({ rank }: { rank: number }) => {
        if (rank === 1)
            return (
                <Crown
                    size={18}
                    className="text-amber-300 animate-pulse fill-amber-300/20"
                />
            );
        if (rank === 2) return <Medal size={18} className="text-slate-300" />;
        if (rank === 3) return <Medal size={18} className="text-orange-400" />;
        return (
            <span className="text-xs font-bold text-slate-500">#{rank}</span>
        );
    };

    const maps = data?.maps || [];

    return (
        <div className="overflow-y-auto fixed inset-0 w-screen h-screen scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            {/* Dynamic Background */}
            <div className="fixed inset-0 bg-slate-950">
                <div
                    className="absolute inset-0 bg-center bg-no-repeat bg-cover opacity-40 mix-blend-overlay transition-opacity duration-1000 ease-in-out"
                    style={{
                        backgroundImage: backgroundImageUrl
                            ? `url(${backgroundImageUrl})`
                            : undefined,
                        opacity: imageLoaded ? 0.4 : 0,
                    }}
                />
                {/* Gradient Overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-900/90 to-slate-950" />

                {/* Animated ambient lights */}
                <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[20%] w-[500px] h-[500px] bg-amber-600/10 rounded-full blur-[120px]" />
            </div>

            {/* Main Content Container */}
            <div className="flex relative z-10 flex-col items-center px-4 py-12 min-h-screen">
                <div className="w-full max-w-7xl">
                    {/* Navigation & Header */}
                    <div className="flex relative flex-col justify-center items-center mb-16 text-center">
                        <Link
                            to="/"
                            className="inline-flex absolute left-0 top-2 gap-2 items-center px-4 py-2 text-sm font-medium rounded-full backdrop-blur-sm transition-all duration-300 md:top-1/2 md:-translate-y-1/2 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 hover:pr-6 group"
                        >
                            <ArrowLeft
                                size={16}
                                className="transition-transform group-hover:-translate-x-1"
                            />
                            <span>Back</span>
                        </Link>

                        <div className="inline-block relative mt-12 md:mt-0">
                            <div className="absolute -inset-6 rounded-full opacity-50 blur-3xl bg-amber-500/20" />
                            <h1 className="relative text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-white to-amber-200 drop-shadow-sm md:text-7xl">
                                HALL OF FAME
                            </h1>
                            <div className="flex gap-2 justify-center items-center mt-4 text-sm font-medium tracking-widest uppercase text-amber-200/80">
                                <Sparkles size={14} />
                                <span>Legendary Victories</span>
                                <Sparkles size={14} />
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {isLoading && (
                        <div className="grid gap-6 animate-pulse md:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="h-64 rounded-3xl border bg-white/5 border-white/5"
                                />
                            ))}
                        </div>
                    )}

                    {/* Empty State */}
                    {!isLoading && maps.length === 0 && (
                        <div className="flex flex-col justify-center items-center py-32 text-center">
                            <div className="flex justify-center items-center mb-6 w-24 h-24 rounded-full ring-1 bg-white/5 ring-white/10">
                                <Trophy size={40} className="text-white/20" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-white">
                                The Arena is Empty
                            </h3>
                            <p className="max-w-md text-white/50">
                                No champions have risen yet. Be the first to
                                complete a map and etch your name in history.
                            </p>
                        </div>
                    )}

                    {/* Grid Layout */}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                        {maps.map((map, index) => {
                            const isCurved = map.game_type === "curved";

                            return (
                                <Link
                                    key={map.map_id}
                                    to={`/${isCurved ? "game2" : "game"}/${
                                        map.map_id
                                    }`}
                                    className="flex relative flex-col group"
                                    style={{
                                        animationDelay: `${index * 50}ms`,
                                    }} // Stagger animation
                                >
                                    {/* Card Container */}
                                    <div className="relative flex flex-col h-full bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden transition-all duration-500 hover:border-amber-500/40 hover:shadow-[0_0_40px_rgba(245,158,11,0.15)] hover:-translate-y-1">
                                        {/* Mode Indicator Stripe */}
                                        <div
                                            className={cn(
                                                "w-full h-1",
                                                isCurved
                                                    ? "bg-gradient-to-r from-cyan-500 to-blue-500"
                                                    : "bg-gradient-to-r from-pink-500 to-violet-500"
                                            )}
                                        />

                                        {/* Header Section */}
                                        <div className="p-6 pb-4">
                                            <div className="flex justify-between items-start mb-4">
                                                <div
                                                    className={cn(
                                                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border shadow-sm",
                                                        isCurved
                                                            ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/20"
                                                            : "bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20"
                                                    )}
                                                >
                                                    {isCurved ? (
                                                        <Spline size={12} />
                                                    ) : (
                                                        <LayoutGrid size={12} />
                                                    )}
                                                    {isCurved
                                                        ? "Curved"
                                                        : "Classic"}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-xs font-medium text-white/40 bg-white/5 px-2 py-1 rounded-md">
                                                    <Calendar size={12} />
                                                    {formatDate(map.endedAt)}
                                                </div>
                                            </div>

                                            <h3 className="text-2xl font-bold text-white transition-all duration-300 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-amber-100">
                                                {map.map_name ||
                                                    `Unknown Region ${map.map_id}`}
                                            </h3>
                                            <p className="mt-1 text-sm text-white/50 line-clamp-1">
                                                Map ID:{" "}
                                                <span className="font-mono text-white/30">
                                                    {map.map_id.substring(0, 8)}
                                                    ...
                                                </span>
                                            </p>
                                        </div>

                                        {/* Divider */}
                                        <div className="w-full h-px bg-gradient-to-r from-transparent to-transparent via-white/10" />

                                        {/* Winners List */}
                                        <div className="flex-1 p-4 space-y-2">
                                            {map.winners.length > 0 ? (
                                                map.winners
                                                    .slice(0, 3)
                                                    .map((winner, idx) => {
                                                        const isFirst =
                                                            idx === 0;
                                                        return (
                                                            <div
                                                                key={winner._id}
                                                                className={cn(
                                                                    "flex gap-3 items-center p-3 rounded-2xl transition-all duration-300",
                                                                    isFirst
                                                                        ? "bg-gradient-to-r border shadow-inner from-amber-500/10 to-orange-500/5 border-amber-500/20"
                                                                        : "border border-transparent hover:bg-white/5"
                                                                )}
                                                            >
                                                                {/* Rank Badge */}
                                                                <div
                                                                    className={cn(
                                                                        "flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold",
                                                                        isFirst
                                                                            ? "bg-amber-500/20 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                                                                            : "bg-white/5 text-white/40"
                                                                    )}
                                                                >
                                                                    <RankIcon
                                                                        rank={
                                                                            idx +
                                                                            1
                                                                        }
                                                                    />
                                                                </div>

                                                                {/* Avatar */}
                                                                <Avatar
                                                                    className={cn(
                                                                        "w-8 h-8 ring-2",
                                                                        isFirst
                                                                            ? "ring-amber-500/40"
                                                                            : "ring-transparent"
                                                                    )}
                                                                >
                                                                    <AvatarImage
                                                                        src={
                                                                            winner.avatar
                                                                        }
                                                                    />
                                                                    <AvatarFallback className="text-[10px] bg-slate-800 text-white">
                                                                        {winner.username
                                                                            .substring(
                                                                                0,
                                                                                2
                                                                            )
                                                                            .toUpperCase()}
                                                                    </AvatarFallback>
                                                                </Avatar>

                                                                {/* Details */}
                                                                <div className="flex flex-1 justify-between items-center min-w-0">
                                                                    <span
                                                                        className={cn(
                                                                            "pr-2 text-sm font-medium truncate",
                                                                            isFirst
                                                                                ? "text-amber-100"
                                                                                : "text-slate-300"
                                                                        )}
                                                                    >
                                                                        {
                                                                            winner.username
                                                                        }
                                                                    </span>
                                                                    <span
                                                                        className={cn(
                                                                            "font-mono text-xs",
                                                                            isFirst
                                                                                ? "text-amber-300/80"
                                                                                : "text-slate-500"
                                                                        )}
                                                                    >
                                                                        {
                                                                            winner.wordsFound
                                                                        }{" "}
                                                                        pts
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                            ) : (
                                                <div className="flex flex-col justify-center items-center p-4 h-full text-center opacity-40">
                                                    <Trophy
                                                        size={24}
                                                        className="mb-2 text-slate-500"
                                                    />
                                                    <p className="text-sm text-slate-400">
                                                        No winners recorded
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Action Footer (Visual only, whole card is link) */}
                                        <div className="flex justify-center px-4 py-3 border-t bg-black/20 border-white/5">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-white/20 group-hover:text-amber-500/70 transition-colors">
                                                Play Map
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HallOfFame;
