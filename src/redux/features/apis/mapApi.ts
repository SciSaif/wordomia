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

                console.log("response", response);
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
            invalidatesTags: (result, error, arg) => [
                { type: "MapChunk", id: arg.chunk_id },
                "MapChunk", // Invalidate all MapChunk entries
            ],
        }),
    }),

    overrideExisting: false,
});

export const {
    useGetMapChunkQuery,
    useLazyGetMapChunkQuery,
    useMarkWordFoundMutation,
} = mapApi;
