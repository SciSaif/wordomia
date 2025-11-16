import { BackgroundImage } from "../types";

// Array of background image URLs to scatter across the map
export const BACKGROUND_IMAGE_URLS = [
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

// Configuration for background image generation
const CONFIG = {
    horizontalSpacing: 25, // Horizontal distance between images in cell coordinates
    verticalSpacing: 15, // Vertical distance between images in cell coordinates
    maxWidth: 1200, // Maximum image width in pixels (1200px / 40px per cell = 30 cells)
    maxHeight: 1000, // Maximum image height in pixels (1000px / 40px per cell = 25 cells)
    opacity: 0.45, // Fixed opacity for all images
};

/**
 * Calculates the grid size based on map dimensions
 * Map goes from -mapSize/2 to mapSize/2 in both directions
 * @param mapSize - The total map size (e.g., 200 means range from -100 to 100)
 * @returns Object with horizontal and vertical grid sizes
 */
const calculateGridSize = (mapSize: number) => {
    // Calculate how many images we need in each direction from center
    // We use Math.ceil to ensure we cover the entire map range
    // Add buffer of 2 to ensure complete coverage
    const horizontalGridSize =
        Math.ceil(mapSize / 2 / CONFIG.horizontalSpacing) + 200;
    const verticalGridSize =
        Math.ceil(mapSize / 2 / CONFIG.verticalSpacing) + 200;

    return {
        horizontalGridSize,
        verticalGridSize,
    };
};

/**
 * Generates evenly distributed background images across the map
 * Images are placed in a perfect grid with no overlap
 * @param mapSize - The total map size (e.g., 200 means range from -100 to 100)
 * @returns Array of background image configurations
 */
export const generateScatteredImages = (mapSize: number): BackgroundImage[] => {
    const images: BackgroundImage[] = [];
    let imageIndex = 0;

    // Calculate grid size based on map dimensions
    const { horizontalGridSize, verticalGridSize } = calculateGridSize(mapSize);

    // Generate images in a perfect grid pattern covering the entire map
    for (let i = -horizontalGridSize; i <= horizontalGridSize; i++) {
        for (let j = -verticalGridSize; j <= verticalGridSize; j++) {
            const x = i * CONFIG.horizontalSpacing;
            const y = j * CONFIG.verticalSpacing;

            // Allow images that are within the map bounds OR one spacing unit beyond
            // This ensures complete coverage, especially at the edges
            const minCoord = -mapSize / 2;
            const maxCoord = mapSize / 2;
            const horizontalBuffer = CONFIG.horizontalSpacing;
            const verticalBuffer = CONFIG.verticalSpacing;

            if (
                x >= minCoord - horizontalBuffer &&
                x <= maxCoord + horizontalBuffer &&
                y >= minCoord - verticalBuffer &&
                y <= maxCoord + verticalBuffer
            ) {
                // Cycle through images evenly instead of random selection
                const imageUrl =
                    BACKGROUND_IMAGE_URLS[
                        imageIndex % BACKGROUND_IMAGE_URLS.length
                    ];
                imageIndex++;

                images.push({
                    url: imageUrl,
                    x,
                    y,
                    maxWidth: CONFIG.maxWidth,
                    maxHeight: CONFIG.maxHeight,
                    opacity: CONFIG.opacity,
                });
            }
        }
    }

    return images;
};
