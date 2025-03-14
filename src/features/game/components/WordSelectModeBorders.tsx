import React from "react";

const WordSelectModeBorders = () => {
    return (
        <>
            <div className="absolute top-0 left-0 z-20 w-[2px] h-screen bg-red-500 "></div>
            <div className="absolute top-0 left-0 z-20 w-screen h-[2px] bg-red-500 "></div>
            <div className="absolute bottom-0 left-0 z-20 w-screen h-[2px] bg-red-500 "></div>
            <div className="absolute top-0 right-[1px] z-20 w-[2px] h-screen bg-red-500 "></div>
        </>
    );
};

export default WordSelectModeBorders;
