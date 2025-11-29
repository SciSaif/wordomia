// Authentication communication handler
// This file handles all authentication-related messages from React Native

import { Message } from "./types";

export interface AuthPayload {
    action: string;
    data: any;
}

// Callback type for handling auth messages
export type AuthMessageCallback = (data: any) => void;

// Main authentication communication handler
export const authComm = (
    payload: AuthPayload,
    onMessageReceived?: AuthMessageCallback
): void => {
    console.log("🔐 Auth communication received:", payload);

    switch (payload.action) {
        case "google_login_loading":
            handleGoogleLoginLoading(payload.data, onMessageReceived);
            break;

        case "google_login_success":
            handleGoogleLoginSuccess(payload.data, onMessageReceived);
            break;

        case "google_login_failed":
            handleGoogleLoginFailed(payload.data, onMessageReceived);
            break;

        default:
            console.warn("❓ Unknown auth action:", payload.action);
    }
};

// Handle Google login loading state
const handleGoogleLoginLoading = (
    data: any,
    onMessageReceived?: AuthMessageCallback
): void => {
    console.log("⏳ Google login loading:", data);

    if (onMessageReceived) {
        onMessageReceived({
            type: "loading",
            ...data,
        });
    }
};

// Handle Google login success
const handleGoogleLoginSuccess = (
    data: any,
    onMessageReceived?: AuthMessageCallback
): void => {
    console.log("✅ Google login success:", data);

    if (onMessageReceived) {
        onMessageReceived({
            type: "success",
            ...data,
        });
    }
};

// Handle Google login failure
const handleGoogleLoginFailed = (
    data: any,
    onMessageReceived?: AuthMessageCallback
): void => {
    console.log("❌ Google login failed:", data);

    if (onMessageReceived) {
        onMessageReceived({
            type: "error",
            ...data,
        });
    }
};
