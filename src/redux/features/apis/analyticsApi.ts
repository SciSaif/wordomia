import { apiSlice } from "../apiSlice";

interface AnalyticsStats {
    totalVisits: number;
    totalUniqueGuests: number;
    totalGuestsLoggedIn: number;
}

export const analyticsApi = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        trackVisit: build.mutation<
            { message: string },
            {
                guest_id: string;
                user_id?: string;
            }
        >({
            query: (data) => ({
                url: "analytics/track",
                method: "POST",
                body: data,
            }),
        }),
        getAnalyticsStats: build.query<{ stats: AnalyticsStats }, void>({
            query: () => ({
                url: "analytics/stats",
                method: "GET",
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useTrackVisitMutation, useGetAnalyticsStatsQuery } =
    analyticsApi;
