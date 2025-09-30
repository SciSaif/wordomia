// Audio utility for game sounds
class AudioManager {
    private static instance: AudioManager;
    private audioPool: HTMLAudioElement[] = [];
    private poolSize = 5; // Number of audio instances in the pool
    private currentIndex = 0;
    private isInitialized = false;
    private playbackRate = 2.0; // Speed up the sound by 100% (2x faster)

    private constructor() {
        this.initializeAudio();
    }

    public static getInstance(): AudioManager {
        if (!AudioManager.instance) {
            AudioManager.instance = new AudioManager();
        }
        return AudioManager.instance;
    }

    private initializeAudio(): void {
        try {
            // Create a pool of audio instances to prevent skipping
            // When one is playing, we can use another from the pool
            for (let i = 0; i < this.poolSize; i++) {
                const audio = new Audio("/click.mp3");
                audio.preload = "auto";
                audio.volume = 0.7; // Set volume to 70% for better audibility
                audio.playbackRate = this.playbackRate; // Speed up playback
                this.audioPool.push(audio);
            }
            this.isInitialized = true;
        } catch (error) {
            console.warn("Failed to initialize click sound:", error);
            this.isInitialized = false;
        }
    }

    public playClickSound(): void {
        if (!this.isInitialized || this.audioPool.length === 0) {
            return;
        }

        try {
            // Get the next available audio instance from the pool
            const audio = this.audioPool[this.currentIndex];

            // Reset to beginning and play
            audio.currentTime = 0;
            audio.play().catch((error) => {
                // Handle autoplay restrictions gracefully
                console.warn("Could not play click sound:", error);
            });

            // Move to next audio instance in pool (round-robin)
            // This ensures we never skip sounds even with rapid selections
            this.currentIndex = (this.currentIndex + 1) % this.poolSize;
        } catch (error) {
            console.warn("Error playing click sound:", error);
        }
    }

    // Method to enable audio after user interaction (to handle autoplay restrictions)
    public enableAudio(): void {
        if (this.audioPool.length > 0) {
            // Play a silent sound on first audio instance to unlock audio context
            const audio = this.audioPool[0];
            const originalVolume = audio.volume;
            audio.volume = 0;
            audio
                .play()
                .then(() => {
                    audio.volume = originalVolume; // Restore volume
                })
                .catch(() => {
                    // Ignore errors for this unlock attempt
                });
        }
    }

    // Optional: Method to change playback speed if needed
    public setPlaybackRate(rate: number): void {
        this.playbackRate = Math.max(0.5, Math.min(4.0, rate)); // Clamp between 0.5x and 4.0x
        this.audioPool.forEach((audio) => {
            audio.playbackRate = this.playbackRate;
        });
    }

    // Optional: Method to change volume if needed
    public setVolume(volume: number): void {
        const clampedVolume = Math.max(0, Math.min(1.0, volume)); // Clamp between 0 and 1
        this.audioPool.forEach((audio) => {
            audio.volume = clampedVolume;
        });
    }
}

export const audioManager = AudioManager.getInstance();
