class BackgroundMusicManager {
    private static instance: BackgroundMusicManager;
    private audio: HTMLAudioElement | null = null;
    private isEnabled = true;
    private isInitialized = false;
    private currentTrackIndex = -1;
    private wasPlayingBeforeHidden = false;
    private userVolume = 0.3; // Store user-facing volume (0-1)

    // Volume scale factor to reduce overall volume
    // This scales down all volume operations so even at 100% it's quieter
    private readonly VOLUME_SCALE = 0.5;

    // List of background music URLs
    // You can add local files (place them in the public/music folder) or external URLs
    private readonly musicTracks = [
        "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/audio/Sonder(chosic.com).mp3",
        "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/audio/Wildflowers-chosic.com_.mp3",
        "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/audio/Magical-Moments-chosic.com_.mp3",
        "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/audio/china-chinese-asian-music-269847.mp3",
        "https://pub-5698195300f645fe8fd895e46cb21564.r2.dev/wordomia/audio/asian-china-chinese-music-347990.mp3",
    ];

    private constructor() {
        this.loadPreference();
        this.loadVolumePreference();
        this.initializeAudio();
    }

    public static getInstance(): BackgroundMusicManager {
        if (!BackgroundMusicManager.instance) {
            BackgroundMusicManager.instance = new BackgroundMusicManager();
        }
        return BackgroundMusicManager.instance;
    }

    private initializeAudio(): void {
        try {
            // Create audio element
            this.audio = new Audio();
            this.audio.loop = false; // We'll handle looping manually to switch tracks

            // Load saved volume or use default
            const savedVolume = localStorage.getItem(
                "wordomia_backgroundMusicVolume"
            );
            if (savedVolume !== null) {
                const volume = parseFloat(savedVolume);
                if (!isNaN(volume) && volume >= 0 && volume <= 1) {
                    this.userVolume = volume;
                    this.audio.volume = volume * this.VOLUME_SCALE;
                } else {
                    this.userVolume = 0.3; // Default: 30%
                    this.audio.volume = 0.3 * this.VOLUME_SCALE; // Default: 30% scaled
                }
            } else {
                this.userVolume = 0.3; // Default: 30%
                this.audio.volume = 0.3 * this.VOLUME_SCALE; // Default: 30% scaled
            }

            // Handle track ending - play next random track
            this.audio.addEventListener("ended", () => {
                this.playNextRandomTrack();
            });

            // Handle errors
            this.audio.addEventListener("error", (e) => {
                console.warn("Background music error:", e);
                // Try to play next track on error
                this.playNextRandomTrack();
            });

            this.isInitialized = true;
        } catch (error) {
            console.warn("Failed to initialize background music:", error);
            this.isInitialized = false;
        }
    }

    /**
     * Select and play a random track from the list
     */
    private selectRandomTrack(): number {
        // Select a random index, ensuring it's different from current (if possible)
        let newIndex: number;
        if (this.musicTracks.length === 1) {
            newIndex = 0;
        } else {
            do {
                newIndex = Math.floor(Math.random() * this.musicTracks.length);
            } while (
                newIndex === this.currentTrackIndex &&
                this.musicTracks.length > 1
            );
        }
        return newIndex;
    }

    /**
     * Play the next random track
     */
    private playNextRandomTrack(): void {
        if (!this.isEnabled || !this.isInitialized || !this.audio) {
            return;
        }

        // Check if there are any tracks available
        if (this.musicTracks.length === 0) {
            console.warn("No background music tracks configured");
            return;
        }

        this.currentTrackIndex = this.selectRandomTrack();
        const trackUrl = this.musicTracks[this.currentTrackIndex];

        this.audio.src = trackUrl;
        this.audio.play().catch((error) => {
            // Autoplay might be blocked, we'll handle this in enableMusic()
            console.warn("Background music autoplay blocked:", error);
        });
    }

    /**
     * Start playing background music (call this after user interaction)
     */
    public start(): void {
        if (!this.isInitialized || !this.audio || !this.isEnabled) {
            return;
        }

        // Check if there are any tracks available
        if (this.musicTracks.length === 0) {
            console.warn("No background music tracks configured");
            return;
        }

        // If already playing, don't restart
        if (!this.audio.paused) {
            return;
        }

        // If no track is loaded yet, select and play a random one
        if (this.currentTrackIndex === -1) {
            this.playNextRandomTrack();
        } else {
            // Resume current track
            this.audio.play().catch((error) => {
                console.warn("Failed to play background music:", error);
            });
        }
    }

