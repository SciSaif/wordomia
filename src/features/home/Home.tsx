import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../redux/hooks";
import { useGetPublishedMapsQuery } from "../../redux/features/apis/adminApi";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";
import { BACKGROUND_IMAGE_URLS } from "../../config/backgroundImages";
import MapHeader from "./components/MapHeader";
import PlayfulButton from "./components/PlayfulButton";
import MapCarousel from "./components/MapCarousel";
import SidebarButton from "./components/SidebarButton";
import { Trophy } from "lucide-react";

const Home = () => {
    const { user } = useAppSelector((state) => state.user);
    const { data, isLoading } = useGetPublishedMapsQuery();

    // Enable audio on first user interaction
    useAudioInitialization();

    const publishedMaps = data?.maps || [];
    const mainMap = publishedMaps.find((map) => map.is_main);
    const otherMaps = publishedMaps.filter((map) => !map.is_main);

    // Select a random background image URL for the main background
    const [backgroundImageUrl, setBackgroundImageUrl] = useState<string>("");
    const [imageLoaded, setImageLoaded] = useState<boolean>(false);

    useEffect(() => {
        const randomImage =
            BACKGROUND_IMAGE_URLS[
                Math.floor(Math.random() * BACKGROUND_IMAGE_URLS.length)
            ];
        setBackgroundImageUrl(randomImage);
        setImageLoaded(false);

        // Preload the image and track when it's loaded
        if (randomImage) {
            const img = new Image();
            img.onload = () => {
                setImageLoaded(true);
            };
            img.onerror = () => {
                // If image fails to load, still show the background (with fallback color)
                setImageLoaded(true);
            };
            img.src = randomImage;
        }
    }, []);

    return (
        <div className="overflow-hidden fixed inset-0 w-screen h-screen">
            {/* Main Background Image */}
            <div
                className="absolute inset-0 bg-center bg-no-repeat bg-cover transition-opacity duration-1000 ease-in-out"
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
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] z-1" />

            {/* Map Header with WORDOMIA selected */}
            <MapHeader />

            {/* Main Content */}
            <div className="relative z-10 flex flex-col items-center justify-center w-full min-h-screen pt-[35vh] pb-20 px-4">
                {/* Play Button */}
                <div className="mb-8 animate-float">
                    {mainMap ? (
                        <PlayfulButton
                            asChild
                            size="xl"
                            variant="primary"
                            href={`/${
                                mainMap.game_type === "curved"
                                    ? "game2"
                                    : "game"
                            }/${mainMap.map_id}`}
                        >
                            Play
                        </PlayfulButton>
                    ) : publishedMaps.length > 0 ? (
                        <PlayfulButton
                            asChild
                            size="xl"
                            variant="primary"
                            href={`/${
                                publishedMaps[0].game_type === "curved"
                                    ? "game2"
                                    : "game"
                            }/${publishedMaps[0].map_id}`}
                        >
                            Play
                        </PlayfulButton>
                    ) : (
                        <PlayfulButton
                            asChild
                            size="xl"
                            variant="primary"
                            href="#"
                            disabled
                        >
                            Loading...
                        </PlayfulButton>
                    )}
                </div>

                {/* Map Carousel */}
                {!isLoading && otherMaps.length > 0 && (
                    <div className="overflow-visible mt-8 w-full max-w-6xl">
                        <MapCarousel maps={otherMaps} />
                    </div>
                )}

                {isLoading && (
                    <div className="mt-8 text-lg text-white/70">
                        Loading maps...
                    </div>
                )}

                {/* Hall of Fame Button */}
                <div className="mt-12">
                    <Link
                        to="/hall-of-fame"
                        className="inline-flex items-center gap-2 px-6 py-3 text-base font-medium tracking-tight text-white/80 hover:text-white transition-colors duration-200 rounded-lg hover:bg-white/5"
                    >
                        <Trophy size={20} />
                        Hall of Fame
                    </Link>
                </div>
            </div>

            {/* Sidebar Button */}
            <div className="fixed bottom-6 left-6 z-20">
                <SidebarButton />
            </div>

            {/* Admin Button - Bottom Right */}
            {user?.role === "admin" && (
                <div className="fixed right-6 bottom-6 z-20">
                    <PlayfulButton
                        asChild
                        size="sm"
                        variant="secondary"
                        href="/admin"
                        className="px-3 py-1.5 text-xs"
                    >
                        Admin
                    </PlayfulButton>
                </div>
            )}
        </div>
    );
};

export default Home;
