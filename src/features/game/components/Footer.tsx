import { updateWordSelectMode } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { HandIcon, Move } from "lucide-react";
import NearbyWords from "./NearbyWords";
import { cn } from "@/lib/utils";
import WordSelectModeBorders from "./WordSelectModeBorders";

const Footer = () => {
    const dispatch = useAppDispatch();
    const { wordSelectMode, coordinates, wordsNearby, nearbyWordsExpanded } =
        useAppSelector((state) => state.main);

    const toggleWordSelectMode = () => {
        dispatch(updateWordSelectMode(!wordSelectMode));
    };

    console.log(wordsNearby);

    return (
        <footer
            className={cn(
                "absolute bottom-0 left-0 z-10 flex w-full  transition-all ease-in-out  duration-300 p-2 backdrop-blur-sm dark:bg-black/10 bg-white/75",
                nearbyWordsExpanded ? "h-[200px]" : "h-[75px]"
            )}
        >
            <button
                className="absolute z-10 p-3 text-white rounded-full bottom-2 left-2 bg-accent/75 active:bg-accent"
                onClick={toggleWordSelectMode}
            >
                {wordSelectMode ? <Move size={36} /> : <HandIcon size={36} />}
            </button>

            <div className="relative w-full ">
                {wordSelectMode && (
                    <div className="absolute px-2 py-1 z-10 text-white text-sm bg-accent font-semibold rounded-full h-fit top-0 left-[50%] -translate-x-1/2">
                        Word selection mode
                    </div>
                )}
                <div className="absolute top-0 right-0 z-10 p-2 text-xs rounded-lg dark:text-white text-black/75 ">
                    ({coordinates.x}, {coordinates.y})
                </div>
                <NearbyWords wordsNearby={wordsNearby} />
            </div>
        </footer>
    );
};

export default Footer;
