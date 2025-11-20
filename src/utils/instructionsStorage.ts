const INSTRUCTIONS_SEEN_KEY = "wordomia_instructions_seen";

export const hasSeenInstructions = (): boolean => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(INSTRUCTIONS_SEEN_KEY) === "true";
};

export const markInstructionsSeen = (): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem(INSTRUCTIONS_SEEN_KEY, "true");
};
