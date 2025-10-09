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

    return (
        <>
            <SheetTitle hidden>Settings</SheetTitle>
            <SheetDescription hidden>
                This is the settings page
            </SheetDescription>
            <div className="flex flex-col gap-4 items-center mt-6 mb-4">
                <SheetClose asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="w-12 h-12 rounded-xl border-2 transition-transform hover:scale-105"
                        onClick={() =>
                            setTheme(theme === "dark" ? "light" : "dark")
                        }
                    >
                        <Sun className="w-5 h-5 transition-all scale-100 rotate-0 dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute w-5 h-5 transition-all scale-0 rotate-90 dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </SheetClose>
                {!user && <AuthButton />}
            </div>
        </>
    );
};

export default SidebarHeader;
