import React, { useState } from "react";
import { Button } from "../ui/button";
import { LogOut, HelpCircle } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { SheetDescription, SheetTitle } from "../ui/sheet";
import AuthButton from "../AuthButton";
import InstructionsDialog from "../InstructionsDialog";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/slices/userSlice";

interface SidebarProfileProps {
    onEditClick?: () => void;
}

const SidebarProfile = ({ onEditClick }: SidebarProfileProps) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const [showInstructions, setShowInstructions] = useState(false);

    const handleLogout = () => {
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

            {/* Instructions Button - Above Profile Section */}
            <div className="flex-shrink-0 px-4 pb-2">
                <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 tracking-tight"
                    onClick={() => setShowInstructions(true)}
                >
                    <HelpCircle size={16} />
                    <span className="tracking-tight">How to Play</span>
                </Button>
            </div>

            {/* Profile Section - Bottom of Sidebar */}
            <div className="flex-shrink-0 p-4 border-t bg-muted/10">
                {user ? (
                    // Logged In - Show Profile
                    <div className="flex gap-3 items-center p-3 rounded-xl transition-all bg-muted/30 hover:bg-muted/40">
                        <Avatar
                            className="w-11 h-11 ring-2 ring-primary/20 cursor-pointer transition-transform hover:scale-105"
                            onClick={onEditClick}
                        >
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback className="text-sm font-semibold">
                                {user.username[0]?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col flex-1 min-w-0">
                            <p className="text-sm font-semibold tracking-tight truncate">
                                {user.username}
                            </p>
                            <p className="text-xs truncate tracking-tight text-muted-foreground">
                                {user.email}
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="w-9 h-9 transition-all hover:bg-destructive/10 hover:text-destructive shrink-0"
                            onClick={handleLogout}
                            title="Logout"
                        >
                            <LogOut size={16} />
                        </Button>
                    </div>
                ) : (
                    // Logged Out - Show Auth Button
                    <div className="flex flex-col gap-3">
                        <div className="text-center space-y-2 mb-2">
                            <p className="text-sm font-medium tracking-tight">
                                Sign in to save your progress
                            </p>
                            <p className="text-xs text-muted-foreground tracking-tight">
                                Track your found words and compete on
                                leaderboards
                            </p>
                        </div>
                        <AuthButton />
                    </div>
                )}
            </div>

            {/* Instructions Dialog */}
            <InstructionsDialog
                isOpen={showInstructions}
                onClose={() => setShowInstructions(false)}
            />
        </>
    );
};

export default SidebarProfile;
