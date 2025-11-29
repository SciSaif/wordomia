import React, { useState, useRef } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Pencil, ArrowLeft, Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setUser } from "@/redux/features/slices/userSlice";
import { useUpdateProfileMutation } from "@/redux/features/apis/userApi";
import { useToast } from "@/hooks/use-toast";
import uploadFiles from "@/lib/file-upload/UploadFile";

interface ProfileEditProps {
    onBack: () => void;
}

const ProfileEdit = ({ onBack }: ProfileEditProps) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const [updateProfile, { isLoading }] = useUpdateProfileMutation();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [username, setUsername] = useState(user?.username || "");
    const [avatar, setAvatar] = useState(user?.avatar || "");
    const [isUploading, setIsUploading] = useState(false);

    if (!user) {
        return null;
    }

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith("image/")) {
            toast({
                title: "Invalid file type",
                description: "Please select an image file",
                variant: "destructive",
            });
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast({
                title: "File too large",
                description: "Please select an image smaller than 5MB",
                variant: "destructive",
            });
            return;
        }

        try {
            setIsUploading(true);
            const urls = await uploadFiles([file]);
            setAvatar(urls[0]);
            toast({
                title: "Avatar uploaded",
                description: "Click save to update your profile",
            });
        } catch (error) {
            toast({
                title: "Upload failed",
                description: "Failed to upload avatar. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsUploading(false);
        }
    };

    const handleSave = async () => {
        if (!username.trim()) {
            toast({
                title: "Invalid username",
                description: "Username cannot be empty",
                variant: "destructive",
            });
            return;
        }

        try {
            const updateData: { username?: string; avatar?: string } = {};
            if (username !== user.username) {
                updateData.username = username;
            }
            if (avatar !== user.avatar) {
                updateData.avatar = avatar;
            }

            if (Object.keys(updateData).length === 0) {
                toast({
                    title: "No changes",
                    description: "No changes to save",
                });
                return;
            }

            const response = await updateProfile(updateData).unwrap();
            
            // Update user in Redux store and localStorage
            const updatedUser = { ...user, ...response.user };
            dispatch(setUser(updatedUser));
            localStorage.setItem("wordomia_user", JSON.stringify(updatedUser));

            toast({
                title: "Profile updated",
                description: "Your profile has been updated successfully",
            });

            onBack();
        } catch (error: any) {
            toast({
                title: "Update failed",
                description: error?.data?.message || "Failed to update profile. Please try again.",
                variant: "destructive",
            });
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex-shrink-0 p-6 pb-4 border-b">
                <div className="flex items-center gap-3 mb-6">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onBack}
                        className="w-9 h-9"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h2 className="text-xl font-semibold tracking-tight">Edit Profile</h2>
                </div>

                {/* Large Avatar with Pencil Icon */}
                <div className="flex justify-center mb-8">
                    <div className="relative group">
                        <Avatar className="w-40 h-40 ring-4 ring-primary/20 shadow-lg transition-all group-hover:ring-primary/30">
                            <AvatarImage src={avatar} className="object-cover" />
                            <AvatarFallback className="text-4xl font-semibold">
                                {username[0]?.toUpperCase() || user.username[0]?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <Button
                            variant="default"
                            size="icon"
                            className="absolute -bottom-1 -right-1 w-12 h-12 rounded-full shadow-xl hover:scale-110 transition-all bg-primary hover:bg-primary/90"
                            onClick={handleAvatarClick}
                            disabled={isUploading}
                            title="Edit avatar"
                        >
                            {isUploading ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <Pencil className="h-5 w-5" />
                            )}
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </div>
                </div>
            </div>

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="username" className="text-sm font-medium tracking-tight">
                        Username
                    </Label>
                    <Input
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter your username"
                        className="w-full"
                        maxLength={50}
                    />
                </div>

                <div className="space-y-2">
                    <Label className="text-sm font-medium tracking-tight text-muted-foreground">
                        Email
                    </Label>
                    <Input
                        value={user.email}
                        disabled
                        className="w-full opacity-60 cursor-not-allowed bg-muted/30"
                    />
                    <p className="text-xs text-muted-foreground tracking-tight">
                        Email cannot be changed
                    </p>
                </div>
            </div>

            {/* Footer with Save Button */}
            <div className="flex-shrink-0 p-6 pt-4 border-t">
                <Button
                    onClick={handleSave}
                    disabled={isLoading || isUploading}
                    className="w-full"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        "Save Changes"
                    )}
                </Button>
            </div>
        </div>
    );
};

export default ProfileEdit;

