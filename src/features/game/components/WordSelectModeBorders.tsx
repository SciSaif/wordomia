import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const WordSelectModeBorders = ({
    gameType = "classic",
}: {
    gameType?: "classic" | "curved";
}) => {
    // Define color themes
    const theme = {
        classic:
            "shadow-[inset_0_0_60px_rgba(168,85,247,0.3)] border-purple-500/20", // Purple
        curved: "shadow-[inset_0_0_60px_rgba(6,182,212,0.3)] border-cyan-500/20", // Cyan
    };

    const pulseTheme = {
        classic: "shadow-[inset_0_0_100px_rgba(168,85,247,0.15)]",
        curved: "shadow-[inset_0_0_100px_rgba(6,182,212,0.15)]",
    };

    const activeTheme = theme[gameType] || theme.classic;
    const activePulse = pulseTheme[gameType] || pulseTheme.classic;

    return (
        <motion.div
            className="fixed inset-0 z-20 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Inner Glow Vignette */}
            <div
                className={cn(
                    "absolute inset-0 rounded-lg border transition-colors duration-500",
                    activeTheme
                )}
            />

            {/* Subtle Pulsing Animation Layer */}
            <motion.div
                className={cn(
                    "absolute inset-0 transition-colors duration-500",
                    activePulse
                )}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            />
        </motion.div>
    );
};

export default WordSelectModeBorders;
