import React, { useState } from "react";
import { Button } from "../ui/button";
import { LogOut, HelpCircle, User } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { SheetDescription, SheetTitle } from "../ui/sheet";
import AuthButton from "../AuthButton";
import InstructionsDialog from "../InstructionsDialog";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/slices/userSlice";
import { cn } from "@/lib/utils";

interface SidebarProfileProps {
    onEditClick?: () => void;
}

const SidebarProfile = ({ onEditClick }: SidebarProfileProps) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const [showInstructions, setShowInstructions] = useState(false);

    const handleLogout = (e: React.MouseEvent) => {
        e.stopPropagation();
        dispatch(logout());
        localStorage.removeItem("user");
    };

    return (
        <>
            {/* Hidden accessibility elements */}
            <SheetTitle hidden>Settings</SheetTitle>
            <SheetDescription hidden>
                This is the settings page
            </SheetDescription>

            {/* Bottom Fixed Section */}
            <div className="flex-shrink-0 p-4 space-y-3 border-t border-white/10 bg-slate-950/50">
                {/* Instructions Link */}
                <button
                    onClick={() => setShowInstructions(true)}
                    className="flex gap-2 justify-center items-center py-2 w-full text-xs font-medium transition-colors text-slate-500 hover:text-slate-300"
                >
                    <HelpCircle size={14} />
                    <span>How to Play</span>
                </button>

                {user ? (
                    // Logged In State
                    <div
                        className="flex overflow-hidden relative gap-3 items-center p-3 rounded-2xl border transition-all cursor-pointer group bg-white/5 border-white/5 hover:bg-white/10"
                        onClick={onEditClick}
                    >
                        {/* Hover Gradient Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r transition-all duration-500 from-violet-600/0 via-violet-600/0 to-violet-600/0 group-hover:from-violet-600/5 group-hover:via-violet-600/10 group-hover:to-transparent" />

                        <Avatar className="w-10 h-10 ring-2 transition-all ring-white/10 group-hover:ring-violet-500/50">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback className="font-bold bg-slate-800 text-slate-200">
                                {user.username[0]?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>

                        <div className="relative z-10 flex-1 min-w-0">
                            <p className="text-sm font-bold truncate transition-colors text-slate-200 group-hover:text-white">
                                {user.username}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate font-medium tracking-wide">
                                EDIT PROFILE
                            </p>
                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative z-10 w-8 h-8 rounded-full transition-all text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                            onClick={handleLogout}
                            title="Logout"
                        >
                            <LogOut size={16} />
                        </Button>
                    </div>
                ) : (
                    // Logged Out State
                    <div className="p-4 space-y-3 text-center rounded-2xl border bg-slate-900/80 border-white/10">
                        <div className="flex justify-center mb-2">
                            <div className="p-3 rounded-full bg-white/5">
                                <User size={20} className="text-slate-400" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-bold text-white">
                                Save your progress
                            </p>
                            <p className="text-xs text-slate-400">
                                Sign in to track found words and join the
                                leaderboard.
                            </p>
                        </div>
                        <div className="pt-1">
                            <AuthButton />
                            {/* Assuming AuthButton is styled to fit, if not, you might need to wrap it */}
                        </div>
                    </div>
                )}
            </div>

            <InstructionsDialog
                isOpen={showInstructions}
                onClose={() => setShowInstructions(false)}
            />
        </>
    );
};

export default SidebarProfile;
