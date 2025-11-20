import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { useGetPublishedMapsQuery } from "../../redux/features/apis/adminApi";
import { useAudioInitialization } from "../../hooks/useAudioInitialization";
import MapHeader from "./components/MapHeader";
import PlayfulButton from "./components/PlayfulButton";
import MapCarousel from "./components/MapCarousel";
import SidebarButton from "./components/SidebarButton";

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
        const images = [
            "https://images.hdqwalls.com/wallpapers/nature-night-space.jpg",
            "https://www.captureatrip.com/_next/image?url=https%3A%2F%2Fd1zvcmhypeawxj.cloudfront.net%2Flocation%2FSpiti%20valley%2Fblogs%2Fnight-spiti-valley-4fb613b2ff-l2szle-webp-864842890f-1752060066187.webp&w=3840&q=50",
            "https://static.vecteezy.com/system/resources/thumbnails/053/003/435/small_2x/glowing-red-succulent-plant-in-dark-nature-photo.jpg",
            "https://cdn.pixabay.com/photo/2018/01/14/23/12/nature-3082832_1280.jpg",
            "https://i.natgeofe.com/n/cddbeec0-8cd7-4d70-876a-fa51ce714867/night-vision-2.jpg",
            "https://www.hdwallpapers.in/download/minimal_night_pink_aurora_long_exposure_4k_hd_nature-3840x2160.jpg",
            "https://finlandnaturally.com/wp-content/uploads/2019/12/jasontiilikainentrees.jpg",
            "https://c.ndtvimg.com/2025-01/74acfi4g_night-safari_625x300_08_January_25.jpg?im=FeatureCrop,algorithm=dnn,width=1200,height=738",
            "https://xx.bstatic.com/xdata/images/xphoto/max2000/554746707.jpg?k=381e7f89f835a637fc85e52d551ed23ddcfd4aea24745c6ca456ca654cd6b58d&o=",
            "https://cdn.pixabay.com/photo/2022/10/07/09/06/bridge-7504605_1280.jpg",
            "https://wallpapershome.com/images/pages/pic_h/17753.jpg",
            "https://wallpapers.com/images/hd/1920x1080-4k-dark-forest-and-lantern-plad9evda8f12nvi.jpg",
            "https://wallpapers.com/images/hd/aesthetic-computer-4k-c9qdhe02pr84wh3a.jpg",
            "https://wallpapers.com/images/hd/8k-ultra-hd-nature-leaves-on-rock-8ocw2wzjk800q5l7.jpg",
            "https://www.wallsnapy.com/img_gallery/sunset-lily-nature-ai-wallpaper-4k-hd-scenery-desktop-3748734.jpg",
            "https://images.wallpapersden.com/image/download/beautiful-nature-thunderstorm-colorful-forest_bGppbWeUmZqaraWkpJRmbmdlrWZlbWU.jpg",
        ];
        const randomImage = images[Math.floor(Math.random() * images.length)];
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
        <div className="fixed inset-0 w-screen h-screen overflow-hidden">
            {/* Main Background Image */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out"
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
                    <div className="w-full max-w-6xl mt-8 overflow-visible">
                        <MapCarousel maps={otherMaps} />
                    </div>
                )}

                {isLoading && (
                    <div className="mt-8 text-lg text-white/70">
                        Loading maps...
                    </div>
                )}
            </div>

            {/* Sidebar Button */}
            <div className="fixed bottom-6 left-6 z-20">
                <SidebarButton />
            </div>

            {/* Admin Button - Bottom Right */}
            {user?.role === "admin" && (
                <div className="fixed bottom-6 right-6 z-20">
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
