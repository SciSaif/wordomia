import { useState, useEffect } from "react";
import { CELL_SIZE } from "../../../settings";
import { BackgroundImage } from "../../../types";

interface BackgroundImagesProps {
    images: BackgroundImage[];
}

const BackgroundImages: React.FC<BackgroundImagesProps> = ({ images }) => {
    return (
        <>
            {images.map((image, index) => (
                <BackgroundImageItem key={index} image={image} />
            ))}
        </>
    );
};

const BackgroundImageItem: React.FC<{ image: BackgroundImage }> = ({
    image,
}) => {
    const [isLoaded, setIsLoaded] = useState(false);

    // Preload image
    useEffect(() => {
        const img = new Image();
        img.src = image.url;
        img.onload = () => {
            // Small delay before showing to ensure smooth transition
            setTimeout(() => setIsLoaded(true), 100);
        };
    }, [image.url]);

    const width = image.width || 800;
    const height = image.height || 600;
    const opacity = image.opacity || 0.15;

    // Convert cell coordinates to pixel coordinates
    const left = image.x * CELL_SIZE;
    const top = image.y * CELL_SIZE;

    return (
        <div
            className="absolute pointer-events-none"
            style={{
                left,
                top,
                width,
                height,
                opacity: isLoaded ? opacity : 0,
                transition: "opacity 2s ease-in-out",
                zIndex: 0,
            }}
        >
            <div
                className="w-full h-full bg-center bg-cover"
                style={{
                    backgroundImage: `url(${image.url})`,
                    maskImage:
                        "linear-gradient(to right, transparent 0%, black 25%, black 75%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 25%, black 75%, transparent 100%)",
                    WebkitMaskImage:
                        "linear-gradient(to right, transparent 0%, black 25%, black 75%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 25%, black 75%, transparent 100%)",
                    maskComposite: "intersect",
                    WebkitMaskComposite: "source-in",
                }}
            />
        </div>
    );
};

export default BackgroundImages;
