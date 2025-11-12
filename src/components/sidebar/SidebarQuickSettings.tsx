import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Slider } from "../ui/slider";
import {
    VolumeX,
    Volume2,
    Grid3x3,
    Music,
    ChevronDown,
    Minus,
    Plus,
} from "lucide-react";
import { audioManager } from "@/utils/audioManager";
import { backgroundMusicManager } from "@/utils/backgroundMusicManager";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setShowGrid } from "@/redux/features/slices/mainSlice";
import { motion, AnimatePresence } from "framer-motion";

const SidebarQuickSettings = () => {
    const dispatch = useAppDispatch();
    const { showGrid } = useAppSelector((state) => state.main);
    const [isMuted, setIsMuted] = useState(false);
    const [isMusicEnabled, setIsMusicEnabled] = useState(true);
    const [isExpanded, setIsExpanded] = useState(false);
    const [musicVolume, setMusicVolume] = useState(30);
    const [soundVolume, setSoundVolume] = useState(100);

    useEffect(() => {
        // Load preferences on mount
        audioManager.loadMutePreference();
        setIsMuted(audioManager.isMutedState());
        setIsMusicEnabled(backgroundMusicManager.isEnabledState());

        // Load volume levels
        const savedMusicVolume = backgroundMusicManager.getVolume() * 100;
        setMusicVolume(savedMusicVolume);

        // Sound effects volume (normalize from 0-5 scale to 0-100)
        const savedSoundVolume =
            localStorage.getItem("soundEffectsVolume") || "100";
        setSoundVolume(parseFloat(savedSoundVolume));
    }, []);

    const handleToggleMute = () => {
        audioManager.toggleMute();
        setIsMuted(audioManager.isMutedState());
    };

    const handleToggleMusic = () => {
        backgroundMusicManager.toggle();
        setIsMusicEnabled(backgroundMusicManager.isEnabledState());
    };

    const handleToggleGrid = () => {
        dispatch(setShowGrid(!showGrid));
    };

    const handleMusicVolumeChange = (value: number[]) => {
        const volume = value[0];
        setMusicVolume(volume);
        backgroundMusicManager.setVolume(volume / 100);
    };

    const handleSoundVolumeChange = (value: number[]) => {
        const volume = value[0];
        setSoundVolume(volume);

        // Convert from 0-100 to 0-5 scale for audioManager
        const normalizedVolume = (volume / 100) * 5;
        audioManager.setClickVolume(normalizedVolume);
        audioManager.setBubblePopVolume(normalizedVolume);

        // Save preference
        localStorage.setItem("soundEffectsVolume", volume.toString());
    };

    const adjustMusicVolume = (delta: number) => {
        const newVolume = Math.max(0, Math.min(100, musicVolume + delta));
        setMusicVolume(newVolume);
        backgroundMusicManager.setVolume(newVolume / 100);
    };

    const adjustSoundVolume = (delta: number) => {
        const newVolume = Math.max(0, Math.min(100, soundVolume + delta));
        setSoundVolume(newVolume);
        const normalizedVolume = (newVolume / 100) * 5;
        audioManager.setClickVolume(normalizedVolume);
        audioManager.setBubblePopVolume(normalizedVolume);
        localStorage.setItem("soundEffectsVolume", newVolume.toString());
    };

    return (
        <motion.div
            layout
            className="overflow-hidden p-4 rounded-2xl bg-muted/20"
            transition={{
                duration: isExpanded ? 0.5 : 0,
                ease: [0.4, 0, 0.2, 1],
            }}
        >
            <motion.div
                layout
                className={`flex justify-center items-center ${
                    isExpanded ? "flex-col gap-6 pt-4" : "flex-row gap-4"
                }`}
                transition={{
                    duration: isExpanded ? 0.5 : 0,
                    ease: [0.4, 0, 0.2, 1],
                }}
            >
                {/* Background Music Control */}
                <motion.div
                    layout
                    className={`flex items-center ${
                        isExpanded ? "gap-4 w-full" : "gap-3"
                    }`}
                    transition={{
                        duration: isExpanded ? 0.5 : 0,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleToggleMusic}
                        className="flex-shrink-0 w-16 h-16 rounded-full transition-all hover:bg-muted/50"
                        title="Background Music"
                    >
                        <div className="relative scale-[150%]">
                            <Music
                                size={28}
                                className={
                                    isMusicEnabled
                                        ? "text-primary"
                                        : "text-muted-foreground"
                                }
                            />
                            {!isMusicEnabled && (
                                <div className="flex absolute inset-0 justify-center items-center">
                                    <div className="w-[2px] h-9 rotate-45 bg-muted-foreground rounded-full" />
                                </div>
                            )}
                        </div>
                    </Button>

                    <AnimatePresence mode="wait">
                        {isExpanded && (
                            <motion.div
                                initial={{ width: 0, opacity: 0, scale: 0.8 }}
                                animate={{
                                    width: "100%",
                                    opacity: 1,
                                    scale: 1,
                                    transition: {
                                        width: {
                                            duration: 0.4,
                                            ease: [0.4, 0, 0.2, 1],
                                        },
                                        opacity: { duration: 0.3, delay: 0.1 },
                                        scale: { duration: 0.3, delay: 0.1 },
                                    },
                                }}
                                exit={{
                                    width: 0,
                                    opacity: 0,
                                    scale: 0.8,
                                    transition: {
                                        duration: 0,
                                    },
                                }}
                                className="flex overflow-hidden gap-3 items-center"
                            >
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => adjustMusicVolume(-10)}
                                    className="flex-shrink-0 w-9 h-9 rounded-full transition-all hover:bg-muted/50"
                                    disabled={!isMusicEnabled}
                                    title="Decrease volume"
                                >
                                    <Minus size={18} />
                                </Button>
                                <Slider
                                    value={[musicVolume]}
                                    onValueChange={handleMusicVolumeChange}
                                    max={100}
                                    step={1}
                                    className="flex-1"
                                    disabled={!isMusicEnabled}
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => adjustMusicVolume(10)}
                                    className="flex-shrink-0 w-9 h-9 rounded-full transition-all hover:bg-muted/50"
                                    disabled={!isMusicEnabled}
                                    title="Increase volume"
                                >
                                    <Plus size={18} />
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* Sound Effects Control */}
                <motion.div
                    layout
                    className={`flex items-center ${
                        isExpanded ? "gap-4 w-full" : "gap-3"
                    }`}
                    transition={{
                        duration: isExpanded ? 0.5 : 0,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleToggleMute}
                        className="flex-shrink-0 w-16 h-16 rounded-full transition-all hover:bg-muted/50"
                        title="Sound Effects"
                    >
                        <div className="scale-[150%]">
                            {isMuted ? (
                                <VolumeX
                                    size={28}
                                    className="text-muted-foreground"
                                />
                            ) : (
                                <Volume2 size={28} className="text-primary" />
                            )}
                        </div>
                    </Button>

                    <AnimatePresence mode="wait">
                        {isExpanded && (
                            <motion.div
                                initial={{ width: 0, opacity: 0, scale: 0.8 }}
                                animate={{
                                    width: "100%",
                                    opacity: 1,
                                    scale: 1,
                                    transition: {
                                        width: {
                                            duration: 0.4,
                                            ease: [0.4, 0, 0.2, 1],
                                        },
                                        opacity: { duration: 0.3, delay: 0.1 },
                                        scale: { duration: 0.3, delay: 0.1 },
                                    },
                                }}
                                exit={{
                                    width: 0,
                                    opacity: 0,
                                    scale: 0.8,
                                    transition: {
                                        duration: 0,
                                    },
                                }}
                                className="flex overflow-hidden gap-3 items-center"
                            >
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => adjustSoundVolume(-10)}
                                    className="flex-shrink-0 w-9 h-9 rounded-full transition-all hover:bg-muted/50"
                                    disabled={isMuted}
                                    title="Decrease volume"
                                >
                                    <Minus size={18} />
                                </Button>
                                <Slider
                                    value={[soundVolume]}
                                    onValueChange={handleSoundVolumeChange}
                                    max={100}
                                    step={1}
                                    className="flex-1"
                                    disabled={isMuted}
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => adjustSoundVolume(10)}
                                    className="flex-shrink-0 w-9 h-9 rounded-full transition-all hover:bg-muted/50"
                                    disabled={isMuted}
                                    title="Increase volume"
                                >
                                    <Plus size={18} />
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* Grid Toggle */}
                <motion.div
                    layout
                    transition={{
                        duration: isExpanded ? 0.5 : 0,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleToggleGrid}
                        className="flex-shrink-0 w-16 h-16 rounded-full transition-all hover:bg-muted/50"
                        title="Show Grid"
                    >
                        <div className="relative scale-[150%]">
                            <Grid3x3
                                size={28}
                                className={
                                    showGrid
                                        ? "text-primary"
                                        : "text-muted-foreground"
                                }
                            />
                            {!showGrid && (
                                <div className="flex absolute inset-0 justify-center items-center">
                                    <div className="w-[2px] h-9 rotate-45 bg-muted-foreground rounded-full" />
                                </div>
                            )}
                        </div>
                    </Button>
                </motion.div>

                {/* Expand/Collapse Button */}
                <motion.div
                    layout
                    transition={{
                        duration: isExpanded ? 0.5 : 0,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex-shrink-0 w-16 h-16 rounded-full transition-all hover:bg-muted/50"
                        title={
                            isExpanded
                                ? "Hide Volume Controls"
                                : "Show Volume Controls"
                        }
                    >
                        <motion.div
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{
                                duration: isExpanded ? 0.4 : 0,
                                ease: [0.4, 0, 0.2, 1],
                            }}
                            className="scale-[150%]"
                        >
                            <ChevronDown size={28} className="text-primary" />
                        </motion.div>
                    </Button>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default SidebarQuickSettings;
