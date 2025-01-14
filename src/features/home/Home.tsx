import { Button } from '@/components/ui/button'
import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
    return (
        <div className='h-screen pt-52 '>
            <h1 className='text-xl font-bold text-center text-black/75'>A Massive Multiplayer Word Search Game With A HUGE Map!</h1>
            <div className='flex justify-center mt-4'>
                <Button asChild>
                    <Link to="/game/m1">Play now</Link>
                </Button>
            </div>
        </div>
    )
}

export default Home