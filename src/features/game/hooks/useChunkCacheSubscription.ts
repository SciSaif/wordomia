import { useEffect, useRef } from "react";
import { store } from "../../../redux/store";
import { MapChunk, mapApi } from "../../../redux/features/apis/mapApi";
import { MapChunk2, mapApi2 } from "../../../redux/features/apis/mapApi2";

type ChunkIdentifier = {
    x: number;
    y: number;
    map_id: string;
};

const CACHE_CHECK_INTERVAL_MS = 1000; // Check cache every second

/**
 * Hook to monitor cache updates for loaded chunks.
 * When chunks are refetched after cache invalidation, this hook
 * detects the updates and triggers a callback to update the component state.
 *
 * Uses polling to check for cache updates, which is more efficient than
 * subscribing to the entire store.
 *
 * @param loadedChunks - Array of chunk identifiers that are currently loaded
 * @param onChunkUpdate - Callback when a chunk is updated in cache
 * @param mapId - The current map ID
 * @param apiEndpoint - The API endpoint to monitor ('getMapChunk' or 'getMapChunk2')
 */
export const useChunkCacheSubscription = <TChunk extends MapChunk | MapChunk2>({
    loadedChunks,
    onChunkUpdate,
    mapId,
    apiEndpoint,
}: {
    loadedChunks: ChunkIdentifier[];
    onChunkUpdate: (chunk: TChunk, identifier: ChunkIdentifier) => void;
    mapId: string | undefined;
    apiEndpoint: "getMapChunk" | "getMapChunk2";
}) => {
    const previousCacheRef = useRef<Map<string, string>>(new Map());
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!mapId || loadedChunks.length === 0) {
            return;
        }

        // Get the appropriate API endpoint
        const endpoint =
            apiEndpoint === "getMapChunk"
                ? mapApi.endpoints.getMapChunk
                : mapApi2.endpoints.getMapChunk2;

        // Poll the cache for updates
        intervalRef.current = setInterval(() => {
            loadedChunks.forEach((identifier) => {
                const state = store.getState();
                const cachedResult = endpoint.select(identifier)(state as any);

                if (cachedResult?.data) {
                    const currentData = cachedResult.data as TChunk;
                    const cacheKey = `${identifier.x}-${identifier.y}-${identifier.map_id}`;

                    // Serialize current data for comparison
                    const currentSerialized = JSON.stringify(currentData);
                    const previousSerialized =
                        previousCacheRef.current.get(cacheKey);

                    if (currentSerialized !== previousSerialized) {
                        // Data has changed, update the previous cache and notify
                        previousCacheRef.current.set(
                            cacheKey,
                            currentSerialized
                        );
                        onChunkUpdate(currentData, identifier);
                    } else if (!previousSerialized) {
                        // First time seeing this chunk, store it
                        previousCacheRef.current.set(
                            cacheKey,
                            currentSerialized
                        );
                    }
                }
            });
        }, CACHE_CHECK_INTERVAL_MS);

        // Cleanup: clear interval when chunks change or component unmounts
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [loadedChunks, onChunkUpdate, mapId, apiEndpoint]);
};
