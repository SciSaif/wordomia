import { apiSlice } from "../apiSlice";
import { User } from "../slices/userSlice";

export const userApi = apiSlice.injectEndpoints({
    endpoints: (build) => ({
        signUp: build.mutation<
            { user: User },
            {
                email: string;
                username: string;
                password?: string;
                avatar: string;
                name?: string;
                signup_mode: "local" | "google";
                google_token?: string;
            }
        >({
            query: (data) => ({
                url: "user/signup",
                method: "POST",
                body: data,
            }),
        }),
        login: build.mutation<
            { user: User },
            {
                email: string;
                password: string;
            }
        >({
            query: (data) => ({
                url: "user/login",
                method: "POST",
                body: data,
            }),
        }),
        updateProfile: build.mutation<
            { message: string; user: User },
            {
                username?: string;
                avatar?: string;
            }
        >({
            query: (data) => ({
                url: "user/profile",
                method: "PUT",
                body: data,
            }),
        }),
        deleteAccount: build.mutation<{ message: string }, void>({
            query: () => ({
                url: "user/delete-account",
                method: "DELETE",
            }),
        }),
    }),
    overrideExisting: false,
});

export const {
    useSignUpMutation,
    useLoginMutation,
    useUpdateProfileMutation,
    useDeleteAccountMutation,
} = userApi;
