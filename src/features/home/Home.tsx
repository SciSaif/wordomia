import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { BackgroundLines } from "@/components/ui/background-lines";
import HomeFooter from './components/HomeFooter';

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

            </BackgroundLines>
            <HomeFooter />
        </div>
    )
}

export default Home