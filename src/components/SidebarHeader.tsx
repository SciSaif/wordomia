import React from "react";
import { SheetClose, SheetDescription, SheetTitle } from "./ui/sheet";
import { Button } from "./ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";
import AuthButton from "./AuthButton";
import { useAppSelector } from "@/redux/hooks";

const SidebarHeader = () => {
    const { setTheme, theme } = useTheme();
    const { user } = useAppSelector((state) => state.user);
    console.log("user", user);
    console.log("user a", user?.avatar);
    return (
        <>
            <SheetTitle hidden>Settings</SheetTitle>
            <SheetDescription hidden>
                This is the settings page
            </SheetDescription>
            <div className="flex flex-col gap-6 items-center mt-8 mb-6">
                <SheetClose asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="w-16 h-16 rounded-2xl border-2 transition-transform hover:scale-105"
                        onClick={() =>
                            setTheme(theme === "dark" ? "light" : "dark")
                        }
                    >
                        <Sun className="w-8 h-8 transition-all scale-100 rotate-0 dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute w-8 h-8 transition-all scale-0 rotate-90 dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </SheetClose>
                {user ? (
                    <Button
                        variant="outline"
                        className="px-6 h-14 rounded-xl border-2 transition-transform hover:scale-105"
                        onClick={() => console.log("User profile")}
                    >
                        <img
                            src={user.avatar}
                            alt="User avatar"
                            className="w-8 h-8 rounded-full"
                        />
                        <span className="sr-only">User profile</span>
                        <p className="ml-3 text-base font-medium tracking-tight">
                            {user.username}
                        </p>
                    </Button>
                ) : (
                    <AuthButton />
                )}
            </div>
        </>
    );
};

export default SidebarHeader;
