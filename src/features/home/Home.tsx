import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { useGetPublishedMapsQuery } from "../../redux/features/apis/adminApi";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";
import { BACKGROUND_IMAGE_URLS } from "../../config/backgroundImages";
import MapHeader from "./components/MapHeader";
import PlayfulButton from "./components/PlayfulButton";
// import MapCarousel from "./components/MapCarousel"; // Commented out to save space
import SidebarButton from "./components/SidebarButton";
import GameModeToggle from "./components/GameModeToggle";
import HallOfFameButton from "./components/HallOfFameButton";
import FeedbackDialog from "../../components/FeedbackDialog";

const Home = () => {
    const { user } = useAppSelector((state) => state.user);
    const { data, isLoading } = useGetPublishedMapsQuery();

    useAudioInitialization();

    const publishedMaps = data?.maps || [];

    // State for toggle
    const [gameMode, setGameMode] = useState<"classic" | "curved">("classic");

    // Feedback dialog state
    const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);

    // Logic to find the correct map based on toggle
    const mainMap = publishedMaps.find((map) => map.is_main);
    const activeMap =
        (mainMap?.game_type === gameMode ? mainMap : null) ||
        publishedMaps.find((m) => m.game_type === gameMode) ||
        mainMap ||
        publishedMaps[0];

    // const otherMaps = publishedMaps.filter((map) => map.map_id !== activeMap?.map_id);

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
            img.onload = () => setImageLoaded(true);
            img.onerror = () => setImageLoaded(true);
            img.src = randomImage;
        }
    }, []);

    // Check if we should show feedback prompt after 10 words found
    useEffect(() => {
        const shouldShowPrompt =
            localStorage.getItem("wordomia_show_feedback_prompt") === "true";
        const alreadyPrompted =
            localStorage.getItem("wordomia_feedback_prompted") === "true";

        if (shouldShowPrompt && !alreadyPrompted) {
            // Small delay to let the page render first
            const timer = setTimeout(() => {
                setShowFeedbackDialog(true);
                // Clear the flag so it doesn't show again on next visit
                localStorage.removeItem("wordomia_show_feedback_prompt");
            }, 500);
            return () => clearTimeout(timer);
        }
    }, []);

    return (
        <div className="overflow-hidden fixed inset-0 w-screen h-screen">
            {/* Background Layers */}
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
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)] z-1" />

            <MapHeader gameMode={gameMode} />

            {/* Main Content - Vertically Centered */}
            <div className="flex relative z-10 flex-col justify-center items-center px-4 pt-20 pb-10 w-full h-full">
                {/* 1. Primary Action: Play Button */}
                <div className="z-20 mb-10 animate-float">
                    {activeMap ? (
                        <PlayfulButton
                            asChild
                            size="xl"
                            variant={
                                gameMode === "curved" ? "secondary" : "primary"
                            }
                            href={`/${
                                activeMap.game_type === "curved"
                                    ? "game2"
                                    : "game"
                            }/${activeMap.map_id}`}
                            className="text-2xl px-16 py-8 shadow-[0_0_40px_rgba(168,85,247,0.4)]"
                        >
                            PLAY
                        </PlayfulButton>
                    ) : (
                        <PlayfulButton
                            asChild
                            size="xl"
                            variant="primary"
                            href="#"
                            disabled
                        >
                            {isLoading ? "Loading..." : "No Maps"}
                        </PlayfulButton>
                    )}
                </div>

                {/* 2. Secondary Controls Row */}
                <div className="flex flex-wrap gap-6 justify-center items-center delay-100 animate-fade-in-up">
                    {/* Mode Toggle */}
                    <GameModeToggle mode={gameMode} setMode={setGameMode} />

                    {/* Divider (Optional, visual separation) */}
                    <div className="hidden w-px h-8 md:block bg-white/10" />

                    {/* Hall of Fame */}
                    <HallOfFameButton />
                </div>

                {/* Map Carousel (Commented Out) */}
                {/* 
                {!isLoading && otherMaps.length > 0 && (
                    <div className="overflow-visible mt-8 w-full max-w-6xl">
                        <MapCarousel maps={otherMaps} />
                    </div>
                )} 
                */}
            </div>

            {/* Sidebar Button */}
            <div className="fixed bottom-6 left-6 z-20">
                <SidebarButton gameType={gameMode} />
            </div>

            {/* Admin Button */}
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

            {/* Feedback Dialog */}
            <FeedbackDialog
                isOpen={showFeedbackDialog}
                onClose={() => setShowFeedbackDialog(false)}
            />
        </div>
    );
};

export default Home;