    /**
     * Stop playing background music
     */
    public stop(): void {
        if (!this.audio) {
            return;
        }

        this.audio.pause();
        this.audio.currentTime = 0;
    }

    /**
     * Pause background music
     */
    public pause(): void {
        if (!this.audio) {
            return;
        }

        this.audio.pause();
    }

    /**
     * Resume background music
     */
    public resume(): void {
        if (!this.audio || !this.isEnabled) {
            return;
        }

        this.audio.play().catch((error) => {
            console.warn("Failed to resume background music:", error);
        });
    }

    /**
     * Enable background music and start playing
     */
    public enable(): void {
        this.isEnabled = true;
        this.savePreference();
        this.start();
    }

    /**
     * Disable background music and stop playing
     */
    public disable(): void {
        this.isEnabled = false;
        this.savePreference();
        this.stop();
    }

    /**
     * Toggle background music on/off
     */
    public toggle(): void {
        if (this.isEnabled) {
            this.disable();
        } else {
            this.enable();
        }
    }

    /**
     * Check if background music is currently enabled
     */
    public isEnabledState(): boolean {
        return this.isEnabled;
    }

    /**
     * Check if background music is currently playing
     */
    public isPlaying(): boolean {
        return this.audio ? !this.audio.paused : false;
    }

    /**
     * Set volume (0.0 to 1.0)
     */
    public setVolume(volume: number): void {
        if (!this.audio) {
            return;
        }

        this.userVolume = Math.max(0, Math.min(1, volume));
        this.audio.volume = this.userVolume * this.VOLUME_SCALE;
        this.saveVolumePreference();
    }

    /**
     * Get current volume (returns user-facing volume, 0.0 to 1.0)
     */
    public getVolume(): number {
        return this.userVolume;
    }

    /**
     * Save preference to localStorage
     */
    private savePreference(): void {
        localStorage.setItem(
            "wordomia_backgroundMusicEnabled",
            String(this.isEnabled)
        );
    }

    /**
     * Load preference from localStorage
     */
    private loadPreference(): void {
        const saved = localStorage.getItem("wordomia_backgroundMusicEnabled");
        if (saved === null) {
            // Default: background music is ON
            this.isEnabled = true;
        } else {
            this.isEnabled = saved === "true";
        }
    }

    /**
     * Save volume preference to localStorage
     */
    private saveVolumePreference(): void {
        localStorage.setItem(
            "wordomia_backgroundMusicVolume",
            this.userVolume.toString()
        );
    }

    /**
     * Load volume preference from localStorage
     * Note: Volume is actually set in initializeAudio() after audio element is created
     */
    private loadVolumePreference(): void {
        // Volume loading is handled in initializeAudio() where the audio element is created
        // This method is kept for consistency with loadPreference() pattern
    }

    /**
     * Handle user interaction to enable autoplay
     * Call this method after any user interaction to unlock audio playback
     */
    public handleUserInteraction(): void {
        // Start playing if enabled and not already playing
        if (this.isEnabled && this.isInitialized && !this.isPlaying()) {
            this.start();
        }
    }

    /**
     * Handle visibility change (tab switch, app switch)
     * Pauses music when tab/app is hidden, resumes when visible again
     */
    private handleVisibilityChange = (): void => {
        if (document.hidden) {
            // Tab/app is now hidden - pause music if it's playing
            if (this.isPlaying()) {
                this.wasPlayingBeforeHidden = true;
                this.pause();
            }
        } else {
            // Tab/app is now visible - resume music if it was playing before
            if (this.wasPlayingBeforeHidden && this.isEnabled) {
                this.resume();
                this.wasPlayingBeforeHidden = false;
            }
        }
    };

    /**
     * Initialize visibility change detection
     * Call this once to set up automatic pause/resume on tab/app switch
     */
    public initializeVisibilityDetection(): void {
        // Handle visibility change (works for tab switching and app switching on mobile)
        document.addEventListener(
            "visibilitychange",
            this.handleVisibilityChange
        );

        // Additional events for better mobile support
        window.addEventListener("blur", () => {
            if (this.isPlaying()) {
                this.wasPlayingBeforeHidden = true;
                this.pause();
            }
        });

        window.addEventListener("focus", () => {
            if (this.wasPlayingBeforeHidden && this.isEnabled) {
                this.resume();
                this.wasPlayingBeforeHidden = false;
            }
        });
    }

    /**
     * Clean up event listeners (call when needed for cleanup)
     */
    public cleanup(): void {
        document.removeEventListener(
            "visibilitychange",
            this.handleVisibilityChange
        );
    }
}

export const backgroundMusicManager = BackgroundMusicManager.getInstance();
