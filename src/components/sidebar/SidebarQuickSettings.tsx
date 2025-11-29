import React, { useState, useEffect } from "react";
import { Slider } from "../ui/slider";
import { VolumeX, Volume2, Grid3x3, Music, Settings2 } from "lucide-react";
import { audioManager } from "@/utils/audioManager";
import { backgroundMusicManager } from "@/utils/backgroundMusicManager";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setShowGrid } from "@/redux/features/slices/mainSlice";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface QuickSettingsProps {
    gameType?: "classic" | "curved";
}

const SidebarQuickSettings = ({ gameType = "classic" }: QuickSettingsProps) => {
    const dispatch = useAppDispatch();
    const { showGrid } = useAppSelector((state) => state.main);
    const [isMuted, setIsMuted] = useState(false);
    const [isMusicEnabled, setIsMusicEnabled] = useState(true);
    const [showVolumeControls, setShowVolumeControls] = useState(false);
    const [musicVolume, setMusicVolume] = useState(30);
    const [soundVolume, setSoundVolume] = useState(100);

    const activeColor =
        gameType === "curved" ? "text-cyan-400" : "text-fuchsia-400";
    const sliderColor =
        gameType === "curved" ? "bg-cyan-500" : "bg-fuchsia-500";

    useEffect(() => {
        audioManager.loadMutePreference();
        setIsMuted(audioManager.isMutedState());
        setIsMusicEnabled(backgroundMusicManager.isEnabledState());
        const savedMusicVolume = backgroundMusicManager.getVolume() * 100;
        setMusicVolume(savedMusicVolume);
        const savedSoundVolume =
            localStorage.getItem("wordomia_soundEffectsVolume") || "100";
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

    return (
        <div className="overflow-hidden p-3 rounded-xl border bg-white/5 border-white/10">
            <div className="flex justify-between items-center">
                <span className="text-xs font-bold tracking-wider uppercase text-slate-400">
                    Settings
                </span>
                <button
                    onClick={() => setShowVolumeControls(!showVolumeControls)}
                    className={cn(
                        "p-1.5 rounded-full hover:bg-white/10 transition-colors",
                        showVolumeControls ? "text-white" : "text-slate-500"
                    )}
                >
                    <Settings2 size={14} />
                </button>
            </div>

            {/* Main Buttons Row */}
            <div className="flex gap-2 mt-3">
                {/* Grid Toggle */}
                <button
                    onClick={() => dispatch(setShowGrid(!showGrid))}
                    className={cn(
                        "flex flex-1 gap-2 justify-center items-center h-10 text-xs font-bold rounded-lg border transition-all duration-300",
                        showGrid
                            ? `text-white bg-white/10 border-white/20`
                            : "bg-transparent border-transparent text-slate-500 hover:bg-white/5"
                    )}
                >
                    <Grid3x3
                        size={16}
                        className={showGrid ? activeColor : ""}
                    />
                    GRID
                </button>

                {/* Sound Toggle */}
                <button
                    onClick={handleToggleMute}
                    className={cn(
                        "flex flex-1 justify-center items-center h-10 rounded-lg border transition-all duration-300",
                        !isMuted
                            ? `text-white bg-white/10 border-white/20`
                            : "bg-transparent border-transparent text-slate-500 hover:bg-white/5"
                    )}
                >
                    {isMuted ? (
                        <VolumeX size={18} />
                    ) : (
                        <Volume2 size={18} className={activeColor} />
                    )}
                </button>

                {/* Music Toggle */}
                <button
                    onClick={handleToggleMusic}
                    className={cn(
                        "flex flex-1 justify-center items-center h-10 rounded-lg border transition-all duration-300",
                        isMusicEnabled
                            ? `text-white bg-white/10 border-white/20`
                            : "bg-transparent border-transparent text-slate-500 hover:bg-white/5"
                    )}
                >
                    <div className="relative">
                        <Music
                            size={18}
                            className={isMusicEnabled ? activeColor : ""}
                        />
                        {!isMusicEnabled && (
                            <div className="flex absolute inset-0 justify-center items-center">
                                <div className="w-[1.5px] h-6 bg-slate-500 rotate-45 rounded-full" />
                            </div>
                        )}
                    </div>
                </button>
            </div>

            {/* Expandable Volume Sliders */}
            <AnimatePresence>
                {showVolumeControls && (
                    <motion.div
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{ height: "auto", opacity: 1, marginTop: 12 }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        className="overflow-hidden space-y-3"
                    >
                        <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold text-slate-500">
                                <span>SOUND FX</span>
                                <span>{Math.round(soundVolume)}%</span>
                            </div>
                            <Slider
                                value={[soundVolume]}
                                onValueChange={(v) => {
                                    setSoundVolume(v[0]);
                                    const normalized = (v[0] / 100) * 2;
                                    audioManager.setClickVolume(normalized);
                                    audioManager.setBubblePopVolume(normalized);
                                    localStorage.setItem(
                                        "wordomia_soundEffectsVolume",
                                        v[0].toString()
                                    );
                                }}
                                max={100}
                                step={1}
                                className={cn(
                                    "[&>.relative>.absolute]:" + sliderColor
                                )}
                                disabled={isMuted}
                            />
                        </div>

                        <div className="space-y-1.5 pb-1">
                            <div className="flex justify-between text-[10px] font-bold text-slate-500">
                                <span>MUSIC</span>
                                <span>{Math.round(musicVolume)}%</span>
                            </div>
                            <Slider
                                value={[musicVolume]}
                                onValueChange={(v) => {
                                    setMusicVolume(v[0]);
                                    backgroundMusicManager.setVolume(
                                        v[0] / 100
                                    );
                                }}
                                max={100}
                                step={1}
                                className={cn(
                                    "[&>.relative>.absolute]:" + sliderColor
                                )}
                                disabled={!isMusicEnabled}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SidebarQuickSettings;
