import { RootState } from "../store";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Define a service using a base URL and expected endpoints
export const apiSlice = createApi({
    reducerPath: "apiSlice",
    baseQuery: fetchBaseQuery({
        baseUrl: `${import.meta.env.VITE_REACT_APP_API_URL}/`,
    }),

    keepUnusedDataFor: 9999999, //keep cache data forever

    tagTypes: ["CHUNK"],
    endpoints: () => ({}),
});
