import React from 'react'
import { SheetClose, SheetDescription, SheetTitle } from './ui/sheet'
import { Button } from './ui/button'
import { LogIn, Moon, Sun } from 'lucide-react'
import { useTheme } from './theme-provider'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
const SidebarHeader = () => {
    const { setTheme, theme } = useTheme()

    return (
        <>
            <SheetTitle hidden>Settings</SheetTitle>
            <SheetDescription hidden>This is the settings page</SheetDescription>
            <div className='flex gap-5 mt-5'>

                <SheetClose>

                    <Button variant="outline" size="icon" onClick={() => setTheme(
                        theme === "dark" ? "light" : "dark"
                    )}>
                        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </SheetClose>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" >
                            <LogIn /> Sign Up / Log In
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Login</DialogTitle>
                            <DialogDescription>
                                The words you find will be saved after you log in.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid items-center grid-cols-4 gap-4">
                                <Label htmlFor="name" className="text-right">
                                    Email
                                </Label>
                                <Input id="name" value="Pedro Duarte" className="col-span-3" />
                            </div>
                            <div className="grid items-center grid-cols-4 gap-4">
                                <Label htmlFor="username" className="text-right">
                                    Username
                                </Label>
                                <Input id="username" value="@peduarte" className="col-span-3" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit">Save changes</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>



            </div>
        </>
    )
}

export default SidebarHeader