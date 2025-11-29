// Main webview communication utilities
// Handles sending messages to React Native and receiving messages from React Native

import { Message, MessageTypes, isReactNativeWebView } from "./types";
import { testComm, TestMessageCallback } from "./testComm";
import { authComm, AuthMessageCallback } from "./authComm";

// Send message to React Native
export const sendMessageToRN = (message: Message): void => {
    if (!isReactNativeWebView()) {
        console.warn(
            "⚠️ Not running in React Native WebView - message not sent"
        );
        return;
    }

    try {
        const messageString = JSON.stringify(message);
        (window as any).ReactNativeWebView.postMessage(messageString);
        console.log("📤 [WebView → RN] Message sent:", message);
    } catch (error) {
        console.error("❌ Error sending message to React Native:", error);
    }
};

// Setup listener for messages from React Native
export const setupRNMessageListener = (
    onTestMessage?: TestMessageCallback,
    onAuthMessage?: AuthMessageCallback
): (() => void) => {
    if (!isReactNativeWebView()) {
        console.warn(
            "⚠️ Not running in React Native WebView - listener not set up"
        );
        return () => {}; // Return no-op cleanup function
    }

    const handleRNMessage = (event: Event) => {
        try {
            const customEvent = event as CustomEvent<string>;
            const message: Message = JSON.parse(customEvent.detail);
            console.log("📥 [RN → WebView] Message received:", message);

            // Route message to appropriate handler
            switch (message.type) {
                case MessageTypes.TEST:
                    testComm(message.payload, onTestMessage);
                    break;

                case MessageTypes.AUTH:
                    authComm(message.payload, onAuthMessage);
                    break;

                default:
                    console.warn("❓ Unknown message type:", message.type);
            }
        } catch (error) {
            console.error("❌ Error parsing message from React Native:", error);
            const customEvent = event as CustomEvent<string>;
            console.log("   Raw message:", customEvent.detail);
        }
    };

    // Listen for custom event dispatched by React Native
    window.addEventListener("react-native-message", handleRNMessage);

    // Return cleanup function
    return () => {
        window.removeEventListener(
            "react-native-message",
            handleRNMessage as EventListener
        );
    };
};

// Export types for use in other files
export type { Message, MessageType } from "./types";
export { MessageTypes, isReactNativeWebView } from "./types";
export type { TestMessageCallback } from "./testComm";
export type { AuthMessageCallback } from "./authComm";
