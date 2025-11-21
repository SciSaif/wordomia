// Game constants - shared between game and game2 features

// Direction map for word visibility calculation
export const DIRECTION_MAP: Record<string, { dx: number; dy: number }> = {
    across: { dx: 1, dy: 0 },
    down: { dx: 0, dy: 1 },
    diag1: { dx: 1, dy: 1 }, // SE
    diag2: { dx: -1, dy: 1 }, // SW
    diag3: { dx: 1, dy: -1 }, // NE
    diag4: { dx: -1, dy: -1 }, // NW
} as const;

// Color constants for found words (Tailwind classes for game1)
export const WORD_COLORS_TAILWIND = [
    "bg-red-400/60",
    "bg-blue-400/60",
    "bg-green-400/60",
    "bg-yellow-400/60",
    "bg-purple-400/60",
    "bg-pink-400/60",
    "bg-indigo-400/60",
    "bg-teal-400/60",
    "bg-orange-400/60",
    "bg-emerald-400/60",
] as const;

// Admin answer colors (more transparent for unfound words - Tailwind classes for game1)
export const ADMIN_WORD_COLORS_TAILWIND = [
    "bg-red-300/30",
    "bg-blue-300/30",
    "bg-green-300/30",
    "bg-yellow-300/30",
    "bg-purple-300/30",
    "bg-pink-300/30",
    "bg-indigo-300/30",
    "bg-teal-300/30",
    "bg-orange-300/30",
    "bg-emerald-300/30",
] as const;

// Color constants for found words (RGBA colors for game2)
export const WORD_COLORS_RGBA = [
    "rgba(239, 68, 68, 0.6)", // red
    "rgba(59, 130, 246, 0.6)", // blue
    "rgba(34, 197, 94, 0.6)", // green
    "rgba(234, 179, 8, 0.6)", // yellow
    "rgba(168, 85, 247, 0.6)", // purple
    "rgba(236, 72, 153, 0.6)", // pink
    "rgba(99, 102, 241, 0.6)", // indigo
    "rgba(20, 184, 166, 0.6)", // teal
    "rgba(249, 115, 22, 0.6)", // orange
    "rgba(16, 185, 129, 0.6)", // emerald
] as const;

// Admin answer colors (more transparent for unfound words - RGBA colors for game2)
export const ADMIN_WORD_COLORS_RGBA = [
    "rgba(239, 68, 68, 0.3)",
    "rgba(59, 130, 246, 0.3)",
    "rgba(34, 197, 94, 0.3)",
    "rgba(234, 179, 8, 0.3)",
    "rgba(168, 85, 247, 0.3)",
    "rgba(236, 72, 153, 0.3)",
    "rgba(99, 102, 241, 0.3)",
    "rgba(20, 184, 166, 0.3)",
    "rgba(249, 115, 22, 0.3)",
    "rgba(16, 185, 129, 0.3)",
] as const;

// Vibrant colors for selected letters
export const LETTER_COLORS = [
    "#FF6B6B", // Vibrant red
    "#4ECDC4", // Turquoise
    "#45B7D1", // Sky blue
    "#FFA07A", // Light salmon
    "#98D8C8", // Mint
    "#F7DC6F", // Yellow
    "#BB8FCE", // Purple
    "#F8B739", // Orange
    "#52C1E8", // Cyan
    "#FF8B94", // Pink
] as const;
