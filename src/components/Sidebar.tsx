import React from 'react'
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet'
import { Button } from './ui/button'
import { LogOut } from 'lucide-react'
import SidebarHeader from './SidebarHeader'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { logout } from '@/redux/features/slices/userSlice'

const Sidebar = ({ trigger, children }: {
    trigger: React.ReactNode
    children?: React.ReactNode
}) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const handleLogout = () => {

        dispatch(logout());
        localStorage.removeItem('user');
    }

    return (
        <Sheet>
            <SheetTrigger asChild >

                {trigger}
            </SheetTrigger>
            <SheetContent className='flex flex-col justify-between'>
                <div className='flex flex-col'>
                    <SidebarHeader />
                    {children}
                </div>
                <div className='flex justify-center w-full'>
                    {
                        user &&
                        <Button variant="outline" className='w-full' onClick={handleLogout}>
                            <LogOut size={24} /> Logout
                        </Button>
                    }
                </div>
            </SheetContent>
        </Sheet>
    )
}

export default Sidebar