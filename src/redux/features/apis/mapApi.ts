import { constructUrlWithQueryParams } from "../../../utils/otherFunctions";
import { apiSlice } from "../apiSlice";

export type MapChunk = {
    chunk_row_size: number;
    map_size: number;
    chunk: {
        x: number;
        y: number;
        content: string;
    };
};

export const mapApi = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        getMapChunk: build.query<
            MapChunk,
            { x: number; y: number; map_version: string }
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
