import { useState, useEffect } from "react";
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
import { cn } from "@/lib/utils";

const SidebarQuickSettings = () => {
    const dispatch = useAppDispatch();
    const { showGrid } = useAppSelector((state) => state.main);
    const [isMuted, setIsMuted] = useState(false);
    const [isMusicEnabled, setIsMusicEnabled] = useState(true);
    const [isExpanded, setIsExpanded] = useState(false);
    const [musicVolume, setMusicVolume] = useState(30);
    const [soundVolume, setSoundVolume] = useState(100);

    useEffect(() => {
        audioManager.loadMutePreference();
        setIsMuted(audioManager.isMutedState());
        setIsMusicEnabled(backgroundMusicManager.isEnabledState());
        const savedMusicVolume = backgroundMusicManager.getVolume() * 100;
        setMusicVolume(savedMusicVolume);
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
        const normalizedVolume = (volume / 100) * 2;
        audioManager.setClickVolume(normalizedVolume);
        audioManager.setBubblePopVolume(normalizedVolume);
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
        const normalizedVolume = (newVolume / 100) * 2;
        audioManager.setClickVolume(normalizedVolume);
        audioManager.setBubblePopVolume(normalizedVolume);
        localStorage.setItem("soundEffectsVolume", newVolume.toString());
    };

    return (
        <div className="overflow-hidden relative rounded-2xl border border-white/10 bg-white/5">
            {/* Main Row */}
            <div className="flex justify-between items-center p-2">
                {/* Music Toggle */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleToggleMusic}
                    className={cn(
                        "w-12 h-12 rounded-xl transition-all duration-300",
                        isMusicEnabled
                            ? "text-violet-300 bg-violet-500/20 hover:bg-violet-500/30 hover:text-violet-200"
                            : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                    )}
                >
                    <Music size={20} />
                </Button>

                {/* SFX Toggle */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleToggleMute}
                    className={cn(
                        "w-12 h-12 rounded-xl transition-all duration-300",
                        !isMuted
                            ? "text-cyan-300 bg-cyan-500/20 hover:bg-cyan-500/30 hover:text-cyan-200"
                            : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                    )}
                >
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </Button>

                {/* Grid Toggle */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleToggleGrid}
                    className={cn(
                        "w-12 h-12 rounded-xl transition-all duration-300",
                        showGrid
                            ? "text-fuchsia-300 bg-fuchsia-500/20 hover:bg-fuchsia-500/30 hover:text-fuchsia-200"
                            : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                    )}
                >
                    <Grid3x3 size={20} />
                </Button>

                {/* Expand Trigger */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-12 h-12 rounded-xl transition-all text-slate-400 hover:bg-white/5 hover:text-white"
                >
                    <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}>
                        <ChevronDown size={20} />
                    </motion.div>
                </Button>
            </div>

            {/* Expanded Sliders */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "circOut" }}
                    >
                        <div className="px-4 pt-2 pb-4 space-y-4 border-t bg-black/20 border-white/5">
                            {/* Music Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-slate-500">
                                    <span>Music</span>
                                    <span>{Math.round(musicVolume)}%</span>
                                </div>
                                <div className="flex gap-3 items-center">
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="w-6 h-6 rounded-full hover:bg-white/10 text-slate-400"
                                        onClick={() => adjustMusicVolume(-10)}
                                    >
                                        <Minus size={12} />
                                    </Button>
                                    <Slider
                                        value={[musicVolume]}
                                        onValueChange={handleMusicVolumeChange}
                                        max={100}
                                        step={1}
                                        className="flex-1 cursor-grab active:cursor-grabbing"
                                    />
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="w-6 h-6 rounded-full hover:bg-white/10 text-slate-400"
                                        onClick={() => adjustMusicVolume(10)}
                                    >
                                        <Plus size={12} />
                                    </Button>
                                </div>
                            </div>

                            {/* SFX Slider */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-slate-500">
                                    <span>Sound FX</span>
                                    <span>{Math.round(soundVolume)}%</span>
                                </div>
                                <div className="flex gap-3 items-center">
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="w-6 h-6 rounded-full hover:bg-white/10 text-slate-400"
                                        onClick={() => adjustSoundVolume(-10)}
                                    >
                                        <Minus size={12} />
                                    </Button>
                                    <Slider
                                        value={[soundVolume]}
                                        onValueChange={handleSoundVolumeChange}
                                        max={100}
                                        step={1}
                                        className="flex-1 cursor-grab active:cursor-grabbing"
                                    />
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="w-6 h-6 rounded-full hover:bg-white/10 text-slate-400"
                                        onClick={() => adjustSoundVolume(10)}
                                    >
                                        <Plus size={12} />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SidebarQuickSettings;
