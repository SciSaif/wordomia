import { apiSlice } from "../apiSlice";

export const otherApi = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        getSignedUrls: build.mutation<
            {
                message: string;
                data: Array<{
                    putUrl: string;
                    getUrl: string;
                    objectKey: string;
                }>;
            },
            {
                file_count: number;
                filenames?: string[];
            }
        >({
            query: (data) => ({
                url: "other/signed-url",
                method: "POST",
                body: data,
            }),
        }),
    }),
});

export const { useGetSignedUrlsMutation } = otherApi;
