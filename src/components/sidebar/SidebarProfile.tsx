import React, { useState } from "react";
import { Button } from "../ui/button";
import { LogOut, BookOpen, UserCircle } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import AuthButton from "../AuthButton";
import InstructionsDialog from "../InstructionsDialog";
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

    const handleLogout = () => {
        dispatch(logout());
        localStorage.removeItem("wordomia_user");
    };

    const activeBorder =
        gameType === "curved" ? "border-cyan-500/30" : "border-fuchsia-500/30";
    const activeBg =
        gameType === "curved" ? "bg-cyan-500/10" : "bg-fuchsia-500/10";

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
                    <BookOpen size={14} className="mr-2" />
                    How to Play
                </Button>
            </div>

            {user ? (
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
                <div className="space-y-3">
                    <div className="flex gap-3 items-center text-slate-400">
                        <div className="p-2 rounded-full bg-white/5">
                            <UserCircle size={20} />
                        </div>
                        <div className="text-xs leading-tight">
                            <p className="font-medium text-slate-300">
                                Guest Player
                            </p>
                            <p>Sign in to save progress</p>
                        </div>
                    </div>
                    <AuthButton />
                </div>
            )}

            <InstructionsDialog
                isOpen={showInstructions}
                onClose={() => setShowInstructions(false)}
            />
        </div>
    );
};

export default SidebarProfile;
