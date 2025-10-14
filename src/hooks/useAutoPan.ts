// hooks/useAutoPan.ts
import { useEffect, useRef, useCallback } from "react";

interface TransformState {
    positionX: number;
    positionY: number;
    scale: number;
}

interface AutoPanOptions {
    isActive: boolean; // Whether auto-panning should be active (e.g., during word selection)
    edgeThreshold?: number; // Distance from edge to trigger panning (in pixels)
    panSpeed?: number; // Base panning speed
    getTransformState: () => TransformState; // Function to get current transform state
    setTransform: (
        x: number,
        y: number,
        scale: number,
        duration?: number
    ) => void; // Function to set transform
    onViewChange?: () => void; // Callback to trigger view change (for chunk fetching)
    onPanUpdate?: (clientX: number, clientY: number) => void; // Callback to update selection during panning
    footerHeight?: number; // Height of footer to exclude from bottom edge detection
}

/**
 * Custom hook for auto-panning when cursor/touch approaches viewport edges
 *
 * This hook monitors the mouse/touch position and automatically pans the view
 * when the cursor gets close to the edges during active selection.
 *
 * @param options - Configuration options for auto-panning behavior
 */
export const useAutoPan = ({
    isActive,
    edgeThreshold = 80,
    panSpeed = 5,
    getTransformState,
    setTransform,
    onViewChange,
    onPanUpdate,
    footerHeight = 0,
}: AutoPanOptions) => {
    const animationFrameRef = useRef<number | null>(null);
    const currentPositionRef = useRef<{ x: number; y: number } | null>(null);
    const lastViewChangeRef = useRef<number>(0);
    const VIEW_CHANGE_THROTTLE = 100; // ms between view change calls

    /**
     * Calculate the auto-pan velocity based on cursor position
     * Returns {dx, dy} velocity vectors
     */
    const calculatePanVelocity = useCallback(
        (clientX: number, clientY: number) => {
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            let dx = 0;
            let dy = 0;

            // Calculate distance from edges
            const distanceFromLeft = clientX;
            const distanceFromRight = viewportWidth - clientX;
            const distanceFromTop = clientY;
            // Account for footer at the bottom by reducing effective viewport height
            const distanceFromBottom = viewportHeight - footerHeight - clientY;

            // Left edge
            if (distanceFromLeft < edgeThreshold) {
                const intensity = 1 - distanceFromLeft / edgeThreshold;
                dx = panSpeed * intensity;
            }
            // Right edge
            else if (distanceFromRight < edgeThreshold) {
                const intensity = 1 - distanceFromRight / edgeThreshold;
                dx = -panSpeed * intensity;
            }

            // Top edge
            if (distanceFromTop < edgeThreshold) {
                const intensity = 1 - distanceFromTop / edgeThreshold;
                dy = panSpeed * intensity;
            }
            // Bottom edge (excluding footer area)
            else if (
                distanceFromBottom < edgeThreshold &&
                clientY < viewportHeight - footerHeight
            ) {
                const intensity = 1 - distanceFromBottom / edgeThreshold;
                dy = -panSpeed * intensity;
            }

            return { dx, dy };
        },
        [edgeThreshold, panSpeed, footerHeight]
    );

    /**
     * Animation loop for smooth auto-panning
     * Optimized to minimize work done per frame
     */
    const animatePan = useCallback(() => {
        if (!isActive || !currentPositionRef.current) {
            return;
        }

        const { x: clientX, y: clientY } = currentPositionRef.current;
        const { dx, dy } = calculatePanVelocity(clientX, clientY);

        // Only pan if there's movement
        if (dx !== 0 || dy !== 0) {
            const { positionX, positionY, scale } = getTransformState();

            // Apply the pan transformation
            setTransform(
                positionX + dx * scale,
                positionY + dy * scale,
                scale,
                0 // No animation duration for smooth continuous panning
            );

            // Trigger view change for chunk fetching (throttled)
            // This is an expensive operation, so we throttle it more aggressively
            const now = Date.now();
            if (
                onViewChange &&
                now - lastViewChangeRef.current > VIEW_CHANGE_THROTTLE
            ) {
                lastViewChangeRef.current = now;
                // Defer the view change to next tick to keep animation smooth
                Promise.resolve().then(() => {
                    onViewChange();
                });
            }

            // Update selection with current cursor position after panning
            // Only call this if we haven't called it recently to reduce overhead
            if (onPanUpdate) {
                onPanUpdate(clientX, clientY);
            }
        }

        // Continue the animation loop
        animationFrameRef.current = requestAnimationFrame(animatePan);
    }, [
        isActive,
        getTransformState,
        setTransform,
        calculatePanVelocity,
        onViewChange,
        onPanUpdate,
    ]);

    /**
     * Start auto-panning animation loop
     */
    const startAutoPan = useCallback(() => {
        if (animationFrameRef.current) {
            return; // Already running
        }
        animationFrameRef.current = requestAnimationFrame(animatePan);
    }, [animatePan]);

    /**
     * Stop auto-panning animation loop
     */
    const stopAutoPan = useCallback(() => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        currentPositionRef.current = null;
    }, []);

    /**
     * Update cursor position and manage auto-pan state
     */
    const updateCursorPosition = useCallback(
        (clientX: number, clientY: number) => {
            if (!isActive) return;

            currentPositionRef.current = { x: clientX, y: clientY };

            // Check if cursor is near edge
            const { dx, dy } = calculatePanVelocity(clientX, clientY);
            const isNearEdge = dx !== 0 || dy !== 0;

            if (isNearEdge && !animationFrameRef.current) {
                startAutoPan();
            } else if (!isNearEdge && animationFrameRef.current) {
                stopAutoPan();
            }
        },
        [isActive, calculatePanVelocity, startAutoPan, stopAutoPan]
    );

    /**
     * Cleanup on unmount or when auto-pan is deactivated
     */
    useEffect(() => {
        if (!isActive) {
            stopAutoPan();
        }

        return () => {
            stopAutoPan();
        };
    }, [isActive, stopAutoPan]);

    /**
     * Get the current pan offset being applied
     * Returns the delta movement per frame
     */
    const getPanDelta = useCallback(() => {
        if (!isActive || !currentPositionRef.current) {
            return { dx: 0, dy: 0 };
        }
        const { x: clientX, y: clientY } = currentPositionRef.current;
        return calculatePanVelocity(clientX, clientY);
    }, [isActive, calculatePanVelocity]);

    return {
        updateCursorPosition,
        stopAutoPan,
        getPanDelta,
    };
};
