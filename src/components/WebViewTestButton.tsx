import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
    sendMessageToRN,
    setupRNMessageListener,
    isReactNativeWebView,
} from "@/webview-comm";

export function WebViewTestButton() {
    const { toast } = useToast();

    // Setup listener for messages from React Native
    useEffect(() => {
        const cleanup = setupRNMessageListener((data) => {
            // Show toast when message received from React Native
            toast({
                title: "Message Received!",
                description:
                    data.message ||
                    "Test message from React Native received successfully",
                variant: "default",
            });
        });

        return cleanup;
    }, [toast]);

    // Only show button if running in React Native WebView
    if (!isReactNativeWebView()) {
        return null;
    }

    const handleSendTestMessage = () => {
        sendMessageToRN({
            type: "test",
            payload: {
                action: "test_message_from_webview",
                data: {
                    message: "Hello from WebView!",
                    timestamp: new Date().toISOString(),
                },
            },
        });

        toast({
            title: "Message Sent!",
            description: "Test message sent to React Native",
            variant: "default",
        });
    };

    return (
        <div className="fixed right-4 bottom-4 z-50">
            <Button
                onClick={handleSendTestMessage}
                className="text-white bg-blue-600 shadow-lg hover:bg-blue-700"
            >
                Test WebView → RN
            </Button>
        </div>
    );
}
