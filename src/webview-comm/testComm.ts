// Test communication handler
// This file handles all test-related messages from React Native

import { Message } from "./types";

export interface TestPayload {
    action: string;
    data: any;
}

// Callback type for handling test messages
export type TestMessageCallback = (data: any) => void;

// Main test communication handler
export const testComm = (
    payload: TestPayload,
    onMessageReceived?: TestMessageCallback
): void => {
    console.log("🧪 Test communication received:", payload);

    switch (payload.action) {
        case "test_message_from_rn":
            handleTestMessageFromRN(payload.data, onMessageReceived);
            break;

        case "test_message_received":
            handleTestMessageReceived(payload.data, onMessageReceived);
            break;

        default:
            console.warn("❓ Unknown test action:", payload.action);
    }
};

// Handle test message from React Native
const handleTestMessageFromRN = (
    data: any,
    onMessageReceived?: TestMessageCallback
): void => {
    console.log("✅ Test message received from React Native:", data);

    if (onMessageReceived) {
        onMessageReceived(data);
    }
};

// Handle acknowledgment message from React Native
const handleTestMessageReceived = (
    data: any,
    onMessageReceived?: TestMessageCallback
): void => {
    console.log("✅ Acknowledgment received from React Native:", data);

    if (onMessageReceived) {
        onMessageReceived(data);
    }
};
