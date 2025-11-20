import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Award, ArrowLeft, Calendar } from "lucide-react";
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
        setImageLoaded(false);

        if (randomImage) {
            const img = new Image();
            img.onload = () => {
                setImageLoaded(true);
            };
            img.onerror = () => {
                setImageLoaded(true);
            };
            img.src = randomImage;
        }
    }, []);

    const formatDate = (date: string | Date | undefined) => {
        if (!date) return "Unknown";
        const d = new Date(date);
        return d.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const getPositionBadge = (position: number) => {
        const badges = {
            1: {
                icon: Trophy,
                color: "text-yellow-500",
                bg: "bg-yellow-500/20",
            },
            2: { icon: Award, color: "text-gray-400", bg: "bg-gray-400/20" },
            3: { icon: Award, color: "text-amber-600", bg: "bg-amber-600/20" },
        };
        const badge = badges[position as keyof typeof badges];
        if (!badge) return null;

        const Icon = badge.icon;
        return (
            <div
                className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-full",
                    badge.bg
                )}
            >
                <Icon size={20} className={badge.color} />
            </div>
        );
    };

    const maps = data?.maps || [];

    return (
        <div className="overflow-y-auto fixed inset-0 w-screen h-screen">
            {/* Main Background Image */}
            <div
                className="fixed inset-0 bg-center bg-no-repeat bg-cover transition-opacity duration-1000 ease-in-out"
                style={{
                    backgroundImage: backgroundImageUrl
                        ? `url(${backgroundImageUrl})`
                        : undefined,
                    backgroundColor: "#0f172a",
                    opacity: imageLoaded ? 1 : 0,
                }}
            >
                <div className="absolute inset-0 bg-slate-900/60" />
            </div>

            {/* Vignette Overlay */}
            <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] z-1" />

            {/* Content */}
            <div className="relative z-10 px-4 py-20 min-h-screen">
                <div className="mx-auto max-w-6xl">
                    {/* Header */}
                    <div className="mb-8">
                        <Link
                            to="/"
                            className="inline-flex gap-2 items-center px-4 py-2 mb-6 text-sm font-medium tracking-tight rounded-lg transition-colors duration-200 text-white/80 hover:text-white hover:bg-white/5"
                        >
                            <ArrowLeft size={18} />
                            Back to Home
                        </Link>

                        <div className="flex gap-4 items-center mb-4">
                            <div className="flex justify-center items-center w-16 h-16 text-white bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 rounded-full shadow-lg shadow-yellow-500/50">
                                <Trophy size={32} />
                            </div>
                            <div>
                                <h1 className="mb-2 text-5xl font-bold tracking-tight text-white">
                                    Hall of Fame
                                </h1>
                                <p className="text-lg tracking-tight text-white/70">
                                    Celebrating the champions of completed maps
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Maps List */}
                    {isLoading ? (
                        <div className="py-20 text-center">
                            <div className="text-xl tracking-tight text-white/70">
                                Loading Hall of Fame...
                            </div>
                        </div>
                    ) : maps.length === 0 ? (
                        <div className="py-20 text-center">
                            <Trophy
                                size={64}
                                className="mx-auto mb-4 text-white/30"
                            />
                            <div className="text-xl tracking-tight text-white/70">
                                No completed maps yet. Be the first to complete
                                one!
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {maps.map((map) => {
                                const isCurved = map.game_type === "curved";
                                return (
                                    <Link
                                        key={map.map_id}
                                        to={`/${isCurved ? "game2" : "game"}/${
                                            map.map_id
                                        }`}
                                        className="relative group"
                                    >
                                        <div className="relative p-6 h-full bg-gradient-to-br rounded-2xl border-2 backdrop-blur-sm transition-all duration-300 from-slate-800/90 via-slate-900/90 to-slate-800/90 border-white/10 hover:border-white/30 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20">
                                            {/* Beta Badge for Curved Maps */}
                                            {isCurved && (
                                                <div className="overflow-hidden absolute -top-1 -right-1 z-10 w-20 h-20 pointer-events-none">
                                                    <div className="absolute top-[14px] -right-[26px] w-[100px] bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 text-white text-[9px] font-extrabold tracking-widest uppercase text-center py-1 shadow-lg shadow-black/40 rotate-45 border-y border-white/10 backdrop-blur-md">
                                                        BETA
                                                    </div>
                                                </div>
                                            )}

                                            {/* Map Info */}
                                            <div className="mb-4">
                                                <h3 className="mb-2 text-xl font-bold tracking-tight text-white transition-colors group-hover:text-purple-300">
                                                    {map.map_name ||
                                                        `Map ${map.map_id}`}
                                                </h3>
                                                {map.map_description && (
                                                    <p className="mb-3 text-sm tracking-tight text-white/60 line-clamp-2">
                                                        {map.map_description}
                                                    </p>
                                                )}
                                                <div className="flex gap-2 items-center text-xs tracking-tight text-white/50">
                                                    <Calendar size={14} />
                                                    <span>
                                                        Completed:{" "}
                                                        {formatDate(
                                                            map.endedAt
                                                        )}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Winners */}
                                            <div className="space-y-3">
                                                <div className="mb-2 text-sm font-semibold tracking-tight text-white/80">
                                                    Top 3 Winners
                                                </div>
                                                {map.winners.length > 0 ? (
                                                    map.winners.map(
                                                        (winner, index) => (
                                                            <div
                                                                key={winner._id}
                                                                className="flex gap-3 items-center p-2 rounded-lg transition-colors bg-white/5 hover:bg-white/10"
                                                            >
                                                                {getPositionBadge(
                                                                    index + 1
                                                                )}
                                                                <Avatar className="w-8 h-8">
                                                                    <AvatarImage
                                                                        src={
                                                                            winner.avatar
                                                                        }
                                                                    />
                                                                    <AvatarFallback className="text-xs">
                                                                        {winner.username[0]?.toUpperCase()}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-semibold tracking-tight text-white truncate">
                                                                        {
                                                                            winner.username
                                                                        }
                                                                    </p>
                                                                    <p className="text-xs tracking-tight text-white/60">
                                                                        {
                                                                            winner.wordsFound
                                                                        }{" "}
                                                                        words
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )
                                                    )
                                                ) : (
                                                    <div className="text-sm italic tracking-tight text-white/50">
                                                        No winners yet
                                                    </div>
                                                )}
                                            </div>

                                            {/* Hover Effect */}
                                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 pointer-events-none" />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HallOfFame;
