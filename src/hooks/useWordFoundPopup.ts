import { useState, useCallback } from "react";
import { audioManager } from "../utils/audioManager";

/**
 * Custom hook to manage word found popup and auth dialog state
 * Handles the flow when a non-logged-in user finds a word
 */
export const useWordFoundPopup = () => {
    const [isWordFoundPopupOpen, setIsWordFoundPopupOpen] = useState(false);
    const [foundWord, setFoundWord] = useState("");
    const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);

    const handleWordFoundNotLoggedIn = useCallback((word: string) => {
        // Play word found sound
        audioManager.playWordFoundSound();

        setFoundWord(word);
        setIsWordFoundPopupOpen(true);
    }, []);

    const handleLoginClick = useCallback(() => {
        setIsWordFoundPopupOpen(false);
        setIsAuthDialogOpen(true);
    }, []);

    const handlePopupClose = useCallback(() => {
        setIsWordFoundPopupOpen(false);
        setFoundWord("");
    }, []);

    return {
        isWordFoundPopupOpen,
        foundWord,
        isAuthDialogOpen,
        setIsAuthDialogOpen,
        handleWordFoundNotLoggedIn,
        handleLoginClick,
        handlePopupClose,
    };
};
