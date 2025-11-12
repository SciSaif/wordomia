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
        <div className="min-h-screen bg-gradient-to-br via-purple-900 from-slate-900 to-slate-900">
            <BackgroundLines className="flex z-10 flex-col justify-center items-center px-4 pt-20 pb-10 w-full">
                <h1 className="mb-3 text-4xl font-bold text-center text-white">
                    Wordomia
                </h1>
                <p className="mb-8 max-w-2xl text-lg text-center text-slate-300">
                    A Massive Multiplayer Word Search Game With A HUGE Map!
                </p>
                <div className="flex z-10 justify-center mb-8 space-x-4">
                    {mainMap && (
                        <Button asChild size="lg">
                            <Link to={`/game/${mainMap.map_id}`}>
                                Play {mainMap.map_name || "Main Map"}
                            </Link>
                        </Button>
                    )}
                    {!mainMap && publishedMaps.length > 0 && (
                        <Button asChild size="lg">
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
                            className="tracking-tight text-white border-white/20 hover:bg-white/10"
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
                    <div className="mt-12 w-full max-w-6xl">
                        <h2 className="mb-6 text-2xl font-bold text-center text-white">
                            Other Maps
                        </h2>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {otherMaps.map((map) => (
                                <Link
                                    key={map.map_id}
                                    to={`/game/${map.map_id}`}
                                    className="block"
                                >
                                    <div className="p-6 rounded-lg border backdrop-blur-sm transition-all duration-200 cursor-pointer bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 hover:border-purple-500/50 group">
                                        <div className="mb-4">
                                            <h3 className="mb-2 text-xl font-semibold text-white transition-colors group-hover:text-purple-400">
                                                {map.map_name || map.map_id}
                                            </h3>
                                            {map.map_description && (
                                                <p className="text-sm tracking-tight text-slate-400">
                                                    {map.map_description}
                                                </p>
                                            )}
                                        </div>

                                        {/* Stats */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="flex items-center space-x-2">
                                                <Target className="w-4 h-4 text-green-400" />
                                                <div>
                                                    <p className="text-xs tracking-tight text-slate-400">
                                                        Total Words
                                                    </p>
                                                    <p className="text-sm font-semibold text-white">
                                                        {map.stats.totalWords.toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <TrendingUp className="w-4 h-4 text-purple-400" />
                                                <div>
                                                    <p className="text-xs tracking-tight text-slate-400">
                                                        Found
                                                    </p>
                                                    <p className="text-sm font-semibold text-white">
                                                        {map.stats.foundWords.toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {map.category && (
                                            <div className="pt-4 mt-4 border-t border-slate-700">
                                                <span className="text-xs tracking-tight text-slate-500">
                                                    Category: {map.category}
                                                </span>
                                            </div>
                                        )}

                                        <div className="mt-4 text-xs tracking-tight text-center text-purple-400 transition-colors group-hover:text-purple-300">
                                            Click to play →
                                        </div>
                                    </div>
                                </Link>
                            ))}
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
