// Audio utility for game sounds using Web Audio API for better volume control
class AudioManager {
    private static instance: AudioManager;
    private audioContext: AudioContext | null = null;
    private clickBuffer: AudioBuffer | null = null;
    private bubblePopBuffer: AudioBuffer | null = null;
    private isClickInitialized = false;
    private isBubblePopInitialized = false;
    private clickPlaybackRate = 2.0; // Speed up the click sound by 100% (2x faster)
    private clickGainValue = 1.0; // Volume for click sound
    private bubblePopPlaybackRate = 1.0; // Normal speed for bubble-pop
    private bubblePopGainValue = 1.0; // Volume for bubble-pop sound
    private isMuted = false; // Mute state

    private constructor() {
        this.loadMutePreference();
        this.loadVolumePreference();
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

            // Initialize both sounds in parallel
            await Promise.all([
                this.loadClickSound(),
                this.loadBubblePopSound(),
            ]);
        } catch (error) {
            console.warn("Failed to initialize audio:", error);
        }
    }

    private async loadClickSound(): Promise<void> {
        try {
            if (!this.audioContext) return;

            // Fetch and decode the click audio file
            const response = await fetch("/click.mp3");
            const arrayBuffer = await response.arrayBuffer();
            this.clickBuffer = await this.audioContext.decodeAudioData(
                arrayBuffer
            );

            this.isClickInitialized = true;
        } catch (error) {
            console.warn("Failed to initialize click sound:", error);
            this.isClickInitialized = false;
        }
    }

    private async loadBubblePopSound(): Promise<void> {
        try {
            if (!this.audioContext) return;

            // Fetch and decode the bubble-pop audio file
            const response = await fetch("/bubble-pop.mp3");
            const arrayBuffer = await response.arrayBuffer();
            this.bubblePopBuffer = await this.audioContext.decodeAudioData(
                arrayBuffer
            );

            this.isBubblePopInitialized = true;
        } catch (error) {
            console.warn("Failed to initialize bubble-pop sound:", error);
            this.isBubblePopInitialized = false;
        }
    }

    public playClickSound(): void {
        if (
            !this.isClickInitialized ||
            !this.audioContext ||
            !this.clickBuffer ||
            this.isMuted
        ) {
            return;
        }

        try {
            // Create a new source for each play (Web Audio API requirement)
            const source = this.audioContext.createBufferSource();
            source.buffer = this.clickBuffer;
            source.playbackRate.value = this.clickPlaybackRate;

            // Create a gain node to control volume (can amplify beyond 1.0)
            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = this.clickGainValue;

            // Connect: source -> gain -> destination (speakers)
            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // Play the sound
            source.start(0);
        } catch (error) {
            console.warn("Error playing click sound:", error);
        }
    }

    public playWordFoundSound(): void {
        if (
            !this.isBubblePopInitialized ||
            !this.audioContext ||
            !this.bubblePopBuffer ||
            this.isMuted
        ) {
            return;
        }

        try {
            // Create a new source for each play (Web Audio API requirement)
            const source = this.audioContext.createBufferSource();
            source.buffer = this.bubblePopBuffer;
            source.playbackRate.value = this.bubblePopPlaybackRate;

            // Create a gain node to control volume
            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = this.bubblePopGainValue;

            // Connect: source -> gain -> destination (speakers)
            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // Play the sound
            source.start(0);
        } catch (error) {
            console.warn("Error playing word found sound:", error);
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

    // Optional: Method to change playback speed for click sound
    public setClickPlaybackRate(rate: number): void {
        this.clickPlaybackRate = Math.max(0.5, Math.min(4.0, rate)); // Clamp between 0.5x and 4.0x
    }

    // Optional: Method to change playback speed for bubble-pop sound
    public setBubblePopPlaybackRate(rate: number): void {
        this.bubblePopPlaybackRate = Math.max(0.5, Math.min(4.0, rate)); // Clamp between 0.5x and 4.0x
    }

    // Optional: Method to change volume/gain for click sound
    public setClickVolume(volume: number): void {
        // With Web Audio API, we can go beyond 1.0 to amplify
        this.clickGainValue = Math.max(0, Math.min(2.0, volume)); // Allow up to 2x amplification
    }

    // Optional: Method to change volume/gain for bubble-pop sound
    public setBubblePopVolume(volume: number): void {
        // With Web Audio API, we can go beyond 1.0 to amplify
        this.bubblePopGainValue = Math.max(0, Math.min(2.0, volume)); // Allow up to 2x amplification
    }

    // Mute/unmute methods
    public mute(): void {
        this.isMuted = true;
        // Save preference to localStorage
        localStorage.setItem("wordomia_audioMuted", "true");
    }

    public unmute(): void {
        this.isMuted = false;
        // Save preference to localStorage
        localStorage.setItem("wordomia_audioMuted", "false");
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
        const saved = localStorage.getItem("wordomia_audioMuted");
        if (saved === null) {
            // Default: sound is ON (not muted)
            this.isMuted = false;
        } else {
            this.isMuted = saved === "true";
        }
    }

    // Load volume preference from localStorage
    public loadVolumePreference(): void {
        const saved = localStorage.getItem("wordomia_soundEffectsVolume");
        if (saved !== null) {
            const volume = parseFloat(saved);
            // Convert from 0-100 to 0-2 scale for audioManager
            const normalizedVolume = (volume / 100) * 2;
            this.clickGainValue = normalizedVolume;
            this.bubblePopGainValue = normalizedVolume;
        }
    }
}

export const audioManager = AudioManager.getInstance();
