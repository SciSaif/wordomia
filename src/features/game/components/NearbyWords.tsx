import { NearbyWord } from "@/redux/features/apis/mapApi";
import { setNearbyExpanded } from "@/redux/features/slices/mainSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import React, { useState } from "react";

type NearbyWordsProps = {
    wordsNearby: NearbyWord[];
};

const NearbyWords = ({ wordsNearby }: NearbyWordsProps) => {
    const dispatch = useAppDispatch();

    const { nearbyWordsExpanded } = useAppSelector((state) => state.main);

    const toggleExpand = () => {
        // setExpanded(!expanded);
        dispatch(setNearbyExpanded(!nearbyWordsExpanded));
    };

    return (
        <div
            className={` pl-[70px] h-full flex-col flex 
                        justify-center  text-black w-full 
                         cursor-pointer
                     `}
            onClick={toggleExpand}
        >
            <p className="p-1 text-xs rounded-full dark:text-white text-black/75 w-fit whitespace-nowrap">
                Words Nearby:{" "}
                {nearbyWordsExpanded
                    ? "(click to collapse)"
                    : "(click to expand)"}
            </p>

            <div
                className={`transition-all duration-300 ease-in-out 
                           ${
                               nearbyWordsExpanded
                                   ? "flex flex-wrap gap-2 p-2 overflow-y-auto max-h-[160px]"
                                   : "flex gap-2 p-1 overflow-x-hidden whitespace-nowrap "
                           }`}
            >
                {wordsNearby.map((data, index) => (
                    <div
                        key={index}
                        className="flex-shrink-0 text-xs rounded-full dark:text-white text-black/75 w-fit"
                    >
                        {data.word}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NearbyWords;
