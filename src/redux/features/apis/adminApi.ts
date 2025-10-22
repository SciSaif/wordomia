import { apiSlice } from "../apiSlice";

export type MapStats = {
    totalChunks: number;
    totalWords: number;
    foundWords: number;
};

export type AdminMap = {
    _id: string;
    map_id: string;
    map_name?: string;
    map_description?: string;
    chunk_row_size: number;
    size: number;
    no_help: boolean;
    category?: string;
    createdAt: string;
    updatedAt: string;
    stats: MapStats;
};

export type CreateMapRequest = {
    map_id: string;
    size: number;
    map_name?: string;
    map_description?: string;
    category?: string;
    no_help?: boolean;
    words_to_place?: number;
    direction_percentages?: {
        across?: number;
        down?: number;
        diag1?: number;
        diag2?: number;
        diag3?: number;
        diag4?: number;
    };
};

export const adminApi = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        getAllMaps: build.query<{ maps: AdminMap[] }, void>({
            query: () => ({
                url: "admin/maps",
                method: "GET",
            }),
            providesTags: ["AdminMaps"],
        }),
        createMap: build.mutation<{ message: string }, CreateMapRequest>({
            query: (data) => ({
                url: "admin/maps",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["AdminMaps"],
        }),
        deleteMap: build.mutation<{ message: string }, { map_id: string }>({
            query: (data) => ({
                url: "admin/maps",
                method: "DELETE",
                body: data,
            }),
            invalidatesTags: ["AdminMaps"],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetAllMapsQuery,
    useCreateMapMutation,
    useDeleteMapMutation,
} = adminApi;
