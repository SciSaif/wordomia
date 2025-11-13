import { useEffect, useCallback } from "react";
import { CELL_SIZE } from "../settings";
import { ReactZoomPanPinchRef } from "react-zoom-pan-pinch";

export interface KeyboardControlsOptions {
    setTransform: (
        x: number,
        y: number,
        scale: number,
        animationTime?: number
    ) => void;
    zoomIn: (step?: number, animationTime?: number) => void;
    zoomOut: (step?: number, animationTime?: number) => void;
    instance: any; // TransformInstance from react-zoom-pan-pinch
    onViewChange?: (ref: ReactZoomPanPinchRef) => void;
    disabled?: boolean;
}

interface UseKeyboardControlsReturn {
    // Currently no return values needed, but we can add if necessary
}

/**
 * Custom hook for keyboard navigation and zoom controls
 *
 * Controls:
 * - WASD or Arrow Keys: Move around the grid
 * - E: Zoom in
 * - Q: Zoom out
 * - R: Reset view to center
 *
 * @param options - Configuration object with transform functions and instance
 * @returns Object with any exposed functionality (currently empty)
 */
export const useKeyboardControls = ({
    setTransform,
    zoomIn,
    zoomOut,
    instance,
    onViewChange,
    disabled = false,
}: KeyboardControlsOptions): UseKeyboardControlsReturn => {
    // Movement step size - adjusted based on current zoom level
    const getMovementStep = useCallback(() => {
        if (!instance?.transformState) return CELL_SIZE;
        const currentScale = instance.transformState.scale || 1;
        // Increase movement step when zoomed out, decrease when zoomed in
        return CELL_SIZE * (2 / currentScale);
    }, [instance]);

    // Handle movement in a specific direction
    const handleMove = useCallback(
        (direction: "up" | "down" | "left" | "right") => {
            if (!instance?.transformState) return;

            const currentState = instance.transformState;
            const step = getMovementStep();

            let newX = currentState.positionX;
            let newY = currentState.positionY;

            switch (direction) {
                case "up":
                    newY += step;
                    break;
                case "down":
                    newY -= step;
                    break;
                case "left":
                    newX += step;
                    break;
                case "right":
                    newX -= step;
                    break;
            }

            // Smooth animation for movement
            setTransform(newX, newY, currentState.scale, 200);

            // Trigger view change callback after movement to fetch chunks
            if (onViewChange && instance) {
                // Small delay to let the transform complete
                setTimeout(() => {
                    onViewChange({
                        state: {
                            positionX: newX,
                            positionY: newY,
                            scale: currentState.scale,
                            previousScale: currentState.scale,
                        },
                        instance,
                    } as ReactZoomPanPinchRef);
                }, 220); // Slightly longer than animation time
            }
        },
        [instance, setTransform, getMovementStep, onViewChange]
    );

    // Handle zoom functionality
    const handleZoom = useCallback(
        (action: "in" | "out") => {
            if (!instance?.transformState) return;

            const animationTime = 200; // ms
            const zoomStep = 0.3; // Zoom factor
            const currentState = instance.transformState;

            if (action === "in") {
                zoomIn(zoomStep, animationTime);
            } else {
                zoomOut(zoomStep, animationTime);
            }

            // Trigger view change callback after zoom to fetch chunks
            if (onViewChange && instance) {
                // Small delay to let the zoom complete
                setTimeout(() => {
                    // Get the updated state after zoom
                    const newScale =
                        action === "in"
                            ? currentState.scale * (1 + zoomStep)
                            : currentState.scale * (1 - zoomStep);

                    onViewChange({
                        state: {
                            positionX: currentState.positionX,
                            positionY: currentState.positionY,
                            scale: newScale,
                            previousScale: currentState.scale,
                        },
                        instance,
                    } as ReactZoomPanPinchRef);
                }, animationTime + 20);
            }
        },
        [zoomIn, zoomOut, instance, onViewChange]
    );

    // Reset view to center
    const handleReset = useCallback(() => {
        setTransform(0, 0, 1, 300);

        // Trigger view change callback after reset to fetch chunks
        if (onViewChange && instance) {
            // Small delay to let the reset complete
            setTimeout(() => {
                onViewChange({
                    state: {
                        positionX: 0,
                        positionY: 0,
                        scale: 1,
                        previousScale: instance.transformState?.scale || 1,
                    },
                    instance,
                } as ReactZoomPanPinchRef);
            }, 320); // Slightly longer than animation time
        }
    }, [setTransform, onViewChange, instance]);

    // Keyboard event handler
    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (disabled) return;

            // Ignore keyboard controls if user is typing in an input/textarea
            const activeElement = document.activeElement;
            const isTyping =
                activeElement instanceof HTMLInputElement ||
                activeElement instanceof HTMLTextAreaElement ||
                activeElement?.getAttribute("contenteditable") === "true";

            if (isTyping) return;

            // Prevent default behavior for our controlled keys
            const controlledKeys = [
                "w",
                "a",
                "s",
                "d",
                "ArrowUp",
                "ArrowDown",
                "ArrowLeft",
                "ArrowRight",
                "e",
                "q",
                "r",
            ];
            if (controlledKeys.includes(event.key.toLowerCase())) {
                event.preventDefault();
            }

            switch (event.key.toLowerCase()) {
                // Movement controls
                case "w":
                case "arrowup":
                    handleMove("up");
                    break;
                case "s":
                case "arrowdown":
                    handleMove("down");
                    break;
                case "a":
                case "arrowleft":
                    handleMove("left");
                    break;
                case "d":
                case "arrowright":
                    handleMove("right");
                    break;

                // Zoom controls
                case "e":
                    handleZoom("in");
                    break;
                case "q":
                    handleZoom("out");
                    break;

                // Reset view
                case "r":
                    handleReset();
                    break;
            }
        },
        [disabled, handleMove, handleZoom, handleReset]
    );

    // Set up event listeners
    useEffect(() => {
        if (disabled) return;

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [handleKeyDown, disabled]);

    return {};
};
