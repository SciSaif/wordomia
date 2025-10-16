import { BackgroundImage } from "../types";

// Array of background image URLs to scatter across the map
export const BACKGROUND_IMAGE_URLS = [
    "https://img.freepik.com/free-photo/landscape-with-lake-sunset_395237-259.jpg?semt=ais_hybrid&w=740&q=80",
    "https://img.freepik.com/free-photo/landscape-with-lake-sunset_395237-259.jpg?semt=ais_hybrid&w=740&q=80",
    "https://png.pngtree.com/thumb_back/fh260/background/20230411/pngtree-nature-forest-sun-ecology-image_2256183.jpg",
    "https://static.vecteezy.com/system/resources/thumbnails/053/003/435/small_2x/glowing-red-succulent-plant-in-dark-nature-photo.jpg",
    "https://cdn.pixabay.com/photo/2018/01/14/23/12/nature-3082832_1280.jpg",
    "https://d150u0abw3r906.cloudfront.net/wp-content/uploads/2022/04/image27-1.png",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNAHF8cNnDl53kJVFR929xfxNQqk0jhoumyA&s",
    "https://thumbs.dreamstime.com/b/landscape-sky-full-moon-seascape-to-night-serenity-nature-beautiful-view-sea-many-stars-attractive-dark-cloud-141554532.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0vu_WWxUxRpt096KbJhBmeICtnAVnhvSong&s",
    "https://rukminim2.flixcart.com/image/480/480/jltrl3k0/poster/z/c/n/large-nature-in-night-wallpaper-ieie003-original-imaeg64fppg8frch.jpeg?q=90",
];

// Configuration for background image generation
const CONFIG = {
    spacing: 25, // Distance between images in cell coordinates (must be >= width/40 to prevent overlap)
    gridSize: 20, // Number of images in each direction from center
    width: 800, // Image width in pixels (800px / 40px per cell = 20 cells)
    height: 600, // Image height in pixels (600px / 40px per cell = 15 cells)
    opacity: 0.25, // Fixed opacity for all images
};

/**
 * Generates evenly distributed background images across the map
 * Images are placed in a perfect grid with no overlap
 * @returns Array of background image configurations
 */
export const generateScatteredImages = (): BackgroundImage[] => {
    const images: BackgroundImage[] = [];
    let imageIndex = 0;

    // Generate images in a perfect grid pattern around the map
    for (let i = -CONFIG.gridSize; i <= CONFIG.gridSize; i++) {
        for (let j = -CONFIG.gridSize; j <= CONFIG.gridSize; j++) {
            // Cycle through images evenly instead of random selection
            const imageUrl =
                BACKGROUND_IMAGE_URLS[
                    imageIndex % BACKGROUND_IMAGE_URLS.length
                ];
            imageIndex++;

            images.push({
                url: imageUrl,
                x: i * CONFIG.spacing,
                y: j * CONFIG.spacing,
                width: CONFIG.width,
                height: CONFIG.height,
                opacity: CONFIG.opacity,
            });
        }
    }

    return images;
};

// Export the generated images
export const BACKGROUND_IMAGES = generateScatteredImages();
