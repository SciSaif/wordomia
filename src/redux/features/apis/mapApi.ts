import { Direction } from "@/types";
import { constructUrlWithQueryParams } from "../../../utils/otherFunctions";
import { apiSlice } from "../apiSlice";

export type NearbyWord = {
    word: string;
    startX: number;
    startY: number;
    direction: Direction;
    foundBy?: {
        _id: string;
        email: string;
        username: string;
        avatar: string;
    };
    foundAt?: string | Date;
};

export type MapChunk = {
    chunk_row_size: number;
    map_size: number;
    chunk: {
        _id: string;
        x: number;
        y: number;
        content: string;
    };
    nearby_words: NearbyWord[];
};

export type LeaderboardEntry = {
    _id: string;
    username: string;
    avatar: string;
    email: string;
    wordsFound: number;
};

export type UserMapStats = {
    position: number | null;
    wordsFound: number;
    totalPlayers: number;
};

export type MapProgress = {
    totalWords: number;
    foundWords: number;
    progress: number;
};

export type MapDetails = {
    map_id: string;
    map_name?: string;
    map_description?: string;
    game_type: "classic" | "curved";
    publishedAt?: string | Date;
};

export type ChunkWithWords = {
    x: number | null;
    y: number | null;
    isMapComplete: boolean;
};

export type HallOfFameWinner = {
    _id: string;
    username: string;
    avatar: string;
    wordsFound: number;
};

export type HallOfFameMap = {
    map_id: string;
    map_name?: string;
    map_description?: string;
    category?: string;
    size: number;
    game_type?: "curved";
    endedAt?: string | Date;
    publishedAt?: string | Date;
    winners: HallOfFameWinner[];
};

export const mapApi = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        getMapChunk: build.query<
            MapChunk,
            { x: number; y: number; map_id: string }
        >({
            query: (data) => ({
                url: constructUrlWithQueryParams("map/chunks", data),
                method: "GET",
            }),
            providesTags: (result, error, arg) =>
                result
                    ? [
                          { type: "MapChunk", id: result.chunk._id },
                          {
                              type: "MapChunk",
                              id: `${arg.x}-${arg.y}-${arg.map_id}`,
                          },
                      ]
                    : [],
            transformResponse: (response: MapChunk) => {
                response.nearby_words.map((word) => {
                    word.startX /= parseInt(
                        import.meta.env.VITE_REACT_PRIME_SECRET || "1"
                    );
                    word.startY /= parseInt(
                        import.meta.env.VITE_REACT_PRIME_SECRET || "1"
                    );
                    return word;
                });

                return response;
            },
        }),
        markWordFound: build.mutation<
            { message: string },
            { chunk_id: string; word: string }
        >({
            query: (data) => ({
                url: "map/word-found",
                method: "POST",
                body: data,
            }),
            // Only invalidate the specific chunk where the word was found
            invalidatesTags: (result, error, arg) => [
                { type: "MapChunk", id: arg.chunk_id },
                "MapLeaderboard", // Invalidate leaderboard when a word is found
                "UserMapStats", // Invalidate user stats
                "MapProgress", // Invalidate map progress
            ],
        }),
        getMapLeaderboard: build.query<
            { leaderboard: LeaderboardEntry[] },
            { map_id: string; limit?: number }
        >({
            query: (data) => ({
                url: constructUrlWithQueryParams("map/leaderboard", data),
                method: "GET",
            }),
            providesTags: ["MapLeaderboard"],
        }),
        getUserMapStats: build.query<UserMapStats, { map_id: string }>({
            query: (data) => ({
                url: constructUrlWithQueryParams("map/user-stats", data),
                method: "GET",
            }),
            providesTags: ["UserMapStats"],
        }),
        getMapProgress: build.query<MapProgress, { map_id: string }>({
            query: (data) => ({
                url: constructUrlWithQueryParams("map/progress", data),
                method: "GET",
            }),
            providesTags: ["MapProgress"],
        }),
        getMapDetails: build.query<MapDetails, { map_id: string }>({
            query: (data) => ({
                url: constructUrlWithQueryParams("map/details", data),
                method: "GET",
            }),
            providesTags: ["MapDetails"],
        }),
        getChunkWithUnfoundWords: build.query<
            ChunkWithWords,
            { map_id: string }
        >({
            query: (data) => ({
                url: constructUrlWithQueryParams("map/chunk-with-words", data),
                method: "GET",
            }),
        }),
        getHallOfFame: build.query<{ maps: HallOfFameMap[] }, void>({
            query: () => ({
                url: "map/hall-of-fame",
                method: "GET",
            }),
            providesTags: ["HallOfFame"],
        }),
    }),

    overrideExisting: false,
});

export const {
    useGetMapChunkQuery,
    useLazyGetMapChunkQuery,
    useMarkWordFoundMutation,
    useGetMapLeaderboardQuery,
    useGetUserMapStatsQuery,
    useGetMapProgressQuery,
    useGetMapDetailsQuery,
    useLazyGetChunkWithUnfoundWordsQuery,
    useGetHallOfFameQuery,
} = mapApi;
