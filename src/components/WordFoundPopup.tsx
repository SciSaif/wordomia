import React from "react";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogIn, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface WordFoundPopupProps {
    isOpen: boolean;
    onClose: () => void;
    foundWord: string;
    onLoginClick: () => void;
}

const WordFoundPopup: React.FC<WordFoundPopupProps> = ({
    isOpen,
    onClose,
    foundWord,
    onLoginClick,
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="p-0 border-0 bg-transparent dark:bg-transparent shadow-none sm:max-w-[380px]"
                hideClose={true}
            >
                {/* Main Card */}
                <div className="relative overflow-hidden flex flex-col items-center p-6 rounded-3xl border border-emerald-500/20 bg-slate-950/90 backdrop-blur-xl shadow-[0_0_50px_-10px_rgba(16,185,129,0.2)]">
                    {/* Background Glow Effect */}
                    <div className="absolute top-0 w-full h-32 bg-gradient-to-b to-transparent pointer-events-none from-emerald-500/10" />

                    {/* Celebration Icon */}
                    <div className="mb-4 p-3 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-in zoom-in duration-300">
                        <Sparkles className="w-8 h-8 text-emerald-400" />
                    </div>

                    {/* Hidden Title for Accessibility */}
                    <DialogTitle className="sr-only">Word Found</DialogTitle>

                    {/* The Word */}
                    <div className="mb-6 text-center">
                        <span className="block mb-1 text-sm font-medium tracking-widest uppercase text-slate-400">
                            Discovery
                        </span>
                        <h2 className="text-3xl font-black tracking-tight text-transparent uppercase bg-clip-text bg-gradient-to-br from-white via-emerald-100 to-emerald-400 drop-shadow-sm sm:text-4xl">
                            {foundWord}
                        </h2>
                    </div>

                    {/* Warning / Call to Action */}
                    <div className="p-3 mb-6 w-full text-center rounded-xl border bg-slate-900/50 border-slate-800">
                        <p className="text-xs font-semibold text-amber-400 mb-0.5">
                            ⚠ Guest Mode
                        </p>
                        <p className="text-xs text-slate-400">
                            Sign in to save this word to your collection.
                        </p>
                    </div>

                    {/* Actions */}
                    <DialogFooter className="flex-col gap-2 w-full sm:flex-col sm:space-x-0">
                        <Button
                            onClick={() => {
                                onClose(); // Close this popup
                                onLoginClick(); // Open auth flow
                            }}
                            className={cn(
                                "w-full h-11 relative overflow-hidden font-bold tracking-wide transition-all",
                                "bg-emerald-500 hover:bg-emerald-400 text-slate-950",
                                "shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)]"
                            )}
                        >
                            <LogIn className="mr-2 w-4 h-4" />
                            Save Progress
                        </Button>

                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="w-full h-9 text-slate-500 hover:text-slate-300 hover:bg-white/5"
                        >
                            Skip & Continue
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default WordFoundPopup;
