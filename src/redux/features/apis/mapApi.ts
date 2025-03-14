import { Direction } from "@/types";
import { constructUrlWithQueryParams } from "../../../utils/otherFunctions";
import { apiSlice } from "../apiSlice";

export type NearbyWord = {
    word: string;
    startX: number;
    startY: number;
    direction: Direction;
};

export type MapChunk = {
    chunk_row_size: number;
    map_size: number;
    chunk: {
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
        }),
    }),

    overrideExisting: false,
});

export const { useGetMapChunkQuery, useLazyGetMapChunkQuery } = mapApi;
