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
            <div className="flex gap-5 mt-5">
                <SheetClose asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                            setTheme(theme === "dark" ? "light" : "dark")
                        }
                    >
                        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </SheetClose>
                {user ? (
                    <Button
                        variant="outline"
                        onClick={() => console.log("User profile")}
                    >
                        <img
                            src={user.avatar}
                            alt="User avatar"
                            className="h-[1.2rem] w-[1.2rem] rounded-full"
                        />
                        <span className="sr-only">User profile</span>
                        <p>{user.username}</p>
                    </Button>
                ) : (
                    <AuthButton />
                )}
            </div>
        </>
    );
};

export default SidebarHeader;
