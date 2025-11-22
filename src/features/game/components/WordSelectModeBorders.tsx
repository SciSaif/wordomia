import React from "react";
import { motion } from "framer-motion";

const WordSelectModeBorders = () => {
    return (
        <motion.div
            // Ensure clicks pass through to the game
            className="fixed inset-0 z-20 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Inner Glow Vignette */}
            <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(168,85,247,0.3)] border border-purple-500/20 rounded-lg" />

            {/* Subtle Pulsing Animation Layer */}
            <motion.div
                className="absolute inset-0 shadow-[inset_0_0_100px_rgba(168,85,247,0.15)]"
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
