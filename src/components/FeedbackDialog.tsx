import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    MessageSquare,
    Loader2,
    Send,
    Sparkles,
    Bug,
    Lightbulb,
} from "lucide-react";
import { useSubmitFeedbackMutation } from "@/redux/features/apis/feedbackApi";
import { useAppSelector } from "@/redux/hooks";
import { cn } from "@/lib/utils";

interface FeedbackDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const FeedbackDialog: React.FC<FeedbackDialogProps> = ({ isOpen, onClose }) => {
    const [feedback, setFeedback] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [submitFeedback, { isLoading }] = useSubmitFeedbackMutation();
    const { user } = useAppSelector((state) => state.user);

    const handleSubmit = async () => {
        if (!feedback.trim()) return;

        try {
            await submitFeedback({
                message: feedback.trim(),
                email: user?.email,
                user_id: user?._id,
            }).unwrap();

            setSubmitted(true);
            setFeedback("");

            // Mark that we've prompted for feedback
            localStorage.setItem("wordomia_feedback_prompted", "true");

            // Close after showing success briefly
            setTimeout(() => {
                setSubmitted(false);
                onClose();
            }, 2000);
        } catch (error) {
            console.error("Failed to submit feedback:", error);
        }
    };

    const handleClose = () => {
        setFeedback("");
        setSubmitted(false);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent
                className={cn(
                    "sm:max-w-[480px] overflow-hidden border-0",
                    "bg-gradient-to-br from-slate-900/95 via-slate-800/95 to-slate-900/95",
                    "backdrop-blur-xl shadow-[0_0_60px_-15px_rgba(168,85,247,0.4)]",
                    "ring-1 ring-white/10"
                )}
            >
                {/* Decorative gradient orbs */}
                <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-fuchsia-500/20 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

                <DialogHeader className="relative">
                    <DialogTitle className="flex gap-3 items-center text-xl">
                        <div className="flex justify-center items-center w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500/20 to-purple-500/20 ring-1 ring-fuchsia-500/30">
                            <MessageSquare className="w-5 h-5 text-fuchsia-400" />
                        </div>
                        <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300">
                            Share Your Feedback
                        </span>
                    </DialogTitle>
                    <DialogDescription className="pl-[52px] text-slate-400">
                        We'd love to hear from you!
                    </DialogDescription>
                </DialogHeader>

                {submitted ? (
                    <div className="relative py-10 text-center">
                        {/* Confetti-like decorations */}
                        <div className="absolute inset-0 overflow-hidden pointer-events-none">
                            <Sparkles className="absolute top-4 left-8 w-5 h-5 text-yellow-400 animate-pulse" />
                            <Sparkles className="absolute top-8 right-12 w-4 h-4 text-fuchsia-400 animate-pulse delay-100" />
                            <Sparkles className="absolute bottom-8 left-16 w-4 h-4 text-cyan-400 animate-pulse delay-200" />
                            <Sparkles className="absolute bottom-4 right-8 w-5 h-5 text-green-400 animate-pulse delay-75" />
                        </div>

                        <div className="relative">
                            <div className="mb-4 text-6xl animate-bounce">
                                🎉
                            </div>
                            <p className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
                                Thank you!
                            </p>
                            <p className="mt-1 text-sm text-slate-400">
                                Your feedback helps us improve
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="relative space-y-4">
                        {/* Quick hints */}
                        <div className="flex gap-3 justify-center text-xs text-slate-500">
                            <span className="flex gap-1 items-center px-2 py-1 rounded-full bg-white/5">
                                <Bug size={12} className="text-red-400" />
                                Report bugs
                            </span>
                            <span className="flex gap-1 items-center px-2 py-1 rounded-full bg-white/5">
                                <Lightbulb
                                    size={12}
                                    className="text-yellow-400"
                                />
                                Suggest features
                            </span>
                        </div>

                        <div className="relative">
                            <Textarea
                                placeholder="What's on your mind? Share bugs, ideas, or just say hi..."
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                className={cn(
                                    "min-h-[140px] resize-none",
                                    "bg-white/5 border-white/10 placeholder:text-slate-500",
                                    "focus:border-fuchsia-500/50 focus:ring-fuchsia-500/20",
                                    "transition-all duration-300"
                                )}
                                maxLength={2000}
                            />
                            <div className="flex justify-between items-center mt-2">
                                <p className="text-xs text-slate-500">
                                    {feedback.length > 0 && (
                                        <span
                                            className={cn(
                                                "transition-colors",
                                                feedback.length > 1800
                                                    ? "text-amber-400"
                                                    : "text-slate-500"
                                            )}
                                        >
                                            {feedback.length}/2000
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-end pt-2">
                            <Button
                                variant="ghost"
                                onClick={handleClose}
                                disabled={isLoading}
                                className="text-slate-400 hover:text-white hover:bg-white/5"
                            >
                                Maybe later
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={!feedback.trim() || isLoading}
                                className={cn(
                                    "relative overflow-hidden",
                                    "bg-gradient-to-r from-fuchsia-600 to-purple-600",
                                    "hover:from-fuchsia-500 hover:to-purple-500",
                                    "shadow-lg shadow-fuchsia-500/25",
                                    "transition-all duration-300",
                                    "disabled:opacity-50 disabled:cursor-not-allowed"
                                )}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send className="mr-2 w-4 h-4" />
                                        Send Feedback
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default FeedbackDialog;
