import React from "react";
import { SheetDescription, SheetTitle } from "./ui/sheet";
import AuthButton from "./AuthButton";
import { useAppSelector } from "@/redux/hooks";

const SidebarHeader = () => {
    const { user } = useAppSelector((state) => state.user);

    return (
        <>
            <SheetTitle hidden>Settings</SheetTitle>
            <SheetDescription hidden>
                This is the settings page
            </SheetDescription>
            {!user && (
                <div className="flex justify-center mt-6 mb-4">
                    <AuthButton />
                </div>
            )}
        </>
    );
};

export default SidebarHeader;
