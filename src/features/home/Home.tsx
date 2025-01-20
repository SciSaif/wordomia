import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { BackgroundLines } from "@/components/ui/background-lines";
import { AlignJustifyIcon } from 'lucide-react';

const Home = () => {
    return (
        <div className='h-screen '>
            <BackgroundLines className="z-10 flex flex-col items-center justify-center w-full h-screen px-4">

                <h1 className='text-xl font-bold text-center text-black/75 dark:text-white'>A Massive Multiplayer Word Search Game With A HUGE Map!</h1>
                <div className='z-10 flex justify-center mt-4'>
                    <Button asChild>
                        <Link to="/game/m1">Play now</Link>
                    </Button>
                </div>

                <footer className='absolute bottom-0 left-0 right-0 z-10 flex items-center justify-between p-4'>
                    <button className='p-3 text-white rounded-full bg-accent active:bg-red-500 hover:bg-accent/75'

                    >
                        <AlignJustifyIcon size={36} />
                    </button>
                    <div className='flex flex-col items-center justify-center'>

                        <p className='text-xs text-black/50 dark:text-white'>Made with ❤️ by <Link to="https://www.linkedin.com/in/scisaif/" className='underline hover:scale-105'
                            target="_blank"
                            rel="noreferrer">Saifullah Rahman</Link></p>
                        <Link to="mailto:saiflll284@gmail.com" className='text-xs underline hover:scale-105' target="_blank"
                            rel="noreferrer">saiflll284@gmail.com</Link>
                    </div>
                </footer>
            </BackgroundLines>
        </div>
    )
}

export default Home