import { constructUrlWithQueryParams } from "../../../utils/otherFunctions";
import { apiSlice } from "../apiSlice";
import { Cell } from "@/types";

export type PathPoint = {
    x: number;
    y: number;
};

export type NearbyWord2 = {
    word: string;
    path: PathPoint[];
    foundBy?: {
        _id: string;
        email: string;
        username: string;
        avatar: string;
    };
    foundAt?: string | Date;
};

export type Chunk2 = {
    _id: string;
    id: string;
    x: number;
    y: number;
    cells: Cell[];
    nearby_words: NearbyWord2[];
    isBorder?: boolean;
};

export type MapChunk2 = {
    chunk_row_size: number;
    map_size: number;
    chunk: {
        _id: string;
        x: number;
        y: number;
        content: string;
    };
    nearby_words: NearbyWord2[];
};

export type ChunkWithWords2 = {
    x: number | null;
    y: number | null;
    isMapComplete: boolean;
};

export const mapApi2 = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        getMapChunk2: build.query<
            MapChunk2,
            { x: number; y: number; map_id: string }
        >({
            query: (data) => ({
                url: constructUrlWithQueryParams("map2/chunks", data),
                method: "GET",
            }),
            providesTags: (result, error, arg) =>
                result
                    ? [
                          { type: "MapChunk2", id: result.chunk._id },
                          {
                              type: "MapChunk2",
                              id: `${arg.x}-${arg.y}-${arg.map_id}`,
                          },
                      ]
                    : [],
            transformResponse: (response: MapChunk2) => {
                // Decrypt coordinates
                const prime_secret = parseInt(
                    import.meta.env.VITE_REACT_PRIME_SECRET || "1"
                );
                response.nearby_words.forEach((word) => {
                    word.path = word.path.map((point) => ({
                        x: point.x / prime_secret,
                        y: point.y / prime_secret,
                    }));
                });
                return response;
            },
        }),
        markWordFound2: build.mutation<
            { message: string },
            { chunk_id: string; word: string }
        >({
            query: (data) => ({
                url: "map2/word-found",
                method: "POST",
                body: data,
            }),
            // Only invalidate the specific chunk where the word was found
            invalidatesTags: (result, error, arg) => [
                { type: "MapChunk2", id: arg.chunk_id },
                "MapLeaderboard", // Invalidate leaderboard when a word is found
                "UserMapStats", // Invalidate user stats
                "MapProgress", // Invalidate map progress
            ],
        }),
        getChunkWithUnfoundWords2: build.query<
            ChunkWithWords2,
            { map_id: string }
        >({
            query: (data) => ({
                url: constructUrlWithQueryParams("map2/chunk-with-words", data),
                method: "GET",
            }),
        }),
    }),

    overrideExisting: false,
});

export const {
    useGetMapChunk2Query,
    useLazyGetMapChunk2Query,
    useMarkWordFound2Mutation,
    useLazyGetChunkWithUnfoundWords2Query,
} = mapApi2;
