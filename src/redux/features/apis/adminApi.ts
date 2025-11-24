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
    is_draft: boolean;
    is_main: boolean;
    game_type?: "curved";
    publishedAt?: string;
    endedAt?: string;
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

export type UpdateMapRequest = {
    map_id: string;
    map_name?: string;
    map_description?: string;
    category?: string;
    no_help?: boolean;
    is_draft?: boolean;
    is_main?: boolean;
};

export type PublishedMap = {
    map_id: string;
    map_name?: string;
    map_description?: string;
    category?: string;
    size: number;
    is_main: boolean;
    game_type?: "curved" | string;
    publishedAt?: string;
    endedAt?: string;
    stats: {
        totalWords: number;
        foundWords: number;
    };
};

export type PreviewMapRequest = {
    size: number;
    map_name?: string;
    map_description?: string;
    category?: string;
    no_help?: boolean;
    words_to_place?: number;
    max_turns?: number;
    direction_percentages?: {
        across?: number;
        down?: number;
        diag1?: number;
        diag2?: number;
        diag3?: number;
        diag4?: number;
    };
};

export type FinalizePreviewMapRequest = {
    new_map_id: string;
    map_name?: string;
    map_description?: string;
    category?: string;
    no_help?: boolean;
};

export type AdminUser = {
    _id: string;
    email: string;
    username: string;
    avatar: string;
    verified: boolean;
    signup_mode: "local" | "google";
    role: "user" | "admin";
    name?: string;
    totalWordsFound: number;
    createdAt: string;
    updatedAt: string;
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
        getAllMaps2: build.query<{ maps: AdminMap[] }, void>({
            query: () => ({
                url: "admin/maps2",
                method: "GET",
            }),
            providesTags: ["AdminMaps"],
        }),
        getPublishedMaps: build.query<{ maps: PublishedMap[] }, void>({
            query: () => ({
                url: "map/published",
                method: "GET",
            }),
        }),
        createMap: build.mutation<{ message: string }, CreateMapRequest>({
            query: (data) => ({
                url: "admin/maps",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["AdminMaps"],
        }),
        updateMap: build.mutation<{ message: string }, UpdateMapRequest>({
            query: (data) => ({
                url: "admin/maps",
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["AdminMaps"],
        }),
        updateMap2: build.mutation<{ message: string }, UpdateMapRequest>({
            query: (data) => ({
                url: "admin/maps2",
                method: "PUT",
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
        deleteMap2: build.mutation<{ message: string }, { map_id: string }>({
            query: (data) => ({
                url: "admin/maps2",
                method: "DELETE",
                body: data,
            }),
            invalidatesTags: ["AdminMaps"],
        }),
        generatePreviewMap: build.mutation<
            { message: string; map_id: string },
            PreviewMapRequest
        >({
            query: (data) => ({
                url: "admin/maps/preview",
                method: "POST",
                body: data,
            }),
        }),
        finalizePreviewMap: build.mutation<
            { message: string; map_id: string },
            FinalizePreviewMapRequest
        >({
            query: (data) => ({
                url: "admin/maps/preview/finalize",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["AdminMaps"],
        }),
        deletePreviewMap: build.mutation<{ message: string }, void>({
            query: () => ({
                url: "admin/maps/preview",
                method: "DELETE",
            }),
        }),
        generatePreviewMap2: build.mutation<
            { message: string; map_id: string },
            Omit<PreviewMapRequest, "direction_percentages">
        >({
            query: (data) => ({
                url: "admin/maps2/preview",
                method: "POST",
                body: data,
            }),
        }),
        finalizePreviewMap2: build.mutation<
            { message: string; map_id: string },
            FinalizePreviewMapRequest
        >({
            query: (data) => ({
                url: "admin/maps2/preview/finalize",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["AdminMaps"],
        }),
        deletePreviewMap2: build.mutation<{ message: string }, void>({
            query: () => ({
                url: "admin/maps2/preview",
                method: "DELETE",
            }),
        }),
        getAllUsers: build.query<{ users: AdminUser[] }, void>({
            query: () => ({
                url: "admin/users",
                method: "GET",
            }),
            providesTags: ["AdminUsers"],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetAllMapsQuery,
    useGetAllMaps2Query,
    useGetPublishedMapsQuery,
    useCreateMapMutation,
    useUpdateMapMutation,
    useUpdateMap2Mutation,
    useDeleteMapMutation,
    useDeleteMap2Mutation,
    useGeneratePreviewMapMutation,
    useFinalizePreviewMapMutation,
    useDeletePreviewMapMutation,
    useGeneratePreviewMap2Mutation,
    useFinalizePreviewMap2Mutation,
    useDeletePreviewMap2Mutation,
    useGetAllUsersQuery,
} = adminApi;
