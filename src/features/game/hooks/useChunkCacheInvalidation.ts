import { useEffect, useRef } from "react";
import { apiSlice } from "../../../redux/features/apiSlice";
import { store } from "../../../redux/store";

const CACHE_INVALIDATION_INTERVAL_MS = 10000; // 10 seconds

type ChunkIdentifier = {
    x: number;
    y: number;
    map_id: string;
};

/**
 * Hook to periodically invalidate and refetch only visible chunk caches.
 * This ensures that when other players find words, only visible chunks are refreshed,
 * preventing unnecessary API calls for chunks the user can't see.
 *
 * @param loadedChunks - Array of chunk identifiers that are currently loaded/visible
 * @param mapId - The map ID (used to determine if invalidation should be enabled)
 * @param enabled - Whether cache invalidation is enabled (default: true)
 * @param apiEndpoint - The API endpoint to use ('getMapChunk' or 'getMapChunk2')
 */
export const useChunkCacheInvalidation = (
    loadedChunks: ChunkIdentifier[],
    mapId: string | undefined,
    enabled: boolean = true,
    apiEndpoint: "getMapChunk" | "getMapChunk2" = "getMapChunk"
) => {
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!enabled || !mapId || loadedChunks.length === 0) {
            return;
        }

        // Get the appropriate API endpoint
        const endpoint =
            apiEndpoint === "getMapChunk"
                ? apiSlice.endpoints.getMapChunk
                : apiSlice.endpoints.getMapChunk2;

        const tagType =
            apiEndpoint === "getMapChunk" ? "MapChunk" : "MapChunk2";

        /**
         * Invalidates and refetches only the currently loaded chunks.
         * This prevents refetching hundreds of cached chunks that aren't visible.
         */
        const invalidateAndRefetchVisibleChunks = () => {
            loadedChunks.forEach((identifier) => {
                // Invalidate the specific chunk by its tag
                store.dispatch(
                    apiSlice.util.invalidateTags([
                        {
                            type: tagType,
                            id: `${identifier.x}-${identifier.y}-${identifier.map_id}`,
                        },
                    ])
                );

                // Trigger a refetch for this specific chunk
                // RTK Query will use cached data if fresh, or refetch if stale
                store.dispatch(
                    endpoint.initiate(identifier, { forceRefetch: false })
                );
            });
        };

        // Initial invalidation on mount to ensure fresh data
        invalidateAndRefetchVisibleChunks();

        // Set up periodic invalidation every 10 seconds
        intervalRef.current = setInterval(
            invalidateAndRefetchVisibleChunks,
            CACHE_INVALIDATION_INTERVAL_MS
        );

        // Cleanup: clear interval on unmount or when dependencies change
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [loadedChunks, mapId, enabled, apiEndpoint]);
};
