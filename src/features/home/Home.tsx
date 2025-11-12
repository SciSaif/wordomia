import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BackgroundLines } from "@/components/ui/background-lines";
import HomeFooter from "./components/HomeFooter";
import { useAppSelector } from "../../redux/hooks";
import { Shield, MapPin, Target, TrendingUp } from "lucide-react";
import { useGetPublishedMapsQuery } from "../../redux/features/apis/adminApi";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";

const Home = () => {
    const { user } = useAppSelector((state) => state.user);
    const { data, isLoading } = useGetPublishedMapsQuery();

    // Enable audio on first user interaction to handle browser autoplay restrictions
    useAudioInitialization();

    const publishedMaps = data?.maps || [];
    const mainMap = publishedMaps.find((map) => map.is_main);
    const otherMaps = publishedMaps.filter((map) => !map.is_main);

    return (
        <div className="relative w-full min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
            <BackgroundLines className="flex flex-col mb-20 justify-center items-center px-4 pt-[320px] sm:pt-[340px] pb-24 w-full min-h-screen">
                <h1 className="mb-3 text-3xl font-bold text-center text-white sm:text-4xl">
                    Wordomia
                </h1>
                <p className="px-2 mb-8 max-w-2xl text-base text-center sm:text-lg text-slate-300">
                    A Massive Multiplayer Word Search Game With A HUGE Map!
                </p>
                <div className="flex flex-wrap gap-3 justify-center mb-8 sm:gap-4">
                    {mainMap && (
                        <Button asChild size="lg" className="w-full sm:w-auto">
                            <Link to={`/game/${mainMap.map_id}`}>
                                Play {mainMap.map_name || "Main Map"}
                            </Link>
                        </Button>
                    )}
                    {!mainMap && publishedMaps.length > 0 && (
                        <Button asChild size="lg" className="w-full sm:w-auto">
                            <Link to={`/game/${publishedMaps[0].map_id}`}>
                                Play Now
                            </Link>
                        </Button>
                    )}
                    {user?.role === "admin" && (
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="w-full tracking-tight text-white sm:w-auto border-white/20 hover:bg-white/10"
                        >
                            <Link to="/admin">
                                <Shield className="mr-2 w-4 h-4" />
                                Admin Panel
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Other Maps Section */}
                {!isLoading && otherMaps.length > 0 && (
                    <div className="px-2 mt-8 w-full max-w-6xl sm:mt-12 sm:px-4">
                        <h2 className="mb-4 text-xl font-bold text-center text-white sm:mb-6 sm:text-2xl">
                            Other Maps
                        </h2>
                        <div className="flex justify-center">
                            <div className="grid grid-cols-1 gap-4 w-full max-w-sm sm:gap-6 md:grid-cols-2 lg:grid-cols-3 sm:max-w-none">
                                {otherMaps.map((map) => (
                                    <Link
                                        key={map.map_id}
                                        to={`/game/${map.map_id}`}
                                        className="block"
                                    >
                                        <div className="p-4 rounded-lg border backdrop-blur-sm transition-all duration-200 cursor-pointer sm:p-6 bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 hover:border-purple-500/50 group">
                                            <div className="mb-3 sm:mb-4">
                                                <h3 className="mb-1 text-lg font-semibold text-white transition-colors sm:mb-2 sm:text-xl group-hover:text-purple-400">
                                                    {map.map_name || map.map_id}
                                                </h3>
                                                {map.map_description && (
                                                    <p className="text-xs tracking-tight sm:text-sm text-slate-400 line-clamp-2">
                                                        {map.map_description}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Stats */}
                                            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                                <div className="flex items-center space-x-2">
                                                    <Target className="flex-shrink-0 w-3 h-3 text-green-400 sm:w-4 sm:h-4" />
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] sm:text-xs tracking-tight text-slate-400">
                                                            Total Words
                                                        </p>
                                                        <p className="text-xs font-semibold text-white truncate sm:text-sm">
                                                            {map.stats.totalWords.toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <TrendingUp className="flex-shrink-0 w-3 h-3 text-purple-400 sm:w-4 sm:h-4" />
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] sm:text-xs tracking-tight text-slate-400">
                                                            Found
                                                        </p>
                                                        <p className="text-xs font-semibold text-white truncate sm:text-sm">
                                                            {map.stats.foundWords.toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {map.category && (
                                                <div className="pt-3 mt-3 border-t sm:pt-4 sm:mt-4 border-slate-700">
                                                    <span className="text-[10px] sm:text-xs tracking-tight text-slate-500">
                                                        Category: {map.category}
                                                    </span>
                                                </div>
                                            )}

                                            <div className="mt-3 sm:mt-4 text-[10px] sm:text-xs tracking-tight text-center text-purple-400 transition-colors group-hover:text-purple-300">
                                                Click to play →
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {isLoading && (
                    <div className="mt-12 text-center text-slate-400">
                        Loading maps...
                    </div>
                )}
            </BackgroundLines>
            <HomeFooter />
        </div>
    );
};

export default Home;
