import { updateWordSelectMode } from "@/redux/features/slices/mainSlice"
import { useAppDispatch, useAppSelector } from "@/redux/hooks"
import { HandIcon, Move } from "lucide-react"

const Footer = () => {
    const dispatch = useAppDispatch()
    const { wordSelectMode } = useAppSelector(state => state.main)

    const toggleWordSelectMode = () => {
        dispatch(updateWordSelectMode(!wordSelectMode))

    }


    return (
        <footer className='absolute bottom-0 left-0 z-10 flex w-full p-2'>
            <button className='p-3 text-white rounded-full bg-accent/75 active:bg-accent'
                onClick={toggleWordSelectMode}
            >
                {
                    wordSelectMode ? <Move size={36} /> : <HandIcon size={36} />
                }

            </button>
            {
                wordSelectMode &&
                <div className="absolute p-2 text-white bg-accent font-semibold rounded-full h-fit bottom-4 left-[50%] -translate-x-1/2">
                    Word selection mode
                </div>
            }

        </footer>
    )
}

export default Footer