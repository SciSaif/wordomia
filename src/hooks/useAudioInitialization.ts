import { useEffect } from "react";
import { audioManager } from "../utils/audioManager";
import { backgroundMusicManager } from "../utils/backgroundMusicManager";

/**
 * Custom hook to handle audio initialization and browser autoplay restrictions
 *
 * This hook sets up event listeners for first user interaction (click/touch)
 * and enables both sound effects and background music after the interaction.
 *
 * Usage: Simply call this hook in any component where you want to enable audio
 * Example: useAudioInitialization();
 */
export const useAudioInitialization = () => {
    useEffect(() => {
        const enableAudioOnFirstInteraction = () => {
            // Enable sound effects audio context
            audioManager.enableAudio();

            // Start background music after user interaction
            backgroundMusicManager.handleUserInteraction();

            // Remove the listeners after first interaction
            document.removeEventListener(
                "click",
                enableAudioOnFirstInteraction
            );
            document.removeEventListener(
                "touchstart",
                enableAudioOnFirstInteraction
            );
        };

        // Add listeners for first user interaction
        document.addEventListener("click", enableAudioOnFirstInteraction);
        document.addEventListener("touchstart", enableAudioOnFirstInteraction);

        // Initialize visibility detection for automatic pause/resume on tab/app switch
        backgroundMusicManager.initializeVisibilityDetection();

        // Cleanup function to remove listeners if component unmounts
        return () => {
            document.removeEventListener(
                "click",
                enableAudioOnFirstInteraction
            );
            document.removeEventListener(
                "touchstart",
                enableAudioOnFirstInteraction
            );
            backgroundMusicManager.cleanup();
        };
    }, []);
};
