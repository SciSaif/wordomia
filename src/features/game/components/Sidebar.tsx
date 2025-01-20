import React from 'react'


import {
    Sheet,


    SheetContent,


    SheetDescription,


    SheetTitle,


    SheetTrigger,
} from "@/components/ui/sheet"
import SidebarHeader from '@/components/SidebarHeader'



type SidebarProps = {
    children: React.ReactNode
}

const Sidebar = ({ children }: SidebarProps) => {
    return (
        <Sheet>
            <SheetTrigger asChild >
                {children}
            </SheetTrigger>
            <SheetContent>
                <SidebarHeader />
            </SheetContent>
        </Sheet>
    )
}

export default Sidebar