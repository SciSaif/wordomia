import React from 'react'
import { Button } from "@/components/ui/button"

import {
    Sheet,

    SheetClose,

    SheetContent,


    SheetDescription,


    SheetTitle,


    SheetTrigger,
} from "@/components/ui/sheet"

import { useTheme } from "@/components/theme-provider"
import { Moon, Sun } from "lucide-react"

type SidebarProps = {
    children: React.ReactNode
}

const Sidebar = ({ children }: SidebarProps) => {
    const { setTheme, theme } = useTheme()
    return (
        <Sheet>
            <SheetTrigger asChild >
                {children}
            </SheetTrigger>
            <SheetContent>

                <SheetTitle hidden>Settings</SheetTitle>
                <SheetDescription hidden>This is the settings page</SheetDescription>

                <SheetClose>

                    <Button variant="outline" size="icon" onClick={() => setTheme(
                        theme === "dark" ? "light" : "dark"
                    )}>
                        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </SheetClose>

            </SheetContent>
        </Sheet>
    )
}

export default Sidebar