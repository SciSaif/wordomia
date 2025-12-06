import React, { useState } from "react";
import { Button } from "../ui/button";
import {
    LogOut,
    BookOpen,
    UserCircle,
    LogIn,
    Sparkles,
    MessageSquare,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import AuthButton from "../AuthButton";
import InstructionsDialog from "../InstructionsDialog";
import FeedbackDialog from "../FeedbackDialog";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/slices/userSlice";
import { cn } from "@/lib/utils";

interface SidebarProfileProps {
    onEditClick?: () => void;
    gameType?: "classic" | "curved";
}

const SidebarProfile = ({
    onEditClick,
    gameType = "classic",
}: SidebarProfileProps) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const [showInstructions, setShowInstructions] = useState(false);
    const [showFeedback, setShowFeedback] = useState(false);

    const handleLogout = () => {
        dispatch(logout());
        localStorage.removeItem("wordomia_user");
    };

    // Theme definitions
    const themeColor = gameType === "curved" ? "cyan" : "fuchsia";

    const activeBorder =
        gameType === "curved" ? "border-cyan-500/30" : "border-fuchsia-500/30";
    const activeBg =
        gameType === "curved" ? "bg-cyan-500/10" : "bg-fuchsia-500/10";

    // Specific styles for the Login Button
    const loginButtonStyles = cn(
        "w-full relative overflow-hidden transition-all duration-300",
        "border backdrop-blur-sm",
        gameType === "curved"
            ? "bg-cyan-950/30 hover:bg-cyan-900/40 border-cyan-500/30 hover:border-cyan-400/50 text-cyan-100"
            : "bg-fuchsia-950/30 hover:bg-fuchsia-900/40 border-fuchsia-500/30 hover:border-fuchsia-400/50 text-fuchsia-100"
    );

    return (
        <div className="p-5 border-t backdrop-blur-md bg-slate-950/50 border-white/5">
            {/* Helper Links */}
            <div className="flex gap-2 mb-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowInstructions(true)}
                    className="flex-1 h-8 text-xs bg-transparent border-white/10 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                    <BookOpen size={14} className="mr-1.5" />
                    How to Play
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFeedback(true)}
                    className="flex-1 h-8 text-xs bg-transparent border-white/10 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                    <MessageSquare size={14} className="mr-1.5" />
                    Feedback
                </Button>
            </div>

            {user ? (
                // LOGGED IN STATE
                <div
                    className={cn(
                        "flex gap-3 items-center p-2 rounded-xl border transition-all group",
                        activeBorder,
                        activeBg
                    )}
                >
                    <Avatar
                        className="w-10 h-10 ring-2 ring-transparent transition-all cursor-pointer group-hover:ring-white/20"
                        onClick={onEditClick}
                    >
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="font-bold bg-slate-800 text-slate-200">
                            {user.username?.slice(0, 1)?.toUpperCase()}
                        </AvatarFallback>
                    </Avatar>

                    <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={onEditClick}
                    >
                        <p className="text-sm font-bold leading-tight text-white truncate">
                            {user.username}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                            {user.email}
                        </p>
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 rounded-full text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                        onClick={handleLogout}
                    >
                        <LogOut size={16} />
                    </Button>
                </div>
            ) : (
                // LOGGED OUT STATE
                <div className="space-y-4">
                    <div className="flex gap-3 items-center px-2 text-slate-400">
                        <div
                            className={cn(
                                "p-2 rounded-full bg-white/5",
                                gameType === "curved"
                                    ? "text-cyan-400"
                                    : "text-fuchsia-400"
                            )}
                        >
                            <UserCircle size={20} />
                        </div>
                        <div className="text-xs leading-tight">
                            <p className="font-medium text-slate-200">
                                Guest Player
                            </p>
                            <p className="text-slate-500">Progress not saved</p>
                        </div>
                    </div>

                    {/* Styled Auth Button Trigger */}
                    <AuthButton
                        trigger={
                            <Button className={loginButtonStyles} size="lg">
                                <div
                                    className={cn(
                                        "absolute inset-0 opacity-20",
                                        gameType === "curved"
                                            ? "bg-gradient-to-r from-cyan-500/0 via-cyan-500 to-cyan-500/0"
                                            : "bg-gradient-to-r from-fuchsia-500/0 via-fuchsia-500 to-fuchsia-500/0"
                                    )}
                                />
                                <span className="flex relative z-10 items-center font-semibold tracking-wide">
                                    <LogIn size={16} className="mr-2" />
                                    Sign In to Save
                                    <Sparkles
                                        size={14}
                                        className={cn(
                                            "ml-2",
                                            gameType === "curved"
                                                ? "text-cyan-300"
                                                : "text-fuchsia-300"
                                        )}
                                    />
                                </span>
                            </Button>
                        }
                    />
                </div>
            )}

            <InstructionsDialog
                isOpen={showInstructions}
                onClose={() => setShowInstructions(false)}
            />

            <FeedbackDialog
                isOpen={showFeedback}
                onClose={() => setShowFeedback(false)}
            />
        </div>
    );
};

export default SidebarProfile;
