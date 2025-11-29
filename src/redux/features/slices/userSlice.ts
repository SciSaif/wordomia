import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

// get user from local storage
let user = JSON.parse(localStorage.getItem("wordomia_user") || "{}");
if (Object.keys(user).length === 0) {
    user = null;
}

export type User = {
    _id: string;
    email: string;
    username: string;
    avatar: string;
    verified: boolean;
    signup_mode: "local" | "google";
    role: "user" | "admin";
    token: string;
};

interface initialStateProps {
    user: User | null;
}

const initialState: initialStateProps = {
    user: user,
};

export const authSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        setUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
        },

        logout: (state) => {
            state.user = null;
        },

        resetState: () => {
            return { user: null };
        },
    },
});

export const { setUser, resetState, logout } = authSlice.actions;
export default authSlice.reducer;
