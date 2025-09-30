// Audio utility for game sounds using Web Audio API for better volume control
class AudioManager {
    private static instance: AudioManager;
    private audioContext: AudioContext | null = null;
    private audioBuffer: AudioBuffer | null = null;
    private isInitialized = false;
    private playbackRate = 2.0; // Speed up the sound by 100% (2x faster)
    private gainValue = 3.0; // Amplify the sound by 3x (can go beyond 1.0 with Web Audio API)
    private isMuted = false; // Mute state

    private constructor() {
        this.initializeAudio();
    }

    public static getInstance(): AudioManager {
        if (!AudioManager.instance) {
            AudioManager.instance = new AudioManager();
        }
        return AudioManager.instance;
    }

    private async initializeAudio(): Promise<void> {
        try {
            // Create Web Audio API context for better control
            this.audioContext = new (window.AudioContext ||
                (window as any).webkitAudioContext)();

            // Fetch and decode the audio file
            const response = await fetch("/click.mp3");
            const arrayBuffer = await response.arrayBuffer();
            this.audioBuffer = await this.audioContext.decodeAudioData(
                arrayBuffer
            );

            this.isInitialized = true;
        } catch (error) {
            console.warn("Failed to initialize click sound:", error);
            this.isInitialized = false;
        }
    }

    public playClickSound(): void {
        if (
            !this.isInitialized ||
            !this.audioContext ||
            !this.audioBuffer ||
            this.isMuted
        ) {
            return;
        }

        try {
            // Create a new source for each play (Web Audio API requirement)
            const source = this.audioContext.createBufferSource();
            source.buffer = this.audioBuffer;
            source.playbackRate.value = this.playbackRate;

            // Create a gain node to control volume (can amplify beyond 1.0)
            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = this.gainValue;

            // Connect: source -> gain -> destination (speakers)
            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // Play the sound
            source.start(0);
        } catch (error) {
            console.warn("Error playing click sound:", error);
        }
    }

    // Method to enable audio after user interaction (to handle autoplay restrictions)
    public enableAudio(): void {
        if (this.audioContext && this.audioContext.state === "suspended") {
            this.audioContext.resume().catch(() => {
                // Ignore errors for this unlock attempt
            });
        }
    }

    // Optional: Method to change playback speed if needed
    public setPlaybackRate(rate: number): void {
        this.playbackRate = Math.max(0.5, Math.min(4.0, rate)); // Clamp between 0.5x and 4.0x
    }

    // Optional: Method to change volume/gain if needed
    public setVolume(volume: number): void {
        // With Web Audio API, we can go beyond 1.0 to amplify
        this.gainValue = Math.max(0, Math.min(5.0, volume)); // Allow up to 5x amplification
    }

    // Mute/unmute methods
    public mute(): void {
        this.isMuted = true;
        // Save preference to localStorage
        localStorage.setItem("audioMuted", "true");
    }

    public unmute(): void {
        this.isMuted = false;
        // Save preference to localStorage
        localStorage.setItem("audioMuted", "false");
    }

    public toggleMute(): void {
        if (this.isMuted) {
            this.unmute();
        } else {
            this.mute();
        }
    }

    public isMutedState(): boolean {
        return this.isMuted;
    }

    // Load mute preference from localStorage
    public loadMutePreference(): void {
        const saved = localStorage.getItem("audioMuted");
        if (saved === "true") {
            this.isMuted = true;
        }
    }
}

export const audioManager = AudioManager.getInstance();
