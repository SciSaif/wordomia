import { AlignJustifyIcon } from 'lucide-react'
import Sidebar from './Sidebar'
import { Button } from '../../../components/ui/button'

const Header = () => {
    return (
        <header className='absolute top-0 left-0 z-10 w-full md:w-fit'>
            <div className='flex flex-row items-center gap-2 md:rounded-r-full bg-white/70 dark:bg-black/70 backdrop-blur-sm '>

                <Sidebar>
                    <Button variant="outline" className='w-20 h-16 bg-transparent border-none outline-none hover:bg-black/10 dark:hover:bg-white/10 ' >
                        <AlignJustifyIcon size={24} />
                    </Button>
                </Sidebar>
                <div className=''>
                    <h1 className='pr-4 text-4xl font-bold text-black dark:text-white'><span className='text-red-500'>Word</span>omia</h1>
                </div>
            </div>



        </header>
    )
}

export default Header