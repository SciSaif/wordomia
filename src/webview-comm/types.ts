// Type definitions for webview communication
// These should match the types in wordomia-rn/webview-comm/types.ts

export const MessageTypes = {
    TEST: "test",
    AUTH: "auth",
    CUSTOM: "custom",
} as const;

export type MessageType = (typeof MessageTypes)[keyof typeof MessageTypes];

export interface Message {
    type: MessageType;
    payload: {
        action: string;
        data: any;
    };
}

// Type guard to check if running in React Native WebView
export const isReactNativeWebView = (): boolean => {
    return (
        typeof window !== "undefined" &&
        typeof (window as any).ReactNativeWebView !== "undefined"
    );
};
